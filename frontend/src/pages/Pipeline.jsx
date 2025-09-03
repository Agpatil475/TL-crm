import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import CreateCampaignModal from "../components/CreateCampaignModal";
import FunnelChart from "../components/pipeline/FunnelChart";
import TagPieChart from "../components/pipeline/TagPieChart";
import CampaignListItem from "../components/pipeline/CampaignListItem";
import CustomSelect from "../components/CustomSelect";
import {
  BellIcon,
  MagnifyingGlassIcon, // SearchIcon is now MagnifyingGlassIcon in v2
  Cog6ToothIcon, // CogIcon is now Cog6ToothIcon in v2 (or similar)
  EllipsisVerticalIcon, // DotsVerticalIcon is now EllipsisVerticalIcon in v2
} from "@heroicons/react/24/outline"; // Importing from 24/outline for consistent styles

const Pipeline = () => {
  const [pipelines, setPipelines] = useState([]);
  const [selectedPipeline, setSelectedPipeline] = useState(null);
  const [funnelStats, setFunnelStats] = useState(null);
  const [tags, setTags] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [hidePausedCampaigns, setHidePausedCampaigns] = useState(false);
  const [filteredCampaigns, setFilteredCampaigns] = useState([]);

  // Fetch all pipelines on mount
  useEffect(() => {
    const fetchPipelines = async () => {
      try {
        const res = await axios.get("/api/pipelines");
        setPipelines(res.data);
        if (res.data.length > 0) {
          setSelectedPipeline(res.data[0]); // Set first pipeline as default
        }
      } catch (error) {
        console.error("Error fetching pipelines", error);
        // Handle error: e.g., set an error state, show a message
      }
    };
    fetchPipelines();
  }, []);

  // Fetch data when selected pipeline changes or campaigns are updated
  const fetchPipelineData = async () => {
    if (!selectedPipeline?.id) return; // Ensure pipeline is selected and has an ID

    try {
      const statsRes = await axios.get(
        `/api/pipelines/${selectedPipeline.id}/stats`
      );
      const tagsRes = await axios.get(
        `/api/pipelines/${selectedPipeline.id}/tags`
      );
      const campaignsRes = await axios.get(
        `/api/pipelines/${selectedPipeline.id}/campaigns`
      );

      setFunnelStats(statsRes.data);
      setTags(tagsRes.data);
      setCampaigns(campaignsRes.data);
    } catch (err) {
      console.error("Failed to fetch pipeline data", err);
      // Handle error for individual fetches
      setFunnelStats(null); // Clear stats on error
      setTags([]); // Clear tags on error
      setCampaigns([]); // Clear campaigns on error
    }
  };

  useEffect(() => {
    fetchPipelineData();
  }, [selectedPipeline]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (hidePausedCampaigns) {
      setFilteredCampaigns(campaigns.filter((c) => c.status === true)); // Assuming `status: true` for active
    } else {
      setFilteredCampaigns(campaigns);
    }
  }, [campaigns, hidePausedCampaigns]);

  const handleCampaignTogglePause = async (campaignId, currentStatus) => {
    try {
      await axios.put(`/api/campaigns/${campaignId}/status`, {
        status: !currentStatus,
      });
      // Refresh campaigns after status update
      fetchPipelineData();
    } catch (error) {
      console.error("Error updating campaign status:", error);
    }
  };

  const pipelineOptions = pipelines.map((p) => ({
    value: p.id,
    label: p.name,
  }));

  const funnelDataSummary = funnelStats
    ? [
        {
          label: "Total Leads",
          value: funnelStats.total || 0,
          color: "bg-blue-500",
        },
        {
          label: "In-Progress",
          value: funnelStats.inProgress || 0,
          color: "bg-yellow-500",
        },
        {
          label: "Closed",
          value: funnelStats.closed || 0,
          color: "bg-green-500",
        },
      ]
    : [];

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar UI */}
        <header className="flex items-center justify-between bg-white shadow-md p-4 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-800">
              {selectedPipeline?.name || "Select a Pipeline"} Pipeline
            </h1>
            {/* Custom View Dropdown */}
            <CustomSelect
              options={pipelineOptions}
              selectedValue={selectedPipeline?.id}
              onSelect={(id) =>
                setSelectedPipeline(pipelines.find((p) => p.id === id))
              }
              placeholder="Select Pipeline"
            />
          </div>

          <div className="flex items-center space-x-4">
            {/* Manage Pipelines Button */}
            <button className="flex items-center text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-100 text-sm">
              <Cog6ToothIcon className="h-5 w-5 mr-1" /> Manage Pipelines
            </button>

            {/* Create Campaign Button */}
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md font-medium text-sm transition duration-200"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-1"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                  clipRule="evenodd"
                />
              </svg>
              Create Campaign
            </button>

            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search..."
                className="pl-9 pr-3 py-2 rounded-md border border-gray-300 focus:ring-purple-500 focus:border-purple-500 text-sm"
              />
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>

            {/* Notification and User Icons */}
            <button className="text-gray-600 hover:text-gray-900 p-2 rounded-full hover:bg-gray-100">
              <BellIcon className="h-6 w-6" />
            </button>
            {/* <button className="text-gray-600 hover:text-gray-900 p-2 rounded-full hover:bg-gray-100">
              <img
                className="h-7 w-7 rounded-full object-cover"
                src="https://api.dicebear.com/7.x/initials/svg?seed=JD" // Placeholder for user avatar
                alt="User"
              />
            </button> */}
          </div>
        </header>

        {/* Main Content Body (scrollable) */}
        <div className="flex-1 overflow-auto p-6">
          {/* Charts Section */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white shadow rounded-lg p-4">
              <h2 className="font-semibold text-lg mb-4 text-gray-800">
                Lead Funnel by Stages
              </h2>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {funnelDataSummary.map((item, index) => (
                  <div
                    key={index}
                    className={`flex flex-col items-center p-3 rounded-lg ${item.color} text-white shadow-md`}
                  >
                    <span className="text-2xl font-bold">{item.value}</span>
                    <span className="text-xs">{item.label}</span>
                  </div>
                ))}
              </div>
              <FunnelChart stats={funnelStats} />
            </div>

            <div className="bg-white shadow rounded-lg p-4">
              <h2 className="font-semibold text-lg mb-2 text-gray-800">
                Leads by Tags
              </h2>
              <TagPieChart tags={tags} />
            </div>
          </section>
        </div>
      </div>

      {/* Campaign List Panel (Sidebar) */}
      <aside className="w-80 bg-white shadow-lg border-l border-gray-200 flex flex-col p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-800">Campaigns</h2>
          <label
            htmlFor="hide-paused"
            className="flex items-center cursor-pointer"
          >
            <span className="relative">
              <input
                type="checkbox"
                id="hide-paused"
                className="sr-only peer"
                checked={hidePausedCampaigns}
                onChange={(e) => setHidePausedCampaigns(e.target.checked)}
              />
              <div className="block bg-gray-200 w-10 h-6 rounded-full peer-checked:bg-purple-600 transition"></div>
              <div className="dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition peer-checked:translate-x-full"></div>
            </span>
            <span className="ml-2 text-sm text-gray-700">Hide Paused</span>
          </label>
        </div>

        <div className="flex-1 overflow-y-auto -mx-4 px-4 pb-4">
          {" "}
          {/* Added negative margin and padding for scrollbar inside */}
          {filteredCampaigns.length > 0 ? (
            filteredCampaigns.map((campaign) => (
              <CampaignListItem
                key={campaign.id}
                campaign={campaign}
                // onTogglePause={handleCampaignTogglePause} // Implement if pause functionality is needed from list item
                // isSelected={selectedCampaigns.includes(campaign.id)} // If multi-select is needed
                // onSelect={handleSelectCampaign}
              />
            ))
          ) : (
            <p className="text-gray-500 text-sm text-center pt-8">
              No campaigns found for this pipeline.
            </p>
          )}
        </div>
      </aside>

      {/* Create Campaign Modal */}
      {showCreateModal && (
        <CreateCampaignModal
          pipelineId={selectedPipeline?.id}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            fetchPipelineData(); // Refresh all data including campaigns
          }}
        />
      )}
    </div>
  );
};

export default Pipeline;
