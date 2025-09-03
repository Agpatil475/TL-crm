import db from "../db.js";
import * as XLSX from "xlsx";

// Preview upload
export const uploadLeadsPreview = async (req, res) => {
  try {
    const fileBuffer = req.file.buffer;
    const workbook = XLSX.read(fileBuffer, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const leads = XLSX.utils.sheet_to_json(sheet); // [{ name, phone, email, source }]

    res.status(200).json({ leads });
  } catch (err) {
    res
      .status(500)
      .json({ error: "Failed to process Excel", details: err.message });
  }
};

// Save uploaded leads
export const saveLeadsFromPreview = async (req, res) => {
  const { campaign_id, leads, assigned_to } = req.body; // assigned_to[] optional
  try {
    for (let i = 0; i < leads.length; i++) {
      const { name, phone, email, source } = leads[i];
      const assignedUser = assigned_to?.[i] || null;

      await db.query(
        `INSERT INTO leads (campaign_id, name, phone, email, source, assigned_to)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [campaign_id, name, phone, email, source, assignedUser]
      );
    }
    res.status(201).json({ message: "Leads saved successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ error: "Failed to save leads", details: err.message });
  }
};

// Get leads assigned to logged-in user
export const getLeadsByUser = async (req, res) => {
  const userId = req.query.userId;
  try {
    const result = await db.query(
      `SELECT * FROM leads WHERE assigned_to = $1 ORDER BY created_at DESC`,
      [userId]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch leads" });
  }
};

export const getAllLeads = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM contacts ORDER BY created_at ASC"
    );
    res.status(200).json({ leads: result.rows }); // ✅ wrap in object with `leads` key
  } catch (err) {
    console.error("Error fetching leads:", err);
    res.status(500).json({ error: "Failed to retrieve leads" });
  }
};

export const saveLeadDisposition = async (req, res) => {
  const { lead_id, user_id, status, remarks, reason, disposition_date } =
    req.body;

  try {
    await db.query(
      `INSERT INTO lead_dispositions (lead_id, user_id, status, remarks, reason, disposition_date)
   VALUES ($1, $2, $3, $4, $5, $6)`,
      [lead_id, user_id, status, remarks, reason, disposition_date]
    );

    res.status(201).json({ message: "Disposition saved" });
  } catch (err) {
    console.error("Save Disposition Error:", err);
    res.status(500).json({ error: "Failed to save disposition" });
  }
};

export const assignLeadToEmployee = async (req, res) => {
  const { id } = req.params;
  const { assigned_to } = req.body;

  try {
    const result = await db.query(
      `UPDATE contacts SET assigned_to = $1 WHERE id = $2 RETURNING *`,
      [assigned_to, id]
    );
    res.status(200).json({ message: "Lead assigned", lead: result.rows[0] });
  } catch (err) {
    console.error("Assignment Error:", err);
    res.status(500).json({ error: "Failed to assign lead" });
  }
};

export const getDispositions = async (req, res) => {
  const { user_id, status, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  let query = `SELECT * FROM lead_dispositions WHERE 1=1`;
  const values = [];

  if (user_id) {
    values.push(user_id);
    query += ` AND user_id = $${values.length}`;
  }

  if (status) {
    values.push(status);
    query += ` AND status = $${values.length}`;
  }

  query += ` ORDER BY disposition_date DESC LIMIT $${
    values.length + 1
  } OFFSET $${values.length + 2}`;
  values.push(limit, offset);

  try {
    const result = await db.query(query, values);
    res.json({ data: result.rows });
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({ error: "Failed to fetch dispositions" });
  }
};
