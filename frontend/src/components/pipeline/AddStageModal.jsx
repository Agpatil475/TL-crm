import React, { useState } from "react";

const AddStageModal = ({ onClose, onSubmit }) => {
  const [stageName, setStageName] = useState("");

  const handleCreate = () => {
    if (stageName.trim()) {
      onSubmit(stageName);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-[320px]">
        <h3 className="text-lg font-bold mb-4 text-center">Add Stage</h3>
        <input
          type="text"
          value={stageName}
          onChange={(e) => setStageName(e.target.value)}
          className="w-full border p-2 rounded mb-4"
          placeholder="Enter stage name"
        />
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddStageModal;
