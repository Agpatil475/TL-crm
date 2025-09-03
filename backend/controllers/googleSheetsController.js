// backend/controllers/googleSheetsController.js
import {
  fetchSheetHeaders,
  syncSheetData,
  deleteSheetIntegration,
  listActiveIntegrations,
  createCampaign,
  fetchSheetMetadata,
} from "../helpers/googleSheetHelper.js";
import { getOAuthClient, getTokenFromCode } from "../utils/googleAuth.js"; // getOAuthClient is now simpler
import db from "../db.js";

// Middleware to get and manage OAuth tokens for a user from the database.
// It will set req.oauth2Client with a configured client for subsequent handlers.
export const getTokensFromDb = async (req, res, next) => {
  const userId = req.body.userId || req.query.userId || req.user?.id; // Get userId from request
  if (!userId) {
    return res
      .status(400)
      .json({ message: "User ID is required to access Google API." });
  }

  try {
    // 1. Fetch tokens from DB.
    const result = await db.query(
      `SELECT access_token, refresh_token, expiry FROM google_oauth_tokens WHERE user_id = $1`,
      [userId]
    );

    if (
      result.rows.length === 0 ||
      !result.rows[0].access_token ||
      !result.rows[0].refresh_token
    ) {
      return res.status(401).json({
        message:
          "Google account not linked or incomplete tokens stored. Please re-link your account.",
      });
    }

    const { access_token, refresh_token, expiry } = result.rows[0];

    // 2. Create and configure OAuth2Client.
    const oauth2Client = getOAuthClient(); // Get a new basic client instance

    // Set credentials on the client. The library will use the refresh_token for automatic refresh.
    oauth2Client.setCredentials({
      access_token: access_token,
      refresh_token: refresh_token,
      expiry_date: expiry ? new Date(expiry).getTime() : undefined, // expiry_date expects milliseconds
    });

    // CRITICAL: Implement onToken callback for automatic refresh and DB update.
    // This callback is triggered by google-auth-library when it automatically refreshes the access token.
    oauth2Client.on("tokens", async (tokens) => {
      // console.log(`OAuth: Tokens refreshed for user ${userId}. New access token: ${tokens.access_token}`);
      if (tokens.access_token && tokens.expiry_date) {
        try {
          await db.query(
            `UPDATE google_oauth_tokens SET access_token = $1, expiry = to_timestamp($2 / 1000) WHERE user_id = $3`, // Convert ms to timestamp
            [tokens.access_token, tokens.expiry_date, userId]
          );
          // console.log(`OAuth: Refreshed access token updated in DB for user ${userId}.`);
        } catch (dbError) {
          console.error(
            `OAuth: Failed to update refreshed token in DB for user ${userId}:`,
            dbError.message
          );
        }
      }
      // Note: refresh_token usually only changes on initial grant, so no need to update it here unless specifically handled.
    });

    req.oauth2Client = oauth2Client; // Attach the configured OAuth2Client instance to the request
    next();
  } catch (error) {
    console.error(
      "Failed to set up Google OAuth client in getTokensFromDb:",
      error
    );
    // Be specific if it's a known Google API error during token validation/refresh
    if (error.code === 400 && error.errors?.[0]?.reason === "authError") {
      return res.status(401).json({
        message:
          "Google API authentication failed. Your tokens might be invalid or expired. Please re-link your Google account.",
      });
    }
    res.status(500).json({
      message: "Internal server error during Google authentication setup.",
      error: error.message,
    });
  }
};

export const initiateOAuth = (req, res) => {
  const { userId, state } = req.query; // 'state' parameter will carry a JSON string of userId and sheetId.

  if (!userId) {
    return res
      .status(400)
      .json({ message: "User ID is required to initiate OAuth." });
  }
  if (!state) {
    return res.status(400).json({
      message:
        "State parameter (containing sheetId and userId) is required for OAuth initiation.",
    });
  }

  const oauth2Client = getOAuthClient(); // Get a basic OAuth2Client instance.
  const url = oauth2Client.generateAuthUrl({
    // Generates the Google authentication URL.
    access_type: "offline", // Requests a refresh token.
    scope: ["https://www.googleapis.com/auth/spreadsheets"], // Scope for read/write access to Google Sheets.
    prompt: "consent", // Ensures user sees consent screen every time.
    state: state, // Passes the original state (userId and sheetId) through the OAuth flow.
  });
  res.redirect(url); // Redirects the user to Google's authentication page.
};

