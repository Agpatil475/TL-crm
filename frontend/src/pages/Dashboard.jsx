// /frontend/src/pages/Dashboard.jsx
import React, { useEffect, useState, useCallback } from "react";
import CampaignCard from "../components/CampaignCard";
import LeadSourceDonutChart from "../components/LeadSourceDonutChart";
import { useNavigate } from "react-router-dom";

import {
  getCampaigns,
  getLeadSources,
  getLeadAnalysis,
  getCallAnalysis,
  getAgentActivity,
  getLeadsByStage,
  deleteCampaign,
  getFeedbackTypes,
  getAllCampaignsForDropdown,
} from "../services/dashboardAPI";

// Helper/Child Components (can be moved to separate files in 'components' if they grow complex)

// Call Overview Component (Reused in both views)
const CallOverview = ({ callAnalysis }) => {
  if (!callAnalysis || callAnalysis.length === 0) return null;

  const attempted =
    callAnalysis.find((c) => c.type === "Attempted")?.count || 0;
  const connected =
    callAnalysis.find((c) => c.type === "Connected")?.count || 0;
  const attendedVsConnected =
    attempted > 0 ? ((connected / attempted) * 100).toFixed(0) : 0;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex flex-col items-center justify-center min-h-[160px] h-full">
      {" "}
      {/* Adjust height for flexibility */}
      <h3 className="text-lg font-semibold mb-2">Call Overview</h3>
      {/* For Classic View, the image shows 0% if connected is 0, so avoid NaN */}
      <div className="relative w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-xl font-bold text-purple-700">
        <span className="z-10">{connected > 0 ? attendedVsConnected : 0}%</span>
      </div>
      <p className="mt-2 text-sm text-gray-500">Attended vs Connected</p>
      <div className="flex justify-around w-full mt-4 text-sm">
        <div>
          Connected: <span className="font-medium">{connected}</span>
        </div>
        <div>
          Attempted: <span className="font-medium">{attempted}</span>
        </div>
      </div>
      <button className="text-purple-600 text-sm font-medium mt-2 hover:underline">
        View Report
      </button>{" "}
      {/* Added View Report button */}
    </div>
  );
};

// Agent Activity Component (Reused in both views)
const AgentActivity = ({ agentActivity }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 min-h-[160px] h-full">
      {" "}
      {/* Adjust height */}
      <h3 className="text-lg font-semibold mb-2">Agent Activity</h3>
      <ul className="space-y-2 text-sm">
        <li>
          Active Agents:{" "}
          <span className="font-medium">
            {agentActivity.active || 0}/{agentActivity.total || 0}
          </span>
        </li>
        <li>
          On-Break Agents:{" "}
          <span className="font-medium">
            {agentActivity.onBreak || 0}/{agentActivity.total || 0}
          </span>
        </li>
      </ul>
    </div>
  );
};

