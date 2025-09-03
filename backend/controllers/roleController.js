import db from "../db.js";

// Create Role
export const createRole = async (req, res) => {
  const { name } = req.body;
  try {
    const role = await db.query(
      "INSERT INTO roles (name) VALUES ($1) RETURNING *",
      [name]
    );
    res.status(201).json(role.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get All Roles
export const getRoles = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM roles");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Assign Permissions
export const assignPermissions = async (req, res) => {
  const { roleId, permissionIds } = req.body;
  try {
    await db.query("DELETE FROM role_permissions WHERE role_id = $1", [roleId]);
    const queries = permissionIds.map((pid) =>
      db.query(
        "INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)",
        [roleId, pid]
      )
    );
    await Promise.all(queries);
    res.status(200).json({ message: "Permissions assigned successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get Permissions By Role
export const getPermissionsByRole = async (req, res) => {
  const { roleId } = req.params;
  try {
    const result = await db.query(
      `
      SELECT p.id, p.name
      FROM permissions p
      JOIN role_permissions rp ON rp.permission_id = p.id
      WHERE rp.role_id = $1
    `,
      [roleId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE role
export const deleteRole = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM roles WHERE id = $1", [id]);
    res.status(200).json({ message: "Role deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete role" });
  }
};

// UPDATE role name
export const updateRoleName = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  try {
    const result = await db.query(
      "UPDATE roles SET name = $1 WHERE id = $2 RETURNING *",
      [name, id]
    );
    res.status(200).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to update role name" });
  }
};