export const oauthCallback = async (req, res) => {
  const { code, state: encodedState } = req.query;

  let userId;
  let sheetId;

  try {
    if (!code) {
      throw new Error("Authorization code is missing.");
    }
    if (!encodedState) {
      throw new Error("State parameter missing from OAuth callback.");
    }

    const decodedState = decodeURIComponent(encodedState);
    const parsedState = JSON.parse(decodedState);
    userId = parsedState.userId;
    sheetId = parsedState.sheetId;

    if (!userId || !sheetId) {
      throw new Error("User ID or Sheet ID missing from parsed OAuth state.");
    }

    const { tokens } = await getTokenFromCode(code); // tokens object has expiry_date (milliseconds)

    if (!tokens.access_token || !tokens.refresh_token || !tokens.expiry_date) {
      throw new Error("Invalid or incomplete tokens received from Google.");
    }

    // CRITICAL FIX: Explicitly cast $4 to NUMERIC in the SQL query.
    // This forces PostgreSQL to treat it as a large number before division and to_timestamp.
    await db.query(
      `INSERT INTO google_oauth_tokens (user_id, access_token, refresh_token, expiry)
         VALUES ($1, $2, $3, to_timestamp($4::NUMERIC / 1000)) -- <--- Explicit cast to NUMERIC
         ON CONFLICT (user_id) DO UPDATE SET
           access_token = EXCLUDED.access_token,
           refresh_token = EXCLUDED.refresh_token,
           expiry = EXCLUDED.expiry
        `,
      [userId, tokens.access_token, tokens.refresh_token, tokens.expiry_date] // tokens.expiry_date is milliseconds
    );

    const redirectUrl = `${process.env.FRONTEND_URL}/integrations?googleAuthSuccess=true&userId=${userId}&accessToken=${tokens.access_token}&refreshToken=${tokens.refresh_token}&state=${encodedState}`;
    console.log("Redirecting to frontend URL:", redirectUrl);
    res.redirect(redirectUrl);
  } catch (error) {
    console.error("OAuth Callback Error:", error);
    const finalRedirectUrl = `${
      process.env.FRONTEND_URL
    }/integrations?googleAuthError=${encodeURIComponent(
      error.message
    )}&userId=${userId || ""}&state=${encodedState || ""}`;
    console.log("Redirecting to frontend with error:", finalRedirectUrl);
    res.redirect(finalRedirectUrl);
  }
};

export const syncGoogleSheet = async (req, res) => {
  const {
    sheetId,
    sheetName,
    campaignId,
    newCampaign,
    mappings,
    additional,
    userId,
  } = req.body;
  let finalCampaignId = campaignId;

  try {
    if (newCampaign) {
      if (newCampaign.trim() === "") {
        return res
          .status(400)
          .json({ message: "New campaign name cannot be empty." });
      }
      const createdCampaign = await createCampaign(newCampaign, userId);
      finalCampaignId = createdCampaign.id;
    } else {
      if (!finalCampaignId) {
        return res.status(400).json({
          message:
            "Campaign selection is required for lead synchronization. Please select an existing campaign or create a new one.",
        });
      }
      const campaignExists = await db.query(
        `SELECT id FROM campaigns WHERE id = $1`,
        [finalCampaignId]
      );
      if (campaignExists.rows.length === 0) {
        return res
          .status(400)
          .json({ message: "Selected campaign does not exist." });
      }
    }

    // CRITICAL: Pass req.oauth2Client to the helper function.
    const result = await syncSheetData({
      sheetId,
      sheetName,
      campaignId: finalCampaignId,
      oauth2Client: req.oauth2Client, // Pass the configured OAuth2Client
      mappings,
      additional,
      userId,
    });
    res.status(200).json({ message: "Sheet synced successfully", result });
  } catch (error) {
    console.error("Sync Google Sheet Error:", error);
    res.status(400).json({
      message: error.message || "Failed to sync sheet due to an unknown error.",
      error: error.message,
    });
  }
};

