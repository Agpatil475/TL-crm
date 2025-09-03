import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { ChevronDownIcon, XMarkIcon } from "@heroicons/react/24/solid";
import SetConditionsModal from "../components/SetConditionsModal"; // New component import

const CreateCampaignModal = ({ onClose, onSuccess }) => {
  const [name, setName] = useState("");
  const [pipelines, setPipelines] = useState([]);
  const [selectedPipelineId, setSelectedPipelineId] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [duplicate, setDuplicate] = useState("Ignore Duplicate");
  const [managerId, setManagerId] = useState("");
  const [allUsers, setAllUsers] = useState([]); // Store all users
  const [managers, setManagers] = useState([]); // Filtered managers
  const [agents, setAgents] = useState([]); // Filtered agents
  const [selectedAgents, setSelectedAgents] = useState([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [leadDistribution, setLeadDistribution] = useState("AI Assignment");
  const [tempLeadDistribution, setTempLeadDistribution] =
    useState("AI Assignment"); // To hold selection before confirm
  const [showConfirmModal, setShowConfirmModal] = useState(false); // For confirmation popup

  const [showSetConditionsModal, setShowSetConditionsModal] = useState(false);
  const [leadDistributionConditions, setLeadDistributionConditions] = useState({
    columnName: "",
    options: [], // [{ id: 1, value: 'Hindi', assignToUserId: 123 }]
    otherwiseAssignTo: "", // user_id or 'choose_user'
  });

  useEffect(() => {
    // Fetch users (managers and agents)
    axios
      .get("/api/auth/users")
      .then((res) => {
        const usersList = res.data.users || res.data; // Assuming res.data might directly be the array or has a 'users' key
        setAllUsers(usersList);
        const filteredManagers = usersList.filter(
          (u) => u.role === "ORG_ADMIN" || u.role === "MANAGER"
        );
        const filteredAgents = usersList.filter((u) => u.role === "AGENT");
        setManagers(filteredManagers);
        setAgents(filteredAgents);

        // Auto-select first manager/admin as default if available
        if (filteredManagers.length > 0) {
          setManagerId(filteredManagers[0].id);
        }
      })
      .catch((error) => {
        console.error(
          "Error fetching users:",
          error.response?.data || error.message
        );
        setAllUsers([]);
        setManagers([]);
        setAgents([]);
      });

    // Fetch pipelines
    axios
      .get("/api/pipelines")
      .then((res) => {
        setPipelines(res.data);
        if (res.data.length > 0) {
          setSelectedPipelineId(res.data[0].id); // Set first pipeline as default
        }
      })
      .catch((error) => console.error("Error fetching pipelines:", error));
  }, []);

  const handleLeadDistributionChange = (e) => {
    const newSelection = e.target.value;
    if (
      newSelection === "Conditional Assignment" &&
      leadDistribution === "AI Assignment"
    ) {
      setTempLeadDistribution(newSelection);
      setShowConfirmModal(true); // Show confirmation if switching to Conditional from AI
    } else {
      setLeadDistribution(newSelection);
    }
  };

  const confirmLeadDistributionChange = () => {
    setLeadDistribution(tempLeadDistribution);
    setShowConfirmModal(false);
  };

  const cancelLeadDistributionChange = () => {
    setTempLeadDistribution(leadDistribution); // Revert temp selection
    setShowConfirmModal(false);
  };

  const handleSetConditionsSave = (conditions) => {
    setLeadDistributionConditions(conditions);
    setShowSetConditionsModal(false);
  };

  const handleSubmit = async () => {
    if (!name || !selectedPipelineId || !managerId) {
      alert(
        "Please fill in all required fields: Campaign Name, Pipeline, and Campaign Manager."
      );
      return;
    }

    // Basic validation for conditional assignment
    if (leadDistribution === "Conditional Assignment") {
      if (
        !leadDistributionConditions.columnName ||
        leadDistributionConditions.options.length === 0
      ) {
        alert("Please set conditions for Conditional Assignment.");
        return;
      }
    }

    try {
      const payload = {
        name,
        pipeline_id: selectedPipelineId,
        priority,
        duplicate_handling: duplicate,
        campaign_manager: managerId,
        status: true,
        lead_distribution: leadDistribution,
      };

      if (leadDistribution === "Conditional Assignment") {
        payload.lead_distribution_conditions = leadDistributionConditions;
      }

      const res = await axios.post("/api/campaigns", payload);

      const campaignId = res.data.campaign.id;

      if (selectedAgents.length > 0) {
        await axios.post(`/api/campaigns/${campaignId}/assign-agents`, {
          agent_ids: selectedAgents,
        });
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error(
        "Error creating campaign:",
        error.response?.data || error.message
      );
      alert(
        `Failed to create campaign: ${
          error.response?.data?.error || error.message
        }`
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-lg shadow-xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-5 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">
            Create Campaign
          </h3>
          <button
            type="button"
            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center"
            onClick={onClose}
          >
            <XMarkIcon className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          <div className="mb-4">
            <label
              htmlFor="campaign-name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Campaign Name
            </label>
            <input
              type="text"
              id="campaign-name"
              placeholder="e.g., Summer Sales Campaign"
              className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label
              htmlFor="pipeline-select"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Pipeline
            </label>
            <select
              id="pipeline-select"
              value={selectedPipelineId}
              onChange={(e) => setSelectedPipelineId(parseInt(e.target.value))}
              className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 bg-white"
            >
              {pipelines.length === 0 ? (
                <option value="">Loading Pipelines...</option>
              ) : (
                <>
                  <option value="">Select Pipeline</option>
                  {pipelines.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          <div className="mb-4">
            <label
              htmlFor="manager-select"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Campaign Manager
            </label>
            <select
              id="manager-select"
              value={managerId}
              onChange={(e) => setManagerId(parseInt(e.target.value))}
              className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 bg-white"
            >
              {managers.length === 0 ? (
                <option value="">No Managers available</option>
              ) : (
                <>
                  <option value="">Select Manager</option>
                  {managers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assign Agents
            </label>
            <div className="grid grid-cols-2 gap-2 mt-1 p-3 border border-gray-300 rounded-md bg-gray-50 max-h-48 overflow-y-auto">
              {agents.length === 0 ? (
                <p className="text-sm text-gray-500 col-span-2">
                  No agents available.
                </p>
              ) : (
                agents.map((a) => (
                  <label key={a.id} className="inline-flex items-center">
                    <input
                      type="checkbox"
                      value={a.id}
                      checked={selectedAgents.includes(a.id)}
                      onChange={(e) =>
                        setSelectedAgents((prev) =>
                          e.target.checked
                            ? [...prev, parseInt(e.target.value)]
                            : prev.filter(
                                (id) => id !== parseInt(e.target.value)
                              )
                        )
                      }
                      className="form-checkbox h-4 w-4 text-purple-600 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-800">{a.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          {/* Advanced Settings Section */}
          <div className="mb-4 border-t border-gray-200 pt-4">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex justify-between items-center w-full text-left text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              Additional Settings
              <ChevronDownIcon
                className={`w-5 h-5 transition-transform duration-200 ${
                  showAdvanced ? "rotate-180" : ""
                }`}
              />
            </button>
            {showAdvanced && (
              <div className="mt-4 space-y-3">
                {/* Lead Distribution Settings */}
                <div>
                  <label
                    htmlFor="lead-distribution-select"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Lead Distribution
                  </label>
                  <select
                    id="lead-distribution-select"
                    value={leadDistribution}
                    onChange={handleLeadDistributionChange}
                    className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 bg-white"
                  >
                    <option value="AI Assignment">AI Assignment</option>
                    <option value="Equal Assignment">Equal Assignment</option>
                    <option value="Conditional Assignment">
                      Conditional Assignment
                    </option>
                  </select>
                </div>

                {leadDistribution === "Conditional Assignment" && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      Set Conditions
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSetConditionsModal(true)}
                      className="px-3 py-1.5 text-sm bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      Set Conditions
                    </button>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="priority-select"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Campaign Priority
                  </label>
                  <select
                    id="priority-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 bg-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="duplicate-handling-select"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Lead Duplicacy
                  </label>
                  <select
                    id="duplicate-handling-select"
                    value={duplicate}
                    onChange={(e) => setDuplicate(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 bg-white"
                  >
                    <option value="Ignore Duplicate">
                      Ignore Duplicate (Default)
                    </option>
                    <option value="Update Existing">Update Existing</option>
                    <option value="Create New">Create New</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end p-5 bg-gray-50 border-t border-gray-200 rounded-b-lg">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 rounded-md border border-gray-300 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="ml-3 px-5 py-2.5 text-sm font-medium text-white bg-purple-600 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            Create
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 shadow-xl w-full max-w-sm text-center">
            <h4 className="text-lg font-semibold mb-4">Confirm</h4>
            <p className="text-sm text-gray-600 mb-6">
              Selecting this option, you will be disabling the default AI-based
              system of NeoDove for assigning the lead to the user. Also,
              applying conditional assignment, or assigning lead via bulk upload
              will override this.
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={cancelLeadDistributionChange}
                className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={confirmLeadDistributionChange}
                className="px-4 py-2 text-sm bg-purple-600 text-white rounded-md hover:bg-purple-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Set Conditions Modal */}
      {showSetConditionsModal && (
        <SetConditionsModal
          onClose={() => setShowSetConditionsModal(false)}
          onSave={handleSetConditionsSave}
          initialConditions={leadDistributionConditions}
          agents={agents} // Pass agents for user selection
        />
      )}
    </div>
  );
};

export default CreateCampaignModal;
