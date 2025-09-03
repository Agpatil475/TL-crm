// routes/reportRoutes.js
import express from "express";
import {
  getUserReport,
  getCampaignReport,
  getLoginReport,
  getMessageActivityReport,
  getDownloadLogs,
  downloadReport,
  generateReportAndDownload,
} from "../controllers/reportController.js";
import pool from "../db.js";

const router = express.Router();

router.get("/user-report", getUserReport);
router.get("/campaign-report", getCampaignReport);
router.get("/login-report", getLoginReport);
router.get("/message-report", getMessageActivityReport);
router.get("/download-logs", getDownloadLogs);
router.get("/download/:reportKey", downloadReport);
router.get("/download/:reportType", generateReportAndDownload);
router.get("/user-report", async (req, res) => {
  const { startDate, endDate, managers, users } = req.query;

  try {
    let baseQuery = `
      SELECT ur.*, u.name as user_name, u.mobile_number
      FROM user_reports ur
      JOIN users u ON u.id = ur.user_id
      WHERE 1=1
    `;

    const params = [];

    if (startDate && endDate) {
      baseQuery += ` AND ur.report_date BETWEEN $1 AND $2`;
      params.push(startDate, endDate);
    }

    if (managers) {
      const ids = managers.split(",");
      baseQuery += ` AND u.reporting_manager_id = ANY($${params.length + 1})`;
      params.push(ids);
    }

    if (users) {
      const ids = users.split(",");
      baseQuery += ` AND u.id = ANY($${params.length + 1})`;
      params.push(ids);
    }

    const { rows } = await pool.query(baseQuery, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch user report" });
  }
});

export default router;
