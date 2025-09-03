import React, { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import PermissionMatrixTable from "../../components/permissions/PermissionMatrixTable";
import AddRoleModal from "../../components/permissions/AddRoleModal";
import AddPermissionModal from "../../components/permissions/AddPermissionModal";

const RolesAndPermissions = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [matrix, setMatrix] = useState({});
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  const fetchRoles = async () => {
    const res = await axios.get("/api/roles");
    setRoles(res.data);
  };

  const fetchPermissions = async () => {
    const res = await axios.get("/api/permissions");
    setPermissions(res.data);
  };

  const fetchMatrix = async () => {
    const matrixData = {};
    for (let role of roles) {
      const res = await axios.get(`/api/roles/${role.id}/permissions`);
      matrixData[role.id] = res.data.map((p) => p.id);
    }
    setMatrix(matrixData);
  };

  useEffect(() => {
    (async () => {
      await fetchRoles();
      await fetchPermissions();
    })();
  }, []);

  useEffect(() => {
    if (roles.length > 0) fetchMatrix();
  }, [roles]);

  const togglePermission = (roleId, permissionId) => {
    setMatrix((prev) => {
      const perms = new Set(prev[roleId]);
      if (perms.has(permissionId)) perms.delete(permissionId);
      else perms.add(permissionId);
      return { ...prev, [roleId]: Array.from(perms) };
    });
  };

  const handleSave = async () => {
    try {
      for (const roleId in matrix) {
        await axios.post("/api/roles/assign-permissions", {
          roleId: parseInt(roleId),
          permissionIds: matrix[roleId],
        });
      }
      alert("Permissions saved.");
    } catch {
      alert("Failed to save.");
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Roles & Permissions</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setShowPermissionModal(true)}
            className="text-sm border border-purple-500 text-purple-600 px-4 py-1 rounded"
          >
            + Add Permission
          </button>
          <button
            onClick={() => setShowRoleModal(true)}
            className="text-sm bg-purple-600 text-white px-4 py-1 rounded"
          >
            + Add Role
          </button>
        </div>
      </div>

      <PermissionMatrixTable
        roles={roles}
        permissions={permissions}
        matrix={matrix}
        onToggle={togglePermission}
        onReloadRoles={fetchRoles}
      />

      <div className="mt-6 flex justify-end gap-4">
        <button
          onClick={fetchMatrix}
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded"
        >
          Reset to Default
        </button>
        <button
          onClick={handleSave}
          className="bg-purple-600 text-white px-4 py-2 rounded"
        >
          Save Changes
        </button>
      </div>

      {showRoleModal && (
        <AddRoleModal
          onClose={() => setShowRoleModal(false)}
          onSuccess={() => {
            fetchRoles();
            fetchMatrix();
            setShowRoleModal(false);
          }}
        />
      )}

      {showPermissionModal && (
        <AddPermissionModal
          onClose={() => setShowPermissionModal(false)}
          onSuccess={() => {
            fetchPermissions();
            fetchMatrix();
            setShowPermissionModal(false);
          }}
        />
      )}
    </div>
  );
};

export default RolesAndPermissions;
