import React, { useState, useEffect } from "react";
import UserReport from "../components/reports/UserReport";
import CampaignReport from "../components/reports/CampaignReport";
import LoginReport from "../components/reports/LoginReport";
import MessageActivityReport from "../components/reports/MessageActivityReport";
import FollowUpReport from "../components/reports/FollowUpReport";
import LeadDispositionReport from "../components/reports/LeadDispositionReport";
import UserActivityReport from "../components/reports/UserActivityReport";
import axios from "../utils/axiosConfig";

const Reports = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [selectedReport, setSelectedReport] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [favourites, setFavourites] = useState(
    () => JSON.parse(localStorage.getItem("favouriteReports")) || []
  );
  const [recentlyViewed, setRecentlyViewed] = useState(
    () => JSON.parse(localStorage.getItem("recentReports")) || []
  );
  const [downloadLogs, setDownloadLogs] = useState([]);
  const [viewMode, setViewMode] = useState("classic");

  const reports = [
    {
      key: "user",
      label: "User Report",
      type: "USER",
      component: <UserReport />,
    },
    {
      key: "campaign",
      label: "Campaign Report",
      type: "CAMPAIGN",
      component: <CampaignReport />,
    },
    {
      key: "login",
      label: "Login Report",
      type: "USER",
      component: <LoginReport />,
    },
    {
      key: "message",
      label: "Message Activity Report",
      type: "USER",
      component: <MessageActivityReport />,
    },
    {
      key: "followup",
      label: "Follow-Up Report",
      type: "USER",
      component: <FollowUpReport />,
    },
    {
      key: "lead",
      label: "Lead Disposition Report",
      type: "LEAD",
      component: <LeadDispositionReport />,
    },
    {
      key: "activity",
      label: "User Activity Report",
      type: "USER",
      component: <UserActivityReport />,
    },
  ];

  useEffect(() => {
    if (activeTab === "Download Logs") fetchLogs();
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem("favouriteReports", JSON.stringify(favourites));
    localStorage.setItem("recentReports", JSON.stringify(recentlyViewed));
  }, [favourites, recentlyViewed]);

  const toggleFavourite = (key) => {
    setFavourites((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleViewReport = (report) => {
    setSelectedReport(report);
    const timestamp = new Date().toLocaleString();
    const updated = [
      { key: report.key, time: timestamp },
      ...recentlyViewed.filter((r) => r.key !== report.key),
    ].slice(0, 5);
    setRecentlyViewed(updated);
  };

  const handleLogDownload = async (reportKey) => {
    try {
      await axios.get(`/api/reports/download/${reportKey}`, {
        responseType: "blob",
      });
      fetchLogs();
    } catch (err) {
      console.error("Download error", err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await axios.get("/api/reports/download-logs");
      setDownloadLogs(res.data);
    } catch (err) {
      console.error("Error fetching download logs", err);
    }
  };

  const filteredReports = reports.filter((report) => {
    const matchSearch = report.label
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchTab =
      activeTab === "All" ||
      (activeTab === "Favourites" && favourites.includes(report.key)) ||
      (activeTab === "Recently Viewed" &&
        recentlyViewed.map((r) => r.key).includes(report.key));
    return matchSearch && matchTab;
  });

  const getViewModeStyles = () =>
    viewMode === "classic"
      ? "p-4"
      : "p-6 bg-gray-50 hover:bg-white transition shadow-md";

  return (
    <div className="p-6">
      <div className="flex flex-wrap items-center justify-between mb-4">
        <h1 className="text-3xl font-semibold mb-2">Reports</h1>
        <div className="flex items-center gap-4">
          <input
            type="text"
            placeholder="Search reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-1"
          />
          <button
            onClick={() =>
              setViewMode(viewMode === "classic" ? "detailed" : "classic")
            }
            className="text-sm text-blue-600 border border-blue-600 px-3 py-1 rounded hover:bg-blue-50"
          >
            {viewMode === "classic" ? "New View" : "Classic View"}
          </button>
        </div>
      </div>

      <div className="flex gap-4 mb-6 border-b">
        {["All", "Favourites", "Recently Viewed", "Download Logs"].map(
          (tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-2 border-b-2 ${
                activeTab === tab
                  ? "border-blue-500 text-blue-600 font-medium"
                  : "border-transparent text-gray-500"
              }`}
            >
              {tab}
            </button>
          )
        )}
      </div>

      {activeTab === "Download Logs" && (
        <div className="overflow-x-auto border rounded-lg bg-white">
          <table className="min-w-full table-auto text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="px-4 py-2 text-left">Report</th>
                <th className="px-4 py-2 text-left">Downloaded At</th>
                <th className="px-4 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {downloadLogs.map((log, i) => (
                <tr key={i} className="border-t">
                  <td className="px-4 py-2 capitalize">
                    {log.report_name || log.report}
                  </td>
                  <td className="px-4 py-2">
                    {new Date(
                      log.downloaded_at || log.timestamp
                    ).toLocaleString()}
                  </td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() =>
                        handleLogDownload(log.report_name || log.report)
                      }
                      className="text-blue-600 hover:underline"
                    >
                      Download Now
                    </button>
                  </td>
                </tr>
              ))}
              {downloadLogs.length === 0 && (
                <tr>
                  <td colSpan="3" className="text-center py-4 text-gray-500">
                    No downloads yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {!selectedReport && activeTab !== "Download Logs" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredReports.map((report) => {
            const recentTime = recentlyViewed.find(
              (r) => r.key === report.key
            )?.time;
            return (
              <div
                key={report.key}
                className={`relative cursor-pointer bg-white rounded-lg border ${getViewModeStyles()}`}
              >
                <div onClick={() => handleViewReport(report)}>
                  <h2 className="text-lg font-semibold mb-1">{report.label}</h2>
                  {viewMode === "detailed" && (
                    <p className="text-gray-500 text-sm">
                      View and export this report
                    </p>
                  )}
                  <span className="text-xs inline-block mt-2 px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    {report.type}
                  </span>
                  {recentTime && (
                    <div className="text-xs text-gray-400 mt-1">
                      Viewed: {recentTime}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => toggleFavourite(report.key)}
                  title="Toggle Favourite"
                  className="absolute top-2 right-3 text-xl"
                >
                  {favourites.includes(report.key) ? "⭐" : "☆"}
                </button>
              </div>
            );
          })}
        </div>
      ) : selectedReport ? (
        <div>
          <button
            onClick={() => {
              setSelectedReport(null);
              handleLogDownload(selectedReport.key);
            }}
            className="mb-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded"
          >
            ← Back to All Reports
          </button>
          {selectedReport.component}
        </div>
      ) : null}
    </div>
  );
};

export default Reports;
