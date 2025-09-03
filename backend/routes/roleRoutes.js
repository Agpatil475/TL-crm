import express from "express";
import {
  getRoles,
  getPermissionsByRole,
  assignPermissions,
  createRole,
  deleteRole,
  updateRoleName,
} from "../controllers/roleController.js";

const router = express.Router();

router.post("/create", createRole);
router.get("/", getRoles);
router.post("/assign-permissions", assignPermissions);
router.get("/:roleId/permissions", getPermissionsByRole);
router.delete("/:id", deleteRole); // 🆕
router.patch("/:id", updateRoleName); //

export default router;
