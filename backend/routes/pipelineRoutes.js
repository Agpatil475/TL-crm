import express from "express";
import {
  getPipelines,
  createPipeline,
  getStages,
  addStage,
  createTransition,
  getTransitionsByPipeline,
  deleteTransition,
  deleteStage,
  updateStage,
  getFunnelStats,
  getTags,
  getCampaignsByPipeline,
} from "../controllers/pipelineController.js";

const router = express.Router();

router.get("/", getPipelines);
router.post("/", createPipeline);
router.get("/:pipelineId/stages", getStages);
router.post("/:pipelineId/stages", addStage);
router.put("/stages/:stageId", updateStage);
router.post("/:pipelineId/stages/:fromStageId/transitions", createTransition);
router.get("/:pipelineId/transitions", getTransitionsByPipeline);
router.delete("/transitions/:id", deleteTransition);
router.delete("/:pipelineId/stages/:stageId", deleteStage);
router.get("/pipelines/:pipelineId/stats", getFunnelStats);
router.get("/pipelines/:pipelineId/tags", getTags);
router.get("/pipelines/:pipelineId/campaigns", getCampaignsByPipeline);

export default router;
