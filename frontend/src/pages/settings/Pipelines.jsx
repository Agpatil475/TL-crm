import React, { useState, useEffect } from "react";
import AddStageModal from "../../components/pipeline/AddStageModal";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Helper function for making API calls and handling errors
const apiCall = async (url, options = {}) => {
  try {
    const response = await fetch(url, options);
    const contentType = response.headers.get("content-type");
    if (!response.ok) {
      const errorData = contentType?.includes("application/json")
        ? await response.json()
        : await response.text();
      throw new Error(errorData.error || errorData || "An API error occurred");
    }
    if (contentType?.includes("application/json")) {
      return response.json();
    }
    return true;
  } catch (err) {
    toast.error(err.message);
    throw err;
  }
};

// Map to dynamically assign colors based on stage names, similar to your original code
const STAGE_COLORS = {
  OPEN: "bg-blue-50 border border-purple-400 text-purple-700",
  "IN PROGRESS": "bg-white border border-purple-200 text-black",
  CONVERTED: "bg-green-50 border border-green-400 text-green-700",
  LOST: "bg-red-50 border border-red-400 text-red-700",
  default: "bg-white border border-gray-300 text-black",
};

const getStageColor = (stageName) =>
  STAGE_COLORS[stageName] || STAGE_COLORS.default;

