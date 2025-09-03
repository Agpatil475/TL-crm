import db from "../db.js";
// import pool from "../db.js"; // REMOVED: Redundant, use 'db'

// Create a campaign
export const createCampaign = async (req, res) => {
  //
  const {
    name,
    pipeline_id, // CHANGED: From pipeline_type to pipeline_id
    campaign_manager, //
    priority, //
    duplicate_handling, //
    lead_distribution, // NEW: Added lead_distribution
    lead_distribution_conditions, // NEW: Added lead_distribution_conditions
  } = req.body;
  try {
    const result = await db.query(
      //
      `INSERT INTO campaigns (name, pipeline_id, campaign_manager, priority, duplicate_handling, lead_distribution, lead_distribution_conditions, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, true, NOW()) RETURNING *`,
      [
        name,
        pipeline_id,
        campaign_manager,
        priority,
        duplicate_handling,
        lead_distribution,
        lead_distribution_conditions,
      ] // Updated parameters
    );
    res
      .status(201)
      .json({ message: "Campaign created", campaign: result.rows[0] }); //
  } catch (err) {
    res
      .status(500)
      .json({ error: "Failed to create campaign", details: err.message }); //
  }
};

// Get all campaigns
export const getAllCampaigns = async (req, res) => {
  //
  try {
    const result = await db.query(
      //
      "SELECT * FROM campaigns ORDER BY created_at DESC"
    );
    res.status(200).json(result.rows); //
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch campaigns" }); //
  }
};

// Assign agents
export const assignAgentsToCampaign = async (req, res) => {
  //
  const campaign_id = req.params.id; //
  const { agent_ids } = req.body; // e.g. [2, 3, 4]

  try {
    const values = agent_ids
      .map((agentId) => `('${campaign_id}', ${agentId})`)
      .join(", "); //
    await db.query(
      //
      `INSERT INTO campaign_agents (campaign_id, agent_id) VALUES ${values}`
    );
    res.status(200).json({ message: "Agents assigned to campaign" }); //
  } catch (err) {
    res
      .status(500)
      .json({ error: "Failed to assign agents", details: err.message }); //
  }
};

export async function updateCampaignStatus(req, res) {
  //
  try {
    const { id } = req.params; //
    const { status } = req.body; //

    const result = await db.query(
      // Standardized to db.query
      "UPDATE campaigns SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    ); //

    res.json(result.rows[0]); //
  } catch (err) {
    console.error("Error updating campaign status", err); //
    res.status(500).json({ error: "Error updating campaign status" }); //
  }
}
