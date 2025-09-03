import React, { useState } from "react";
import axios from "../../utils/axiosConfig";

const AddRoleModal = ({ onClose, onSuccess }) => {
  const [roleName, setRoleName] = useState("");

  const handleAdd = async () => {
    try {
      await axios.post("/api/roles/create", { name: roleName });
      onSuccess();
    } catch (err) {
      alert("Failed to add role");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-20 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded shadow w-96">
        <h3 className="text-lg font-semibold mb-4">Add New Role</h3>
        <input
          type="text"
          placeholder="Role Name"
          value={roleName}
          onChange={(e) => setRoleName(e.target.value)}
          className="w-full border px-3 py-2 rounded mb-4"
        />
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="text-gray-600">
            Cancel
          </button>
          <button
            onClick={handleAdd}
            className="bg-purple-600 text-white px-4 py-1 rounded"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddRoleModal;