export const syncExistingIntegration = async (req, res) => {
  const { integrationId } = req.params;
  const { userId } = req.body;

  if (!userId) {
    return res
      .status(400)
      .json({ message: "User ID is required to sync integration." });
  }

  try {
    const integrationResult = await db.query(
      `SELECT sheet_id, sheet_name, campaign_id FROM google_sheet_integrations WHERE id = $1 AND user_id = $2`,
      [integrationId, userId]
    );

    if (integrationResult.rows.length === 0) {
      return res.status(404).json({
        message: "Integration not found or not authorized for this user.",
      });
    }

    const { sheet_id, sheet_name, campaign_id } = integrationResult.rows[0];

    // CRITICAL: req.oauth2Client is already configured by getTokensFromDb middleware
    if (
      !req.oauth2Client ||
      !req.oauth2Client.credentials ||
      !req.oauth2Client.credentials.access_token
    ) {
      return res.status(401).json({
        message:
          "Google API client not fully authenticated. Please re-link your Google account.",
      });
    }

    const defaultMappings = {
      // These should ideally be stored per integration in DB.
      contactName: "Name",
      primaryNumber: "Number",
      altNumber: "Alt Number",
      email: "Email",
    };
    const defaultAdditionalSettings = {
      assignTo: [],
      followUp: null,
      duplicateRule: "merge",
    };

    const result = await syncSheetData({
      sheetId: sheet_id,
      sheetName: sheet_name,
      campaignId: campaign_id,
      oauth2Client: req.oauth2Client, // Pass the configured OAuth2Client
      mappings: defaultMappings,
      additional: defaultAdditionalSettings,
      userId: userId,
    });

    res.status(200).json({ message: "Sheet synced successfully", result });
  } catch (error) {
    console.error("Sync Existing Integration Error:", error);
    res.status(400).json({
      message: error.message || "Failed to sync existing sheet.",
      error: error.message,
    });
  }
};

export const getSheetHeaders = async (req, res) => {
  const { sheetId } = req.body;

  try {
    // CRITICAL: Use req.oauth2Client directly
    const headers = await fetchSheetHeaders(sheetId, req.oauth2Client); // Pass configured OAuth2Client
    res.status(200).json({ headers });
  } catch (error) {
    console.error("Fetch Sheet Headers Error:", error);
    res.status(400).json({
      message: error.message || "Failed to fetch headers.",
      error: error.message,
    });
  }
};

export const listIntegrations = async (req, res) => {
  try {
    const userId = req.user?.id || req.query.userId;
    if (!userId) {
      return res
        .status(400)
        .json({ message: "User ID is required to list integrations." });
    }

    const integrations = await listActiveIntegrations(userId);
    res.status(200).json({ integrations });
  } catch (error) {
    console.error("List Integrations Error:", error);
    res.status(400).json({
      message: error.message || "Failed to fetch integrations.",
      error: error.message,
    });
  }
};

export const deleteIntegration = async (req, res) => {
  try {
    const { id } = req.params;
    await deleteSheetIntegration(id);
    res.status(200).json({ message: "Integration deleted successfully" });
  } catch (error) {
    console.error("Delete Integration Error:", error);
    res.status(400).json({
      message: error.message || "Failed to delete integration.",
      error: error.message,
    });
  }
};

export const applyGoogleAuthMiddleware = (router) => {
  router.post("/headers", getTokensFromDb, getSheetHeaders);
  router.post("/sync", getTokensFromDb, syncGoogleSheet);
};
