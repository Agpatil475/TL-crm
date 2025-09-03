// backend/controllers/dashboardController.js
import db from "../db.js";

export const getPinnedCampaigns = async (req, res) => {
  try {
    // Assuming 'campaigns' table has 'id' and 'name' columns
    const result = await db.query(
      "SELECT id, name FROM campaigns ORDER BY id DESC LIMIT 5"
    );
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getLeadSourceSummary = async (req, res) => {
  try {
    // Assuming 'lead_sources' table has 'id', 'source_name', and 'total_leads' columns
    const result = await db.query(
      "SELECT id, source_name, total_leads FROM lead_sources"
    );
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getLeadAnalysis = async (req, res) => {
  try {
    // Assuming 'lead_analysis' table has 'id', 'metric_name', and 'value' columns
    const result = await db.query(
      "SELECT id, metric_name, value FROM lead_analysis"
    );
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getCallAnalysis = async (req, res) => {
  try {
    // Assuming 'call_analysis' table has 'id', 'type', and 'count' columns
    const result = await db.query("SELECT id, type, count FROM call_analysis");
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// --- NEW CONTROLLERS FOR DYNAMIC SECTIONS ---

export const getAgentActivity = async (req, res) => {
  try {
    // In a real application, this would query your 'agent_activity' table.
    // For now, providing mock data.
    const mockData = {
      active: Math.floor(Math.random() * 10) + 1, // 1 to 10 active agents
      onBreak: Math.floor(Math.random() * 3), // 0 to 2 on break
      total: 19, // Fixed total agents for example
    };
    res.status(200).json(mockData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getLeadsByStage = async (req, res) => {
  try {
    // In a real application, this would query your 'leads_by_stage' table.
    // You could also use req.query to apply filters like feedback type or campaign ID.
    // const { feedback, campaignId } = req.query; // Example for filtering

    // For now, providing mock data.
    const mockData = [
      { id: 1, name: "Solved", count: 69, percentage: "66.35%" },
      {
        id: 2,
        name: "Inprogress",
        count: Math.floor(Math.random() * 20),
        percentage: (Math.random() * 10).toFixed(2) + "%",
      },
      {
        id: 3,
        name: "Coach",
        count: Math.floor(Math.random() * 5),
        percentage: (Math.random() * 2).toFixed(2) + "%",
      },
      { id: 4, name: "Hot", count: 1, percentage: "0.96%" },
      {
        id: 5,
        name: "Payment",
        count: Math.floor(Math.random() * 10),
        percentage: (Math.random() * 5).toFixed(2) + "%",
      },
      {
        id: 6,
        name: "Reschedule Delivery",
        count: Math.floor(Math.random() * 5),
        percentage: (Math.random() * 2).toFixed(2) + "%",
      },
      {
        id: 7,
        name: "Next Day Delivery",
        count: Math.floor(Math.random() * 5),
        percentage: (Math.random() * 2).toFixed(2) + "%",
      },
    ];
    res.status(200).json(mockData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteCampaign = async (req, res) => {
  const { id } = req.params; // Get campaign ID from URL parameter
  try {
    // In a real application, you would update a 'pinned' status in your campaigns table
    // or delete the entry from a 'pinned_campaigns' join table.
    // Example: await db.query("UPDATE campaigns SET is_pinned = FALSE WHERE id = $1", [id]);
    console.log(`Simulating unpinning/deleting campaign with ID: ${id}`);
    res.status(200).json({ message: `Campaign ${id} unpinned successfully.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
