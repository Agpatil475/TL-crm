import { google } from "googleapis";
import db from "../db.js";

export const getSheetDataAndSync = async (sheetId, campaignId, token) => {
  const auth = new google.auth.OAuth2();
  auth.setCredentials(token);

  const sheets = google.sheets({ version: "v4", auth });
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: "Sheet1",
  });

  const [headers, ...rows] = response.data.values;

  if (!headers || headers.length === 0)
    throw new Error("Row header is not filled");

  const nameIndex = headers.findIndex((h) => h.toLowerCase().includes("name"));
  const phoneIndex = headers.findIndex(
    (h) =>
      h.toLowerCase().includes("phone") || h.toLowerCase().includes("number")
  );
  const emailIndex = headers.findIndex((h) =>
    h.toLowerCase().includes("email")
  );

  if (phoneIndex === -1)
    throw new Error("No phone/contact number column found");

  let synced = 0;

  for (const row of rows) {
    const phone = row[phoneIndex];
    if (!phone || isNaN(phone)) continue;

    const exists = await db.query(
      "SELECT id FROM leads WHERE phone = $1 AND campaign_id = $2",
      [phone, campaignId]
    );
    if (exists.rows.length > 0) continue;

    const name = nameIndex !== -1 ? row[nameIndex] : "Unknown";
    const email = emailIndex !== -1 ? row[emailIndex] : null;

    await db.query(
      `INSERT INTO leads (campaign_id, name, phone, email, source) VALUES ($1, $2, $3, $4, $5)`,
      [campaignId, name, phone, email, "google_sheet"]
    );
    synced++;
  }

  return { syncedCount: synced };
};
