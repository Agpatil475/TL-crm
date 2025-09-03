import React, { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";

const FollowUpReport = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/reports/followup-report")
      .then((res) => setData(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Follow-Up Report</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="px-4 py-2 text-left">User</th>
              <th className="px-4 py-2 text-left">Lead ID</th>
              <th className="px-4 py-2 text-left">Due Date</th>
              <th className="px-4 py-2 text-left">Completed</th>
              <th className="px-4 py-2 text-left">Completed At</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-2">{row.user_id}</td>
                <td className="px-4 py-2">{row.lead_id}</td>
                <td className="px-4 py-2">{row.due_date}</td>
                <td className="px-4 py-2">{row.completed ? "Yes" : "No"}</td>
                <td className="px-4 py-2">{row.completed_at || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FollowUpReport;
