import React, { useState } from "react";
import { Pencil, Trash, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "react-toastify";
import axios from "../../utils/axiosConfig"; // ✅ use baseURL http://localhost:5000/api

// Group permissions by prefix (e.g., "Contacts: View")
const groupPermissions = (permissions) => {
  const groups = {};
  for (const perm of permissions) {
    const [group, sub] = perm.name.split(":").map((s) => s.trim());
    if (!groups[group]) groups[group] = [];
    groups[group].push({ ...perm, display: sub || group });
  }
  return groups;
};

const PermissionMatrixTable = ({
  roles,
  permissions,
  matrix,
  onToggle,
  onReloadRoles,
}) => {
  const [expandedGroups, setExpandedGroups] = useState({});
  const grouped = groupPermissions(permissions);

  const toggleGroup = (group) => {
    setExpandedGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  const handleEdit = async (id, currentName, setNewName, setEditing) => {
    try {
      await axios.patch(`/roles/${id}`, { name: currentName });
      toast.success("Role renamed!");
      setEditing(false);
      onReloadRoles();
    } catch {
      toast.error("Failed to rename role.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this role?")) return;
    try {
      await axios.delete(`/roles/${id}`);
      toast.success("Role deleted!");
      onReloadRoles();
    } catch {
      toast.error("Failed to delete role.");
    }
  };

  return (
    <div className="overflow-auto border rounded-lg">
      <table className="min-w-full text-sm text-center">
        <thead>
          <tr className="bg-purple-100 text-gray-700">
            <th className="py-2 px-4 text-left">Permission</th>
            {roles.map((role) => (
              <th key={role.id} className="px-4">
                <RoleHeader
                  role={role}
                  onRename={handleEdit}
                  onDelete={handleDelete}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Object.entries(grouped).map(([groupName, perms]) => (
            <React.Fragment key={groupName}>
              <tr
                className="bg-purple-50 text-left font-semibold text-purple-800 cursor-pointer"
                onClick={() => toggleGroup(groupName)}
              >
                <td className="px-4 py-2 flex items-center gap-2">
                  {expandedGroups[groupName] ? (
                    <ChevronUp size={16} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
                  {groupName}
                </td>
                <td colSpan={roles.length}></td>
              </tr>

              {expandedGroups[groupName] &&
                perms.map((permission) => (
                  <tr key={permission.id} className="border-t hover:bg-gray-50">
                    <td className="text-left px-6 py-2 text-sm text-gray-800">
                      {permission.display}
                    </td>
                    {roles.map((role) => (
                      <td key={role.id} className="py-2">
                        <input
                          type="checkbox"
                          checked={
                            Array.isArray(matrix[role.id]) &&
                            matrix[role.id].includes(permission.id)
                          }
                          onChange={() => onToggle(role.id, permission.id)}
                          className="accent-purple-600 w-5 h-5"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const RoleHeader = ({ role, onRename, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState(role.name);

  return (
    <div className="flex items-center justify-center gap-1">
      {editing ? (
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onBlur={() => onRename(role.id, newName, setNewName, setEditing)}
          className="text-xs border rounded px-2 py-1 w-24 text-center"
        />
      ) : (
        <>
          <span className="font-semibold">{role.name}</span>
          <Pencil
            size={14}
            onClick={() => setEditing(true)}
            className="cursor-pointer text-purple-600"
          />
          <Trash
            size={14}
            onClick={() => onDelete(role.id)}
            className="cursor-pointer text-red-500"
          />
        </>
      )}
    </div>
  );
};

export default PermissionMatrixTable;
