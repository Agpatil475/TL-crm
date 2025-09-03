import React, { useState, useEffect } from "react";
import axios from "../../utils/axiosConfig";

const UserReport = () => {
  const [reportData, setReportData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("user_name");

  useEffect(() => {
    fetchData();
  }, [sortField]);

  const fetchData = async () => {
    try {
      const res = await axios.get(`/api/reports/user-report`);
      setReportData(res.data);
    } catch (error) {
      console.error("Error fetching user report:", error);
    }
  };

  const filteredData = reportData.filter((item) =>
    item.user_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getFormattedDate = (dateStr) => {
    const d = new Date(dateStr);
    return isNaN(d)
      ? "-"
      : d.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">User Report</h2>
        <select
          className="border rounded px-3 py-1"
          value={sortField}
          onChange={(e) => setSortField(e.target.value)}
        >
          <option value="user_name">User Name</option>
          <option value="number">Number</option>
          <option value="created_at">Date</option>
        </select>
      </div>

      <input
        type="text"
        placeholder="Search users..."
        className="mb-4 p-2 border rounded w-72"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <div className="overflow-x-auto rounded shadow bg-white">
        <table className="w-full text-sm border">
          <thead className="bg-gray-100 text-left">
            <tr className="text-sm">
              <th className="border px-3 py-2">No.</th>
              <th className="border px-3 py-2">User Name</th>
              <th className="border px-3 py-2">Number</th>
              <th className="border px-3 py-2">Date</th>
              <th className="border px-3 py-2">Total Calls Attempted</th>
              <th className="border px-3 py-2">Total Calls Connected</th>
              <th className="border px-3 py-2">Total Calls Not Connected</th>
              <th className="border px-3 py-2">Total Inprogress Leads</th>
              <th className="border px-3 py-2">Total Conversions</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((user, index) => (
                <tr key={user.id || index} className="hover:bg-gray-50">
                  <td className="border px-3 py-2">{index + 1}</td>
                  <td className="border px-3 py-2">{user.user_name || "-"}</td>
                  <td className="border px-3 py-2">{user.number || "-"}</td>
                  <td className="border px-3 py-2">
                    {getFormattedDate(user.date)}
                  </td>
                  <td className="border px-3 py-2">
                    {user.total_calls_attempted || 0}
                  </td>
                  <td className="border px-3 py-2">
                    {user.total_calls_connected || 0}
                  </td>
                  <td className="border px-3 py-2">
                    {user.total_calls_not_connected || 0}
                  </td>
                  <td className="border px-3 py-2">
                    {user.total_inprogress_leads || 0}
                  </td>
                  <td className="border px-3 py-2">
                    {user.total_conversions || 0}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-3 text-center border" colSpan="9">
                  No data found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserReport;
