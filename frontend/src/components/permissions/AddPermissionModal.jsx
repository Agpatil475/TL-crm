import React, { useState } from "react";
import axios from "../../utils/axiosConfig";
import { toast } from "react-toastify";

const AddPermissionModal = ({ onClose, onSuccess }) => {
  const [group, setGroup] = useState("");
  const [subs, setSubs] = useState([""]);

  const handleAddSub = () => setSubs([...subs, ""]);
  const handleSubChange = (i, val) => {
    const newSubs = [...subs];
    newSubs[i] = val;
    setSubs(newSubs);
  };

  const handleRemoveSub = (i) => {
    const newSubs = [...subs];
    newSubs.splice(i, 1);
    setSubs(newSubs);
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        groupName: group,
        subPermissions: subs.filter((s) => s.trim()),
      };
      await axios.post("/api/permissions/batch-create", payload);
      toast.success("Permissions added!");
      onSuccess();
    } catch {
      toast.error("Failed to create permissions");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded shadow w-[400px] max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-semibold mb-4">Add Permission Group</h2>

        <label className="text-sm font-medium">Permission Group Name</label>
        <input
          value={group}
          onChange={(e) => setGroup(e.target.value)}
          className="w-full mb-4 border px-3 py-2 rounded"
          placeholder="e.g., Contacts"
        />

        <label className="text-sm font-medium">Sub-Permissions</label>
        {subs.map((sub, i) => (
          <div key={i} className="flex items-center gap-2 mb-2">
            <input
              value={sub}
              onChange={(e) => handleSubChange(i, e.target.value)}
              className="flex-1 border px-3 py-1 rounded"
              placeholder="e.g., View Contact"
            />
            {subs.length > 1 && (
              <button
                onClick={() => handleRemoveSub(i)}
                className="text-red-500"
              >
                ×
              </button>
            )}
          </div>
        ))}

        <button onClick={handleAddSub} className="text-sm text-purple-600 mb-4">
          + Add Sub-Permission
        </button>

        <div className="flex justify-end gap-3 mt-4">
          <button onClick={onClose} className="text-gray-600">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="bg-purple-600 text-white px-4 py-1 rounded"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddPermissionModal;
