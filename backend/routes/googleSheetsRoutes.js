// backend/routes/googleSheetsRoutes.js
import express from "express";
import {
  initiateOAuth,
  oauthCallback,
  listIntegrations,
  deleteIntegration,
  applyGoogleAuthMiddleware,
  syncExistingIntegration,
  getTokensFromDb, // This is explicitly exported and needed for syncExistingIntegration
} from "../controllers/googleSheetsController.js";

const router = express.Router();

// Public routes for OAuth flow initiation and callback.
router.get("/initiate", initiateOAuth);
router.get("/oauth-callback", oauthCallback);

// Apply middleware to routes that require Google API access (e.g., fetching headers, syncing).
applyGoogleAuthMiddleware(router);

// Routes for managing integrations.
router.get("/integrations", listIntegrations);
router.delete("/integration/:id", deleteIntegration);

// Route for syncing an existing integration.
router.post(
  "/integrations/:integrationId/sync",
  getTokensFromDb,
  syncExistingIntegration
);

export default router;
