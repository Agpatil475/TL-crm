// /backend/routes/dashboard.js
import express from "express";
import {
  getPinnedCampaigns,
  getLeadSourceSummary,
  getLeadAnalysis,
  getCallAnalysis,
  getAgentActivity, // New import
  getLeadsByStage, // New import
  deleteCampaign, // New import
} from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/campaigns", getPinnedCampaigns);
router.get("/lead-sources", getLeadSourceSummary);
router.get("/lead-analysis", getLeadAnalysis);
router.get("/call-analysis", getCallAnalysis);
router.get("/agent-activity", getAgentActivity); // New route
router.get("/leads-by-stage", getLeadsByStage); // New route
router.delete("/campaigns/:id", deleteCampaign); // New route for unpinning/deleting

export default router;
