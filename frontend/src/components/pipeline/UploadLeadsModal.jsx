import React, { useState } from "react";
import * as XLSX from "xlsx";
import axios from "../../utils/axiosConfig";

const UploadLeadsModal = ({ campaignId, onClose, onSuccess }) => {
  const [previewData, setPreviewData] = useState([]);
  const [fileName, setFileName] = useState("");

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const binaryStr = event.target.result;
      const workbook = XLSX.read(binaryStr, { type: "binary" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet);
      setPreviewData(data);
    };
    reader.readAsBinaryString(file);
  };

  const handleSubmit = async () => {
    try {
      await axios.post("/api/leads/upload/save", {
        campaign_id: campaignId,
        leads: previewData,
      });
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving leads:", error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white rounded-md shadow-lg p-6 w-full max-w-4xl max-h-[80vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Upload Leads for Campaign</h2>

        <input
          type="file"
          accept=".xlsx, .xls, .csv"
          onChange={handleFileUpload}
          className="mb-4"
        />

        {fileName && (
          <p className="text-sm text-gray-500 mb-2">Previewing: {fileName}</p>
        )}

        {previewData.length > 0 && (
          <div className="overflow-x-auto border rounded-md mb-4">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-gray-100">
                <tr>
                  {Object.keys(previewData[0]).map((key, idx) => (
                    <th key={idx} className="px-4 py-2 border">
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewData.map((row, i) => (
                  <tr key={i} className="border-t hover:bg-gray-50">
                    {Object.values(row).map((val, j) => (
                      <td key={j} className="px-4 py-2 border">
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex justify-end mt-4 gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={previewData.length === 0}
            className="px-4 py-2 bg-purple-600 text-white rounded disabled:opacity-50"
          >
            Save Leads
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadLeadsModal;
