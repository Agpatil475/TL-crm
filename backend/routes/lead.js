import express from "express";
import multer from "multer";
import {
  uploadLeadsPreview,
  saveLeadsFromPreview,
  getLeadsByUser,
  saveLeadDisposition,
  getAllLeads,
  assignLeadToEmployee,
  getDispositions,
} from "../controllers/leadController.js";

const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();

router.post("/upload/preview", upload.single("file"), uploadLeadsPreview);
router.post("/upload/save", saveLeadsFromPreview);
router.get("/user", getLeadsByUser);
router.post("/dispositions", saveLeadDisposition);
router.get("/", getAllLeads);
router.put("/assign/:id", assignLeadToEmployee);
router.get("/dispositions", getDispositions);

export default router;
