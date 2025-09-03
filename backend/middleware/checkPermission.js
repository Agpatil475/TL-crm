// backend/middleware/checkPermission.js
import db from "../db.js";

export const checkPermission = (permissionName) => {
  return async (req, res, next) => {
    // Safety check to avoid crashing if req.user is undefined
    if (!req.user || !req.user.role_id) {
      return res
        .status(401)
        .json({ error: "Unauthorized: User not authenticated" });
    }

    const userRoleId = req.user.role_id;

    try {
      const result = await db.query(
        `
        SELECT 1 FROM role_permissions rp
        INNER JOIN permissions p ON p.id = rp.permission_id
        WHERE rp.role_id = $1 AND p.name = $2
        `,
        [userRoleId, permissionName]
      );

      if (result.rows.length > 0) {
        return next();
      }

      return res
        .status(403)
        .json({ error: "Forbidden: Insufficient permissions" });
    } catch (error) {
      console.error("Permission check error:", error);
      return res
        .status(500)
        .json({ error: "Server error while checking permissions" });
    }
  };
};