// LeadsByStage Component (Reused in both views)
const LeadsByStage = ({
  leadsByStage,
  onFilterChange,
  feedbackTypes,
  campaignsForDropdown,
}) => {
  const [selectedFeedback, setSelectedFeedback] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState("");

  const handleFeedbackChange = (e) => {
    const value = e.target.value;
    setSelectedFeedback(value);
    onFilterChange({ feedback: value });
    console.log("Feedback changed to:", value);
  };

  const handleCampaignChange = (e) => {
    const value = e.target.value;
    setSelectedCampaign(value);
    onFilterChange({ campaignId: value });
    console.log("Campaign changed to:", value);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 min-h-[300px] h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Leads by Stage</h3>
        <div className="flex items-center gap-2">
          <select
            onChange={handleFeedbackChange}
            value={selectedFeedback}
            className="bg-white px-3 py-1 rounded-md border border-gray-200 shadow-sm text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">Feedback ▼</option>
            {feedbackTypes.map((type) => (
              <option key={type.id} value={type.name}>
                {type.name}
              </option>
            ))}
          </select>
          <select
            onChange={handleCampaignChange}
            value={selectedCampaign}
            className="bg-white px-3 py-1 rounded-md border border-gray-200 shadow-sm text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">Campaign ▼</option>
            {campaignsForDropdown.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>
                {campaign.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <ul className="space-y-3">
        {leadsByStage.map((stage) => (
          <li
            key={stage.id}
            className="flex justify-between items-center text-sm"
          >
            <span>{stage.name}</span>{" "}
            <span className="font-medium">
              {stage.count} ({stage.percentage})
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

// ToolsToImproveEfficiency Component (Reused in both views)
const ToolsToImproveEfficiency = ({ handleViewReport }) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      <ToolCard
        title="User Trends"
        icon="📈"
        description="Discover how your calls, conversions, and leads have evolved over time."
        onClick={() => handleViewReport("reports/user-trends")}
      />
      <ToolCard
        title="Business Trend"
        icon="📊"
        description="Get business insights in conversions, calls & lead sources are driving results."
        onClick={() => handleViewReport("reports/business-trend")}
      />
      <ToolCard
        title="Workflow"
        icon="⚙️"
        description="Create workflows to handle actions like sending WhatsApp messages and more."
        onClick={() => handleViewReport("reports/workflow")}
      />
      <ToolCard
        title="Leaderboard"
        icon="🏆"
        description="Track performance - See top performing agents sorted on the leaderboard."
        comingSoon={true}
        onClick={() => alert("Leaderboard coming soon!")}
      />
    </div>
  );
};

// ToolCard Component (Reused in both views)
const ToolCard = ({ title, icon, description, comingSoon, onClick }) => {
  return (
    <div
      className={`bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-col justify-between h-40 relative ${
        !comingSoon ? "cursor-pointer hover:shadow-md transition-shadow" : ""
      }`}
      onClick={!comingSoon ? onClick : undefined}
    >
      {comingSoon && (
        <span className="absolute top-2 right-2 bg-purple-200 text-purple-800 text-xs px-2 py-1 rounded-full">
          Coming Soon
        </span>
      )}
      <h4 className="text-lg font-semibold flex items-center gap-2">
        <span role="img" aria-label={title}>
          {icon}
        </span>{" "}
        {title}
      </h4>
      <p className="text-sm text-gray-600 mt-2">{description}</p>
      {!comingSoon && (
        <button
          className="text-purple-600 font-semibold text-sm self-end mt-2"
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
        >
          View Report &gt;
        </button>
      )}
    </div>
  );
};

// QuickAccess Component (Reused in both views)
const QuickAccess = ({ handleQuickAccess }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <QuickAccessCard
        title="User Call Report"
        icon="📞"
        onClick={() => handleQuickAccess("reports")}
      />
      <QuickAccessCard
        title="User Login Report"
        icon="👤"
        onClick={() => handleQuickAccess("reports")}
      />
      <QuickAccessCard
        title="Upload Leads"
        icon="⬆️"
        onClick={() => handleQuickAccess("contacts")}
      />
      <QuickAccessCard
        title="Create Campaign"
        icon="📝"
        onClick={() => handleQuickAccess("pipeline/feedback")}
      />
      <QuickAccessCard
        title="Manage Users"
        icon="👥"
        onClick={() => handleQuickAccess("settings")}
      />
    </div>
  );
};

// QuickAccessCard Component (Reused in both views)
const QuickAccessCard = ({ title, icon, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between text-lg font-semibold cursor-pointer hover:shadow-md transition-shadow focus:outline-none focus:ring-2 focus:ring-purple-500 rounded"
    >
      <span className="flex items-center gap-2">
        <span role="img" aria-label={title}>
          {icon}
        </span>{" "}
        {title}
      </span>
      <span>&gt;</span>
    </button>
  );
};

// Lead Analysis for Classic View (NEW Component)
const LeadAnalysisClassic = ({ leadAnalysis }) => {
  // Assuming leadAnalysis has items like { metric_name: "Open", value: 2258 }
  const openLeads =
    leadAnalysis.find((l) => l.metric_name === "Open")?.value || 0;
  const inProgress =
    leadAnalysis.find((l) => l.metric_name === "In-Progress")?.value || 0;
  const converted =
    leadAnalysis.find((l) => l.metric_name === "Converted")?.value || 0;
  const lost = leadAnalysis.find((l) => l.metric_name === "Lost")?.value || 0;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold mb-4">📈 Lead Analysis</h3>
      <div className="grid grid-cols-2 gap-4 text-center">
        <div className="p-2 border border-blue-200 bg-blue-50 rounded-md">
          <p className="text-2xl font-bold text-blue-700">{openLeads}</p>
          <p className="text-sm text-gray-600">Open</p>
        </div>
        <div className="p-2 border border-yellow-200 bg-yellow-50 rounded-md">
          <p className="text-2xl font-bold text-yellow-700">{inProgress}</p>
          <p className="text-sm text-gray-600">In-Progress</p>
        </div>
        <div className="p-2 border border-green-200 bg-green-50 rounded-md">
          <p className="text-2xl font-bold text-green-700">{converted}</p>
          <p className="text-sm text-gray-600">Converted</p>
        </div>
        <div className="p-2 border border-red-200 bg-red-50 rounded-md">
          <p className="text-2xl font-bold text-red-700">{lost}</p>
          <p className="text-sm text-gray-600">Lost</p>
        </div>
      </div>
    </div>
  );
};

// Calls Analysis for Classic View (NEW Component)
const CallsAnalysisClassic = ({ callAnalysis }) => {
  const attempted =
    callAnalysis.find((c) => c.type === "Attempted")?.count || 0;
  const connected =
    callAnalysis.find((c) => c.type === "Connected")?.count || 0;
  const connectedVsAttempted =
    attempted > 0 ? ((connected / attempted) * 100).toFixed(0) : 0;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold mb-4">📞 Calls Analysis</h3>
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span>Attempted:</span>{" "}
          <span className="font-medium">{attempted}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span>Connected:</span>{" "}
          <span className="font-medium">{connected}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span>Connected v/s Attempted:</span>{" "}
          <span className="font-medium">{connectedVsAttempted}%</span>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();

  const [campaigns, setCampaigns] = useState([]);
  const [leadSources, setLeadSources] = useState([]);
  const [leadAnalysis, setLeadAnalysis] = useState([]);
  const [callAnalysis, setCallAnalysis] = useState([]);
  const [agentActivity, setAgentActivity] = useState({});
  const [leadsByStage, setLeadsByStage] = useState([]);
  const [feedbackTypes, setFeedbackTypes] = useState([]);
  const [campaignsForDropdown, setCampaignsForDropdown] = useState([]);

  const [currentView, setCurrentView] = useState("New View"); // Initial view set to 'New View'
  const [selectedMonth, setSelectedMonth] = useState("This Month");
  const [leadsByStageFilters, setLeadsByStageFilters] = useState({});

  const fetchData = useCallback(async () => {
    setCampaigns(await getCampaigns());
    setLeadSources(await getLeadSources());
    setLeadAnalysis(await getLeadAnalysis());
    setCallAnalysis(await getCallAnalysis());
    setAgentActivity(await getAgentActivity());
    setLeadsByStage(await getLeadsByStage(leadsByStageFilters));
    setFeedbackTypes(await getFeedbackTypes());
    setCampaignsForDropdown(await getAllCampaignsForDropdown());
  }, [leadsByStageFilters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRemoveCampaign = async (id) => {
    try {
      await deleteCampaign(id);
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
      alert("Campaign unpinned successfully!");
    } catch (error) {
      alert("Failed to unpin campaign. See console for details.");
      console.error(error);
    }
  };

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
    alert(
      `Data will be filtered for: ${e.target.value}. (Re-fetch logic needed)`
    );
  };

  const handleNewViewClick = () => {
    setCurrentView("New View");
  };

  const handleClassicViewClick = () => {
    setCurrentView("Classic View");
  };

  const handleLeadsByStageFilterChange = (newFilters) => {
    setLeadsByStageFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleNavigate = (path) => {
    console.log(`Navigating to: /${path}`);
    navigate(`/${path}`);
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Dashboard Header (Same for both views) */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <span role="img" aria-label="dashboard">
            📊
          </span>{" "}
          Dashboard
        </h1>
        <div className="flex items-center gap-4">
          {/* Month Selection */}
          <select
            value={selectedMonth}
            onChange={handleMonthChange}
            className="flex items-center gap-2 bg-white px-3 py-1 rounded-md border border-gray-200 shadow-sm text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="This Month">This Month</option>
            <option value="Last Month">Last Month</option>
            <option value="Last 3 Months">Last 3 Months</option>
            <option value="This Year">This Year</option>
          </select>
          {/* View Toggle Buttons */}
          <button
            onClick={handleNewViewClick}
            className={`px-4 py-2 rounded-md text-sm transition-colors duration-200 ${
              currentView === "New View"
                ? "bg-purple-600 text-white shadow-md"
                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
            } focus:outline-none focus:ring-2 focus:ring-purple-500`}
          >
            New View
          </button>
          <button
            onClick={handleClassicViewClick}
            className={`px-4 py-2 rounded-md text-sm transition-colors duration-200 ${
              currentView === "Classic View"
                ? "bg-purple-600 text-white shadow-md"
                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
            } focus:outline-none focus:ring-2 focus:ring-purple-500`}
          >
            Classic View
          </button>
        </div>
      </div>

      {/* --- NEW VIEW CONTENT (based on image_6f2533.png) --- */}
      {currentView === "New View" && (
        <div className="grid grid-cols-12 gap-6">
          {/* Main Content Column (Left, larger) */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            {/* Row 1: Call Overview & Agent Activity (2-column layout) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CallOverview callAnalysis={callAnalysis} />
              <AgentActivity agentActivity={agentActivity} />
            </div>

            {/* Row 2: Tools to Improve Efficiency & Outcomes */}
            {/* <section>
              <h2 className="text-2xl font-semibold text-purple-600 mb-4">
                Tools to Improve Efficiency & Outcomes
              </h2>
              <ToolsToImproveEfficiency handleViewReport={handleNavigate} />
            </section> */}

            {/* Row 3: Quick Access */}
            <section>
              <h2 className="text-2xl font-semibold text-blue-600 mb-4">
                Quick Access
              </h2>
              <QuickAccess handleQuickAccess={handleNavigate} />
            </section>

            {/* Row 4: Pinned Campaigns (at the bottom of left column in New View) */}
            <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-pink-600">
                  📌 Pinned Campaigns
                </h2>
                <button
                  onClick={() => handleNavigate("reports/campaign-report")}
                  className="flex items-center gap-1 text-purple-600 font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-purple-500 rounded px-2 py-1"
                >
                  Campaigns Report <span className="text-xl">+</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {campaigns.map((c) => (
                  <CampaignCard
                    key={c.id}
                    campaign={c}
                    onRemove={handleRemoveCampaign}
                  />
                ))}
              </div>
              <div className="text-center mt-4">
                <button
                  onClick={() => handleNavigate("campaigns")}
                  className="text-purple-600 font-semibold text-sm hover:underline focus:outline-none focus:ring-2 focus:ring-purple-500 rounded px-2 py-1"
                >
                  View All Campaigns &gt;
                </button>
              </div>
            </section>
          </div>

          {/* Sidebar Column (Right, smaller) */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            {/* Leads by Stage (top right in New View) */}
            <section>
              <LeadsByStage
                leadsByStage={leadsByStage}
                onFilterChange={handleLeadsByStageFilterChange}
                feedbackTypes={feedbackTypes}
                campaignsForDropdown={campaignsForDropdown}
              />
            </section>

            {/* Lead Source Summary (not explicitly shown in new view screenshot, but keeping here if needed) */}
            {/* image_6f2533.png doesn't show Lead Source Summary in the sidebar, but your prev image_96a901.png did.
               If you want it in New View, uncomment this. */}
            {/* <section>
              <LeadSourceDonutChart data={leadSources} />
            </section> */}

            {/* User Call Report, User Login Report, Manage Users (bottom right in New View) */}
            <section>
              <div className="space-y-20">
                {/* <QuickAccessCard
                  title="User Call Report"
                  icon="📞"
                  onClick={() => handleNavigate("reports/user-report")}
                />
                <QuickAccessCard
                  title="User Login Report"
                  icon="👤"
                  onClick={() => handleNavigate("reports/login-report")}
                /> */}
                {/* <QuickAccessCard
                  title="Manage Users"
                  icon="👥"
                  onClick={() => handleNavigate("settings")}
                /> */}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* --- CLASSIC VIEW CONTENT (based on image_6f2536.png) --- */}
      {currentView === "Classic View" && (
        <div className="grid grid-cols-12 gap-6">
          {/* Top Row: Pinned Campaigns & Lead Source Summary */}
          <section className="col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pinned Campaigns (Top Left) */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-pink-600">
                  📌 Pinned Campaigns
                </h2>
                <button
                  onClick={() => handleNavigate("reports/campaign-report")}
                  className="flex items-center gap-1 text-purple-600 font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-purple-500 rounded px-2 py-1"
                >
                  Campaigns Report <span className="text-xl">+</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">
                {campaigns.slice(0, 2).map(
                  (
                    c // Classic View shows fewer campaigns
                  ) => (
                    <CampaignCard
                      key={c.id}
                      campaign={c}
                      onRemove={handleRemoveCampaign}
                    />
                  )
                )}
              </div>
              <div className="text-center mt-4">
                <button
                  onClick={() => handleNavigate("campaigns")}
                  className="text-purple-600 font-semibold text-sm hover:underline focus:outline-none focus:ring-2 focus:ring-purple-500 rounded px-2 py-1"
                >
                  View All Campaigns &gt;
                </button>
              </div>
            </div>

            {/* Lead Source Summary (Top Right) */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <LeadSourceDonutChart data={leadSources} />
            </div>
          </section>

          {/* Middle Row: Leads by Stage & Quick Access (Classic View style) */}
          <section className="col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Leads by Stage (Left Side) */}
            <LeadsByStage
              leadsByStage={leadsByStage}
              onFilterChange={handleLeadsByStageFilterChange}
              feedbackTypes={feedbackTypes}
              campaignsForDropdown={campaignsForDropdown}
            />

            {/* User Call Report, User Login Report, Manage Users (Right side in Classic View) */}
            <div className="space-y-4 pt-8">
              {" "}
              {/* Adjusted padding-top to align with Leads by Stage if needed */}
              <QuickAccessCard
                title="User Call Report"
                icon="📞"
                onClick={() => handleNavigate("reports")}
              />
              <QuickAccessCard
                title="User Login Report"
                icon="👤"
                onClick={() => handleNavigate("reports")}
              />
              <QuickAccessCard
                title="Manage Users"
                icon="👥"
                onClick={() => handleNavigate("settings")}
              />
            </div>
          </section>

          {/* Bottom Row: Lead Analysis & Calls Analysis (Classic View style) */}
          <section className="col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Lead Analysis */}
            <LeadAnalysisClassic leadAnalysis={leadAnalysis} />

            {/* Calls Analysis */}
            <CallsAnalysisClassic callAnalysis={callAnalysis} />
          </section>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
