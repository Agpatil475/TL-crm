import express from "express";
import {
  getAllPermissions,
  createPermission,
  batchCreatePermissions,
  getGroupStates,
  saveGroupState,
} from "../controllers/permissionController.js";

const router = express.Router();

router.get("/", getAllPermissions);
router.post("/create", createPermission);
router.post("/batch-create", batchCreatePermissions);
router.get("/group-states/:roleId", getGroupStates);
router.post("/group-states/save", saveGroupState);

export default router;
