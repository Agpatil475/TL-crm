// backend/helpers/googleSheetHelper.js
import { google } from "googleapis";
import db from "../db.js";
import { getOAuthClient } from "../utils/googleAuth.js";
import { v4 as uuidv4 } from "uuid"; // For generating UUIDs for new campaigns

// Fetches only the header row (first row) of a Google Sheet.
export const fetchSheetHeaders = async (sheetId, oauth2Client) => {
  // Accepts OAuth2Client
  const sheets = google.sheets({ version: "v4", auth: oauth2Client }); // Use configured client
  try {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "Sheet1!1:1", // Specifies to fetch only the first row of 'Sheet1'.
    });

    if (
      !res.data.values ||
      !res.data.values[0] ||
      res.data.values[0].length === 0
    ) {
      throw new Error(
        "No headers found in the sheet. Please ensure the first row has values."
      );
    }
    return res.data.values[0]; // Return the array of header strings.
  } catch (error) {
    if (error.code === 400 && error.errors?.[0]?.reason === "badRequest") {
      throw new Error(
        "Invalid Google Sheet ID or the sheet is not publicly accessible/shared correctly. Ensure 'Anyone with the link' can view it."
      );
    }
    if (error.response && error.response.status === 403) {
      throw new Error(
        "Permission denied by Google. Check if the sheet is shared, or if your app has proper scopes/permissions."
      );
    }
    if (error.message.includes("is in XLS format")) {
      throw new Error(
        "The sheet is in XLS format. Please convert it to a normal Google Sheet format by copying data to a new sheet."
      );
    }
    console.error(
      "fetchSheetHeaders encountered an unexpected Google API error:",
      error.message,
      error.stack
    );
    throw error;
  }
};

// NEW FUNCTION: Fetch entire Google Sheet metadata (including name)
export const fetchSheetMetadata = async (sheetId, oauth2Client) => {
  // Accepts OAuth2Client
  const sheets = google.sheets({ version: "v4", auth: oauth2Client }); // Use configured client
  try {
    const res = await sheets.spreadsheets.get({
      spreadsheetId: sheetId,
      fields: "properties.title",
    });
    return res.data.properties.title;
  } catch (error) {
    console.error("Error fetching sheet metadata:", error);
    if (error.code === 400 || error.response?.status === 404) {
      throw new Error(
        "Could not fetch sheet metadata. Invalid ID or sheet not found."
      );
    }
    if (error.response?.status === 403) {
      throw new Error(
        "Permission denied to fetch sheet metadata. Ensure app has access."
      );
    }
    throw error;
  }
};

export const createCampaign = async (campaignName, userId) => {
  try {
    const campaignId = uuidv4();
    const result = await db.query(
      `INSERT INTO campaigns (id, name, created_by_user_id, created_at)
             VALUES ($1, $2, $3, NOW()) RETURNING id`,
      [campaignId, campaignName, userId]
    );
    return { id: result.rows[0].id, name: campaignName };
  } catch (error) {
    console.error("Failed to create new campaign:", error);
    throw new Error("Failed to create new campaign: " + error.message);
  }
};

