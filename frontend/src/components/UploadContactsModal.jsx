import React, { useState, useEffect } from "react";
import axios from "../utils/axiosConfig";
import { X, Upload, ArrowLeft, ArrowRight, Video, Search } from "lucide-react";
import * as XLSX from "xlsx";

const UploadContactsModal = ({ onClose }) => {
  const [step, setStep] = useState(1);
  const [selectedFile, setSelectedFile] = useState(null);
  const [headers, setHeaders] = useState([]); // Excel file headers
  const [campaignOption, setCampaignOption] = useState("existing");
  const [selectedCampaignInput, setSelectedCampaignInput] = useState(""); // For text input of new campaign name
  const [selectedCampaignId, setSelectedCampaignId] = useState(""); // For ID of existing campaign
  const [campaigns, setCampaigns] = useState([]);
  const [pipelines, setPipelines] = useState([]);
  const [selectedPipelineId, setSelectedPipelineId] = useState("");
  const [searchCampaignTerm, setSearchCampaignTerm] = useState("");
  const [searchPipelineTerm, setSearchPipelineTerm] = useState("");

  const [mappedFields, setMappedFields] = useState({
    name: "",
    phone: "",
    alt_phone: "",
    email: "",
    location: "",
    // Basic Custom Fields, treated as separate inputs in "Map Fields" section
    contact_name: "",
    contact_number: "",
    city: "",
  });
  const [customContactProperties, setCustomContactProperties] = useState([]); // All enabled custom properties
  const [additionalSettings, setAdditionalSettings] = useState({
    leadDuplicacy: "Ignore Duplicate",
    followUp: "",
    assignToUser: "",
  });

  useEffect(() => {
    fetchCampaigns();
    fetchPipelines();
    fetchCustomContactProperties();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/contacts/campaigns"
      );
      setCampaigns(res.data);
    } catch (err) {
      console.error("Failed to load campaigns", err);
    }
  };

  const fetchPipelines = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/pipelines");
      setPipelines(res.data);
    } catch (err) {
      console.error("Failed to load pipelines", err);
    }
  };

  const fetchCustomContactProperties = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/custom-properties"
      );
      const enabledFields = res.data.filter((field) => field.is_enabled);
      setCustomContactProperties(enabledFields);

      // Initialize mappedFields for dynamic custom properties if they are not already defined as "basic" mapped fields
      setMappedFields((prev) => {
        const newMappedFields = { ...prev };
        enabledFields.forEach((field) => {
          if (!Object.keys(prev).includes(field.label)) {
            // Only add if not a hardcoded mapped field
            newMappedFields[field.label] = "";
          }
        });
        return newMappedFields;
      });
    } catch (err) {
      console.error("Failed to fetch custom contact properties", err);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = async (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        setHeaders(json[0]); // first row contains headers
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const handleFieldChange = (field, value) => {
    setMappedFields((prev) => ({ ...prev, [field]: value }));
  };

  const handleSettingChange = (key, value) => {
    setAdditionalSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      alert("Please select a file to upload.");
      return;
    }

    let campaignToSendValue; // This will be the ID or the Name to send to backend
    if (campaignOption === "existing") {
      campaignToSendValue = selectedCampaignId;
    } else {
      // New campaign
      campaignToSendValue = selectedCampaignInput.trim();
    }

    if (!campaignToSendValue || !selectedPipelineId) {
      alert("Invalid campaign or pipeline selected.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("campaign", campaignToSendValue);
    formData.append("pipeline", selectedPipelineId);
    formData.append("mappedFields", JSON.stringify(mappedFields));
    formData.append("settings", JSON.stringify(additionalSettings));
    formData.append("campaignOption", campaignOption); // Send campaign option to backend for logic

    try {
      const res = await axios.post(
        "http://localhost:5000/api/contacts/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      alert(res.data.message || "Upload successful");
      setStep(5);
    } catch (error) {
      console.error("Upload Error:", error);
      alert(error.response?.data?.error || "Upload failed");
    }
  };

  const filteredCampaigns = campaigns.filter((campaign) =>
    campaign.name.toLowerCase().includes(searchCampaignTerm.toLowerCase())
  );

  const filteredPipelines = pipelines.filter((pipeline) =>
    pipeline.name.toLowerCase().includes(searchPipelineTerm.toLowerCase())
  );

  // Define the ordered fields for mapping as seen in image_31d95b.png
  const orderedMappedFields = [
    { label: "Name", key: "name" },
    { label: "Phone", key: "phone" },
    { label: "Alt Phone", key: "alt_phone" },
    { label: "Email", key: "email" },
    { label: "Location", key: "location" },
    // These appear as specific inputs, not generic custom fields in the mapping UI
    { label: "Contact Name (Custom)", key: "contact_name", isCustomUI: true },
    {
      label: "Contact Number (Custom)",
      key: "contact_number",
      isCustomUI: true,
    },
    { label: "City (Custom)", key: "city", isCustomUI: true },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl p-6 shadow-xl w-[650px] relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-black"
        >
          <X />
        </button>
        <h2 className="text-xl font-semibold text-purple-700 mb-4 flex items-center gap-2">
          Upload Leads
          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full flex items-center gap-1">
            <Video size={14} />
            Learn More
          </span>
        </h2>

        {/* Step 1: Upload File - image_31e0ff.png */}
        {step === 1 && (
          <>
            <div className="border-2 border-dashed border-purple-400 rounded p-6 mb-4 text-center">
              <p className="text-purple-600 font-medium mb-2">
                Drag and drop file
              </p>
              <label className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 cursor-pointer">
                Browse
                <input
                  type="file"
                  accept=".csv,.xls,.xlsx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <p className="text-sm text-gray-500 mt-2">
                Supported formats are .csv, .xls, .xlsx
              </p>
            </div>
            <p className="text-sm text-gray-600 mb-4 text-center">
              Max leads: 25,000 at a time, file size limit: 3MB.{" "}
              <a href="#" className="text-blue-600 hover:underline">
                Download Sample file
              </a>
            </p>
            <p className="text-xs text-red-500 text-center mb-4">
              <span className="font-semibold">
                No specific column order needed!
              </span>{" "}
              Just include crucial details like name and number in the file.
            </p>
            <div className="text-right">
              <button
                disabled={!selectedFile}
                onClick={() => setStep(2)}
                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 disabled:opacity-50"
              >
                Next <ArrowRight className="inline ml-1" size={14} />
              </button>
            </div>
          </>
        )}

        {/* Step 2: Campaign & Pipeline - image_31e118.png, image_31e137.png, image_31e11e.png */}
        {step === 2 && (
          <>
            <div className="flex gap-4 mb-4">
              <button
                className={`flex-1 px-4 py-2 border rounded ${
                  campaignOption === "existing"
                    ? "bg-purple-100 border-purple-400 font-semibold"
                    : "border-gray-300"
                }`}
                onClick={() => {
                  setCampaignOption("existing");
                  setSelectedCampaignInput("");
                }}
              >
                <span className="text-purple-600 font-semibold">Suggested</span>
                <br />
                Add leads in existing campaign
              </button>
              <button
                className={`flex-1 px-4 py-2 border rounded ${
                  campaignOption === "new"
                    ? "bg-purple-100 border-purple-400 font-semibold"
                    : "border-gray-300"
                }`}
                onClick={() => {
                  setCampaignOption("new");
                  setSelectedCampaignId("");
                }}
              >
                Create a new campaign
              </button>
            </div>

            <label className="block mb-2 text-sm font-medium">
              Select Campaign *
            </label>
            {campaignOption === "existing" ? (
              <div className="relative mb-4">
                <input
                  type="text"
                  placeholder="Search Campaign"
                  className="w-full border px-3 py-2 rounded pr-10 focus:ring-2 ring-purple-300"
                  value={searchCampaignTerm}
                  onChange={(e) => setSearchCampaignTerm(e.target.value)}
                />
                <Search
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <select
                  className="w-full border px-3 py-2 rounded mt-2 focus:ring-2 ring-purple-300"
                  value={selectedCampaignId}
                  onChange={(e) => setSelectedCampaignId(e.target.value)}
                  size={Math.min(filteredCampaigns.length + 1, 6)} // Show up to 6 options or less
                  multiple={false}
                >
                  <option value="">Select an existing campaign</option>
                  {filteredCampaigns.map((camp) => (
                    <option key={camp.id} value={camp.id}>
                      {camp.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <input
                className="w-full border px-3 py-2 rounded mb-4 focus:ring-2 ring-purple-300"
                placeholder="Enter new campaign name"
                value={selectedCampaignInput}
                onChange={(e) => setSelectedCampaignInput(e.target.value)}
              />
            )}

            <label className="block mb-2 text-sm font-medium">
              Select Pipeline *
            </label>
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="Search Pipeline"
                className="w-full border px-3 py-2 rounded pr-10 focus:ring-2 ring-purple-300"
                value={searchPipelineTerm}
                onChange={(e) => setSearchPipelineTerm(e.target.value)}
              />
              <Search
                size={18}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                className="w-full border px-3 py-2 rounded mt-2 focus:ring-2 ring-purple-300"
                value={selectedPipelineId}
                onChange={(e) => setSelectedPipelineId(e.target.value)}
                size={Math.min(filteredPipelines.length + 1, 6)}
                multiple={false}
              >
                <option value="">Select Pipeline</option>
                {filteredPipelines.map((pipe) => (
                  <option key={pipe.id} value={pipe.id}>
                    {pipe.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => setStep(1)}
                className="text-purple-700 flex items-center"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                disabled={
                  (campaignOption === "existing" && !selectedCampaignId) ||
                  (campaignOption === "new" && !selectedCampaignInput.trim()) ||
                  !selectedPipelineId
                }
                onClick={() => setStep(3)}
                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 disabled:opacity-50"
              >
                Next <ArrowRight size={14} className="ml-1" />
              </button>
            </div>
          </>
        )}

        {/* Step 3: Map Fields - image_31d95b.png, image_31e158.png */}
        {step === 3 && (
          <>
            <p className="text-sm text-gray-600 mb-4">
              Map columns to Custom Contact Properties if available
            </p>
            {/* Render fields in specific order as per image_31d95b.png */}
            {orderedMappedFields.map((field) => (
              <div key={field.key} className="mb-4">
                <label className="block mb-1 capitalize text-sm text-gray-700">
                  {field.label}
                </label>
                <select
                  value={mappedFields[field.key]}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  className="w-full border px-3 py-2 rounded focus:ring-2 ring-purple-300"
                >
                  <option value="">Select column</option>
                  {headers.map((header, index) => (
                    <option key={index} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </div>
            ))}

            {/* Dynamically rendered other Custom Contact Properties */}
            {customContactProperties.map((field) => {
              // Ensure this custom field is not one of the hardcoded "basic custom fields" already mapped above
              const isCoveredByOrderedMappedFields = orderedMappedFields.some(
                (of) => of.key === field.label
              );
              if (isCoveredByOrderedMappedFields) return null;

              return (
                <div key={field.label} className="mb-4">
                  <label className="block mb-1 capitalize text-sm text-gray-700">
                    {field.name} (Custom)
                  </label>
                  <select
                    value={mappedFields[field.label] || ""}
                    onChange={(e) =>
                      handleFieldChange(field.label, e.target.value)
                    }
                    className="w-full border px-3 py-2 rounded focus:ring-2 ring-purple-300"
                  >
                    <option value="">Select column</option>
                    {headers.map((header, index) => (
                      <option key={index} value={header}>
                        {header}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}

            {/* Additional Settings */}
            <div className="mt-6 border-t pt-4">
              <h4 className="font-semibold text-sm mb-2">
                Additional Settings
              </h4>

              <label className="block text-sm mb-1">Lead Duplicacy</label>
              <select
                className="w-full border px-3 py-2 rounded mb-3 focus:ring-2 ring-purple-300"
                value={additionalSettings.leadDuplicacy}
                onChange={(e) =>
                  handleSettingChange("leadDuplicacy", e.target.value)
                }
              >
                <option value="Ignore Duplicate">
                  Ignore Duplicate (Default)
                </option>
                <option value="Merge Duplicate">Merge Duplicate</option>
                <option value="Create Duplicate Leads">
                  Create Duplicate Leads
                </option>
                <option value="Merge Duplicate and Reopen Closed Leads">
                  Merge Duplicate and Reopen Closed Leads
                </option>
              </select>

              <label className="block text-sm mb-1">
                Set Follow-up (e.g., YYYY-MM-DD HH:MM)
              </label>
              <input
                className="w-full border px-3 py-2 rounded mb-3 focus:ring-2 ring-purple-300"
                type="text"
                placeholder="e.g., 2025-06-24 10:30"
                value={additionalSettings.followUp}
                onChange={(e) =>
                  handleSettingChange("followUp", e.target.value)
                }
              />

              <label className="block text-sm mb-1">Assign to User</label>
              <input
                className="w-full border px-3 py-2 rounded focus:ring-2 ring-purple-300"
                type="text"
                placeholder="Enter User ID or Name"
                value={additionalSettings.assignToUser}
                onChange={(e) =>
                  handleSettingChange("assignToUser", e.target.value)
                }
              />
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => setStep(2)}
                className="text-purple-700 flex items-center"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                onClick={handleSubmit}
                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 flex items-center disabled:opacity-50"
              >
                <Upload size={16} className="mr-1" /> Submit
              </button>
            </div>
          </>
        )}

        {/* Step 5: Done */}
        {step === 5 && (
          <div className="text-center p-6">
            <h3 className="text-xl font-semibold text-green-700 mb-2">
              Upload Complete
            </h3>
            <p className="text-gray-600">
              Leads uploaded and saved successfully.
            </p>
            <button
              onClick={onClose}
              className="mt-4 bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadContactsModal;
