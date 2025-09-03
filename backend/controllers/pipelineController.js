import db from "../db.js";

// 1. Get all pipelines
export const getPipelines = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM pipelines ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 2. Create a new pipeline
export const createPipeline = async (req, res) => {
  const { name } = req.body;
  // Get a client from the connection pool to run a transaction
  const client = await db.connect();

  const defaultStages = [
    { name: "OPEN", position: 0 },
    { name: "IN PROGRESS", position: 1 },
    { name: "CONVERTED", position: 2 },
    { name: "LOST", position: 3 },
  ];

  try {
    // Start the transaction
    await client.query("BEGIN");

    // Step 1: Insert the new pipeline and get its ID
    const pipelineResult = await client.query(
      "INSERT INTO pipelines (name) VALUES ($1) RETURNING *",
      [name]
    );
    const newPipeline = pipelineResult.rows[0];

    // Step 2: Loop through default stages and insert them for the new pipeline
    for (const stage of defaultStages) {
      await client.query(
        "INSERT INTO stages (pipeline_id, name, position) VALUES ($1, $2, $3)",
        [newPipeline.id, stage.name, stage.position]
      );
    }

    // Step 3: If everything is successful, commit the transaction
    await client.query("COMMIT");
    res.status(201).json(newPipeline);
  } catch (err) {
    // If any error occurs, roll back the entire transaction
    await client.query("ROLLBACK");
    res
      .status(500)
      .json({ error: "Failed to create pipeline: " + err.message });
  } finally {
    // Release the client back to the pool
    client.release();
  }
};

// 3. Get stages of pipeline
export const getStages = async (req, res) => {
  const { pipelineId } = req.params;
  try {
    const result = await db.query(
      "SELECT * FROM stages WHERE pipeline_id = $1 ORDER BY position ASC",
      [pipelineId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 4. Add new stage
export const addStage = async (req, res) => {
  const { pipelineId } = req.params;
  const { name, position } = req.body;
  try {
    const result = await db.query(
      "INSERT INTO stages (pipeline_id, name, position) VALUES ($1, $2, $3) RETURNING *",
      [pipelineId, name, position]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 5. Update stage with tags and transitions
export const updateStage = async (req, res) => {
  const { stageId } = req.params;
  const { tags, transitions } = req.body;
  try {
    await db.query(
      "UPDATE stages SET tags = $1, transitions = $2 WHERE id = $3",
      [tags, transitions, stageId]
    );

    res.status(200).json({ message: "Stage updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 6. Create transition
export const createTransition = async (req, res) => {
  const { fromStageId } = req.params;
  const { toStageId } = req.body;
  try {
    const result = await db.query(
      "INSERT INTO stage_transitions (from_stage_id, to_stage_id) VALUES ($1, $2) RETURNING *",
      [fromStageId, toStageId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 7. Get transitions by pipeline
export const getTransitionsByPipeline = async (req, res) => {
  const { pipelineId } = req.params;
  try {
    const result = await db.query(
      `SELECT st.id, st.from_stage_id, st.to_stage_id,
              s1.name AS from_name, s2.name AS to_name
       FROM stage_transitions st
       JOIN stages s1 ON s1.id = st.from_stage_id
       JOIN stages s2 ON s2.id = st.to_stage_id
       WHERE s1.pipeline_id = $1`,
      [pipelineId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteTransition = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM stage_transitions WHERE id = $1", [id]);
    res.status(200).json({ message: "Transition deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteStage = async (req, res) => {
  const { pipelineId, stageId } = req.params;
  try {
    await db.query("DELETE FROM stages WHERE pipeline_id = $1 AND id = $2", [
      pipelineId,
      stageId,
    ]);
    res.status(200).json({ message: "Stage deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAllPipelines = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM pipelines ORDER BY id ASC");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch pipelines" });
  }
};

export const getFunnelStats = async (req, res) => {
  const { pipelineId } = req.params;
  try {
    const total = await pool.query(
      "SELECT COUNT(*) FROM leads WHERE pipeline_id = $1",
      [pipelineId]
    );
    const inProgress = await pool.query(
      "SELECT COUNT(*) FROM leads WHERE pipeline_id = $1 AND status = 'in-progress'",
      [pipelineId]
    );
    const closed = await pool.query(
      "SELECT COUNT(*) FROM leads WHERE pipeline_id = $1 AND status = 'closed'",
      [pipelineId]
    );
    res.json({
      total: total.rows[0].count,
      inProgress: inProgress.rows[0].count,
      closed: closed.rows[0].count,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to get funnel stats" });
  }
};

export const getTags = async (req, res) => {
  const { pipelineId } = req.params;
  try {
    const result = await pool.query(
      `SELECT tag, COUNT(*) FROM leads WHERE pipeline_id = $1 GROUP BY tag`,
      [pipelineId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to get tag data" });
  }
};

export const getCampaignsByPipeline = async (req, res) => {
  const { pipelineId } = req.params;
  try {
    const result = await pool.query(
      `SELECT * FROM campaigns WHERE pipeline_id = $1 ORDER BY id DESC`,
      [pipelineId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to get campaigns" });
  }
};