export const syncSheetData = async ({
  sheetId,
  sheetName = "Sheet1",
  campaignId,
  oauth2Client, // Accepts OAuth2Client
  mappings,
  additional,
  userId,
}) => {
  const sheets = google.sheets({ version: "v4", auth: oauth2Client }); // Use configured client
  let res;
  try {
    res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `${sheetName}`,
    });
  } catch (error) {
    if (error.message.includes("The Google-Server encountered an error")) {
      throw new Error(
        "The Google-Server encountered a temporary error. Please try again in 30 seconds."
      );
    }
    if (error.message.includes("is in XLS format")) {
      throw new Error(
        "The sheet is in XLS format. Please convert it to a normal Google Sheet format by copying data to a new sheet."
      );
    }
    console.error(
      "syncSheetData encountered an unexpected Google API error during data fetch:",
      error.message,
      error.stack
    );
    throw error;
  }

  if (!res.data.values || res.data.values.length === 0) {
    throw new Error("No data found in the sheet.");
  }

  const [headers, ...rows] = res.data.values;
  const contactsToInsert = [];

  const primaryNumberHeader = mappings.primaryNumber;
  if (!primaryNumberHeader) {
    throw new Error(
      "Primary Number mapping is missing. Leads cannot be created without a number."
    );
  }
  const primaryNumberIndex = headers.indexOf(primaryNumberHeader);
  if (primaryNumberIndex === -1) {
    throw new Error(
      `The mapped Primary Number column ('${primaryNumberHeader}') was not found in your sheet headers.`
    );
  }

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const contact = {};
    let hasValidPrimaryNumber = false;

    let primaryNumberValue = row[primaryNumberIndex];
    if (!primaryNumberValue || String(primaryNumberValue).trim() === "") {
      console.warn(
        `Skipping row ${
          i + 2
        } due to blank primary number in column '${primaryNumberHeader}'. Leads with blank numbers will not be created.`
      );
      continue;
    }

    primaryNumberValue = String(primaryNumberValue).replace(/\D/g, "");
    if (primaryNumberValue.length < 7) {
      console.warn(
        `Invalid phone number format in row ${
          i + 2
        }, column '${primaryNumberHeader}': '${
          row[primaryNumberIndex]
        }'. Skipping.`
      );
      continue;
    }
    if (String(row[primaryNumberIndex]).includes(",")) {
      console.warn(
        `Skipping row ${
          i + 2
        } due to multiple numbers in one primary number cell: '${
          row[primaryNumberIndex]
        }'. Only one number per cell is allowed.`
      );
      continue;
    }

    contact.primaryNumber = primaryNumberValue;
    hasValidPrimaryNumber = true;

    for (const [key, sheetHeader] of Object.entries(mappings)) {
      if (key === "primaryNumber") continue;

      const index = headers.indexOf(sheetHeader);
      let value = index !== -1 ? row[index] || null : null;

      if (value && String(value).startsWith("=")) {
        console.warn(
          `Skipping cell value with formula in row ${
            i + 2
          }, column ${sheetHeader}: '${value}'. Formulas are not allowed.`
        );
        value = null;
      }

      if (key === "altNumber" && value !== null) {
        value = String(value).replace(/\D/g, "");
        if (value.length < 7) {
          console.warn(
            `Invalid alternative number format in row ${
              i + 2
            }, column ${sheetHeader}: ${row[index]}. Setting to null.`
          );
          value = null;
        }
      }
      contact[key] = value;
    }

    if (hasValidPrimaryNumber) {
      contactsToInsert.push({
        ...contact,
        campaign_id: campaignId,
        assigned_to:
          additional.assignTo && additional.assignTo.length > 0
            ? JSON.stringify(additional.assignTo)
            : null,
        follow_up: additional.followUp || null,
      });
    }
  }

  let importedCount = 0;

  for (const c of contactsToInsert) {
    let query = `
      INSERT INTO contacts (name, primary_number, alt_number, email, campaign_id, assigned_to, follow_up)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;
    let queryParams = [
      c.contactName,
      c.primaryNumber,
      c.altNumber,
      c.email,
      c.campaign_id,
      c.assigned_to,
      c.follow_up,
    ];

    if (additional.duplicateRule === "merge") {
      query += `
        ON CONFLICT (primary_number) DO UPDATE SET
          name = EXCLUDED.name,
          alt_number = EXCLUDED.alt_number,
          email = EXCLUDED.email,
          campaign_id = EXCLUDED.campaign_id,
          assigned_to = EXCLUDED.assigned_to,
          follow_up = EXCLUDED.follow_up;
      `;
    } else {
      query += ` ON CONFLICT (primary_number) DO NOTHING `;
    }

    try {
      const result = await db.query(query, queryParams);
      if (result.rowCount > 0) {
        importedCount++;
      }
    } catch (error) {
      console.error(
        `Error inserting/updating contact ${c.primaryNumber}:`,
        error.message
      );
    }
  }

  let actualSheetName = "Sheet1";
  try {
    actualSheetName = await fetchSheetMetadata(sheetId, oauth2Client); // Pass configured client
  } catch (metaError) {
    console.warn(
      `Could not fetch actual sheet name for ${sheetId}:`,
      metaError.message
    );
  }

  await db.query(
    `INSERT INTO google_sheet_integrations (user_id, campaign_id, sheet_id, sheet_name, actual_sheet_name, last_synced, status)
     VALUES ($1, $2, $3, $4, $5, NOW(), 'ACTIVE')
     ON CONFLICT (user_id, campaign_id, sheet_id) DO UPDATE SET last_synced = NOW(), status = 'ACTIVE', actual_sheet_name = EXCLUDED.actual_sheet_name`,
    [userId, campaignId, sheetId, sheetName, actualSheetName]
  );

  return { imported: importedCount };
};

export const listActiveIntegrations = async (userId) => {
  const result = await db.query(
    `SELECT id, user_id, campaign_id, sheet_id, sheet_name, actual_sheet_name, last_synced, status FROM google_sheet_integrations WHERE user_id = $1 AND status = 'ACTIVE'`,
    [userId]
  );
  return result.rows;
};

export const deleteSheetIntegration = async (id) => {
  await db.query(`DELETE FROM google_sheet_integrations WHERE id = $1`, [id]);
};