const Pipelines = () => {
  const [pipelines, setPipelines] = useState([]);
  const [currentPipelineId, setCurrentPipelineId] = useState("");
  const [currentStages, setCurrentStages] = useState([]);
  const [editStageName, setEditStageName] = useState(null);

  const [inputTag, setInputTag] = useState("");
  const [showAddModalAt, setShowAddModalAt] = useState(null);
  const [showPipelineModal, setShowPipelineModal] = useState(false);
  const [newPipelineName, setNewPipelineName] = useState("");

  const editStageData = currentStages.find((s) => s.name === editStageName);

  // Function to refresh stages for the current pipeline
  const refreshStages = async (pipelineId) => {
    if (!pipelineId) {
      setCurrentStages([]);
      return;
    }
    try {
      const data = await apiCall(`/api/pipelines/${pipelineId}/stages`);
      setCurrentStages(data);
    } catch (error) {
      setCurrentStages([]);
    }
  };

  // Fetch all pipelines on component mount
  useEffect(() => {
    const fetchPipelines = async () => {
      try {
        const data = await apiCall("/api/pipelines");
        setPipelines(data);
      } catch (error) {}
    };
    fetchPipelines();
  }, []);

  // Handler for when the pipeline selection changes
  const handlePipelineChange = (id) => {
    setCurrentPipelineId(id);
    setEditStageName(null); // Clear edit selection when changing pipeline
    refreshStages(id);
  };

  // All functional handlers remain the same
  const handleAddStage = async (newStageName) => {
    if (!currentPipelineId)
      return toast.error("Please select a pipeline first.");
    const newPosition = showAddModalAt + 1;
    try {
      await apiCall(`/api/pipelines/${currentPipelineId}/stages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newStageName.toUpperCase(),
          position: newPosition,
        }),
      });
      toast.success(`Stage '${newStageName.toUpperCase()}' created!`);
      await refreshStages(currentPipelineId);
      setShowAddModalAt(null);
    } catch (error) {}
  };

  const handleCreatePipeline = async () => {
    const name = newPipelineName.trim();
    if (!name) return toast.error("Pipeline name cannot be empty.");
    if (pipelines.some((p) => p.name.toLowerCase() === name.toLowerCase()))
      return toast.error("Pipeline with this name already exists.");

    try {
      const newPipeline = await apiCall("/api/pipelines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      toast.success(`Pipeline "${name}" created`);
      setPipelines((prev) => [...prev, newPipeline]);
      handlePipelineChange(newPipeline.id); // Select the new pipeline
      setShowPipelineModal(false);
      setNewPipelineName("");
    } catch (error) {}
  };

  const handleDeleteStage = async () => {
    if (!editStageData) return;
    try {
      await apiCall(
        `/api/pipelines/${currentPipelineId}/stages/${editStageData.id}`,
        { method: "DELETE" }
      );
      toast.success(`Stage "${editStageData.name}" deleted.`);
      setEditStageName(null);
      await refreshStages(currentPipelineId);
    } catch (error) {}
  };

  const handleSaveStage = async () => {
    const updatedStage = currentStages.find((s) => s.name === editStageName);
    if (!updatedStage) return;

    try {
      await apiCall(`/api/stages/${updatedStage.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tags: updatedStage.tags || [],
          transitions: updatedStage.transitions || [],
        }),
      });
      toast.success(`Stage "${updatedStage.name}" saved successfully!`);
      setEditStageName(null);
    } catch (error) {}
  };

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter" && inputTag.trim()) {
      e.preventDefault();
      const newTag = inputTag.trim();
      setCurrentStages(
        currentStages.map((stage) =>
          stage.name === editStageName
            ? { ...stage, tags: [...(stage.tags || []), newTag] }
            : stage
        )
      );
      setInputTag("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setCurrentStages(
      currentStages.map((stage) =>
        stage.name === editStageName
          ? { ...stage, tags: stage.tags.filter((t) => t !== tagToRemove) }
          : stage
      )
    );
  };

  const handleTransitionChange = (targetStageName) => {
    setCurrentStages(
      currentStages.map((stage) => {
        if (stage.name === editStageName) {
          const currentTransitions = stage.transitions || [];
          const updatedTransitions = currentTransitions.includes(
            targetStageName
          )
            ? currentTransitions.filter((s) => s !== targetStageName)
            : [...currentTransitions, targetStageName];
          return { ...stage, transitions: updatedTransitions };
        }
        return stage;
      })
    );
  };

  return (
    <div className="flex p-6 gap-6 bg-white">
      <ToastContainer
        position="bottom-right"
        autoClose={4000}
        hideProgressBar={false}
      />

      <div className="w-1/2 border p-4 rounded-lg">
        <h2 className="text-xl font-bold mb-4">Pipeline</h2>
        <div className="flex items-center gap-4 mb-6">
          <label className="text-sm font-semibold">Select Pipeline:</label>
          <select
            value={currentPipelineId}
            onChange={(e) => handlePipelineChange(Number(e.target.value))}
            className="border px-3 py-1 rounded text-sm"
          >
            <option value="" disabled>
              Select...
            </option>
            {pipelines.map((p) => (
              <option key={p.id} value={p.id}>
                {" "}
                {p.name}{" "}
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowPipelineModal(true)}
            className="text-sm text-purple-600 hover:underline"
          >
            Create Pipeline
          </button>
        </div>

        {/* THIS IS THE RESTORED UI LOGIC */}
        <div className="flex flex-col items-center gap-4">
          {currentStages.map((stage, index) => {
            // Logic to handle side-by-side stages like in your original code
            const isSideBySide =
              stage.name === "CONVERTED" || stage.name === "LOST";
            if (isSideBySide) return null; // These will be rendered together later

            const nextStage = currentStages[index + 1];
            const showSideBySidePair =
              nextStage &&
              (nextStage.name === "CONVERTED" || nextStage.name === "LOST");

            return (
              <React.Fragment key={stage.id}>
                <div
                  className={`w-[260px] text-center px-4 py-2 rounded-lg font-semibold shadow-sm cursor-pointer ${getStageColor(
                    stage.name
                  )}`}
                  onClick={() => setEditStageName(stage.name)}
                >
                  {stage.name}
                </div>

                {showSideBySidePair ? (
                  <div className="flex justify-center gap-4">
                    {currentStages
                      .filter(
                        (s) => s.name === "CONVERTED" || s.name === "LOST"
                      )
                      .map((sbs) => (
                        <div
                          key={sbs.id}
                          className={`w-[120px] text-center px-4 py-2 rounded-lg font-semibold shadow-sm cursor-pointer ${getStageColor(
                            sbs.name
                          )}`}
                          onClick={() => setEditStageName(sbs.name)}
                        >
                          {sbs.name}
                        </div>
                      ))}
                  </div>
                ) : (
                  index < currentStages.length - 1 && (
                    <div className="flex flex-col items-center gap-1">
                      <div className="h-5 w-[2px] bg-purple-300"></div>
                      <button
                        onClick={() => setShowAddModalAt(index)}
                        className="w-7 h-7 rounded-full border border-purple-500 text-purple-700 font-bold hover:bg-purple-100"
                      >
                        +
                      </button>
                      <div className="h-5 w-[2px] bg-purple-300"></div>
                    </div>
                  )
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="w-1/2 border p-6 rounded-lg bg-gray-50">
        <h3 className="text-xl font-bold mb-4">Edit Stage</h3>
        {editStageData ? (
          <>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Delete this stage</span>
              <button
                onClick={handleDeleteStage}
                className="px-3 py-1 rounded border text-sm hover:bg-red-100 border-red-300 text-red-700"
              >
                Delete Stage
              </button>
            </div>
            <label className="text-sm font-medium mb-1 block">
              Stage Name:
            </label>
            <input
              value={editStageData.name}
              readOnly
              className="w-full border p-2 rounded mb-4 bg-gray-200 cursor-not-allowed"
            />
            <label className="text-sm font-medium mb-1 block">Tags:</label>
            <div className="flex flex-wrap items-center gap-2 border rounded p-2 mb-4 bg-white min-h-[42px]">
              {(editStageData.tags || []).map((tag, i) => (
                <span
                  key={i}
                  className="bg-gray-200 px-3 py-1 rounded-full text-sm flex items-center"
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-2 text-red-600 font-bold"
                  >
                    &times;
                  </button>
                </span>
              ))}
              <input
                className="outline-none text-sm flex-grow"
                placeholder="Add tags..."
                value={inputTag}
                onChange={(e) => setInputTag(e.target.value)}
                onKeyDown={handleTagKeyDown}
              />
            </div>
            <details open>
              <summary className="cursor-pointer text-purple-700 font-medium mb-2">
                Additional Settings
              </summary>
              <div className="pl-4">
                <p className="font-medium mb-2">Transitions:</p>
                {currentStages.map((s) => (
                  <div key={s.id} className="flex items-center gap-2 mb-1">
                    <input
                      type="checkbox"
                      id={`transition-${s.id}`}
                      checked={
                        editStageData.transitions?.includes(s.name) || false
                      }
                      onChange={() => handleTransitionChange(s.name)}
                    />
                    <label htmlFor={`transition-${s.id}`}>{s.name}</label>
                  </div>
                ))}
              </div>
            </details>
            <div className="text-right mt-6 space-x-4">
              <button
                onClick={() => setEditStageName(null)}
                className="text-gray-600 hover:underline px-4 py-2"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveStage}
                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
              >
                Save Changes
              </button>
            </div>
          </>
        ) : (
          <p className="text-gray-500 text-center mt-10">
            Select a stage to edit
          </p>
        )}
      </div>

      {showAddModalAt !== null && (
        <AddStageModal
          onClose={() => setShowAddModalAt(null)}
          onSubmit={handleAddStage}
        />
      )}
      {showPipelineModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-[350px]">
            <h3 className="font-bold text-lg mb-4">Create New Pipeline</h3>
            <input
              type="text"
              placeholder="Pipeline Name *"
              value={newPipelineName}
              onChange={(e) => setNewPipelineName(e.target.value)}
              className="w-full border px-3 py-2 rounded mb-4"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowPipelineModal(false)}
                className="px-4 py-1 text-gray-600 hover:underline"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePipeline}
                className="bg-purple-600 text-white px-4 py-1 rounded hover:bg-purple-700"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pipelines;
