import express from "express";
import {
  createCampaign,
  getAllCampaigns,
  assignAgentsToCampaign,
  updateCampaignStatus,
} from "../controllers/campaignController.js";

const router = express.Router();

router.post("/", createCampaign); //
router.get("/", getAllCampaigns); //
router.post("/:id/assign-agents", assignAgentsToCampaign); //
router.put("/:id/status", updateCampaignStatus); //

export default router;
