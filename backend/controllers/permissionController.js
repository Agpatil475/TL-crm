import db from "../db.js";

// GET all permissions
export const getAllPermissions = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM permissions ORDER BY id ASC");
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch permissions" });
  }
};

// CREATE new permission
export const createPermission = async (req, res) => {
  const { name } = req.body;
  try {
    const result = await db.query(
      "INSERT INTO permissions (name) VALUES ($1) RETURNING *",
      [name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to add permission" });
  }
};

export const batchCreatePermissions = async (req, res) => {
  const { groupName, subPermissions } = req.body;
  if (!groupName || !Array.isArray(subPermissions))
    return res.status(400).json({ error: "Invalid payload" });

  try {
    const created = [];
    for (let sub of subPermissions) {
      const fullName = `${groupName}: ${sub}`;
      const result = await db.query(
        "INSERT INTO permissions (name) VALUES ($1) ON CONFLICT DO NOTHING RETURNING *",
        [fullName]
      );
      if (result.rows[0]) created.push(result.rows[0]);
    }
    res.status(201).json({ message: "Permissions created", created });
  } catch (err) {
    res.status(500).json({ error: "Failed to create permissions" });
  }
};

// Get expand state per role
export const getGroupStates = async (req, res) => {
  const { roleId } = req.params;
  try {
    const result = await db.query(
      "SELECT group_name, expanded FROM permission_group_states WHERE role_id = $1",
      [roleId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch group states" });
  }
};

// Save expand state
export const saveGroupState = async (req, res) => {
  const { roleId, groupName, expanded } = req.body;
  try {
    await db.query(
      `
      INSERT INTO permission_group_states (role_id, group_name, expanded)
      VALUES ($1, $2, $3)
      ON CONFLICT (role_id, group_name)
      DO UPDATE SET expanded = $3
      `,
      [roleId, groupName, expanded]
    );
    res.status(200).json({ message: "Group state updated" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update group state" });
  }
};
