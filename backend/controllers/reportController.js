// controllers/reportController.js
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import db from "../db.js";
import ExcelJS from "exceljs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// 1. USER REPORT
export const getUserReport = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT u.id, u.name, u.email, COUNT(c.id) AS total_calls, COUNT(m.id) AS total_messages
      FROM users u
      LEFT JOIN calls c ON u.id = c.user_id
      LEFT JOIN messages m ON u.id = m.user_id
      GROUP BY u.id
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 2. CAMPAIGN REPORT
export const getCampaignReport = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT c.id, c.name, COUNT(calls.id) AS total_calls
      FROM campaigns c
      LEFT JOIN calls ON c.id::text = calls.campaign_id::text
      GROUP BY c.id
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 3. LOGIN REPORT
export const getLoginReport = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT user_id, date, login_time, logout_time,
             ROUND(EXTRACT(EPOCH FROM (logout_time - login_time)) / 3600, 2) AS hours_logged
      FROM user_activity
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 4. MESSAGE ACTIVITY REPORT
export const getMessageActivityReport = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT m.user_id, u.name, m.medium, COUNT(*) AS message_count
      FROM messages m
      JOIN users u ON u.id = m.user_id
      GROUP BY m.user_id, u.name, m.medium
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getDownloadLogs = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT report_name, downloaded_at FROM download_logs ORDER BY downloaded_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching logs:", err);
    res.status(500).json({ message: "Failed to fetch logs." });
  }
};

export const downloadReport = async (req, res) => {
  try {
    const { reportKey } = req.params;
    const data = await getReportData(reportKey);

    if (!data || data.length === 0) {
      return res.status(404).json({ error: "No data for this report." });
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Report");

    worksheet.columns = Object.keys(data[0]).map((key) => ({
      header: key.toUpperCase(),
      key,
      width: 20,
    }));

    data.forEach((item) => {
      worksheet.addRow(item);
    });

    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${reportKey}_report.xlsx`
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error("Download error:", err);
    res.status(500).json({ error: "Failed to generate Excel report" });
  }
};

export const generateReportAndDownload = async (req, res) => {
  try {
    const { reportType } = req.params;

    // Fetch data from DB based on reportType
    const result = await db.query(`SELECT * FROM ${reportType}_report`); // Ensure reportType is validated if needed

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Report");

    // Dynamically add columns
    const columns = Object.keys(result.rows[0] || {}).map((key) => ({
      header: key,
      key,
    }));
    worksheet.columns = columns;

    // Add rows
    result.rows.forEach((row) => worksheet.addRow(row));

    // File path
    const fileName = `${reportType}-report-${Date.now()}.xlsx`;
    const filePath = path.join(__dirname, "..", "downloads", fileName);
    await workbook.xlsx.writeFile(filePath);

    // Save to download_logs table
    await db.query(
      "INSERT INTO download_logs(report_name, downloaded_at, file_path) VALUES ($1, NOW(), $2)",
      [reportType, fileName]
    );

    res.download(filePath, fileName);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to generate report" });
  }
};

const getReportData = async (reportKey) => {
  switch (reportKey) {
    case "user":
      return [
        { id: 1, name: "Alice", email: "alice@example.com" },
        { id: 2, name: "Bob", email: "bob@example.com" },
      ];
    case "campaign":
      return [
        { id: 101, title: "Campaign A", leads: 200 },
        { id: 102, title: "Campaign B", leads: 150 },
      ];
    default:
      return [];
  }
};
