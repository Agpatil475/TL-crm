import React, { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";

const UserActivityReport = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/reports/user-activity-report")
      .then((res) => setData(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-semibold mb-4">User Activity Report</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="px-4 py-2 text-left">User</th>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Login</th>
              <th className="px-4 py-2 text-left">Logout</th>
              <th className="px-4 py-2 text-left">Active Minutes</th>
              <th className="px-4 py-2 text-left">Breaks</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-2">{row.user_id}</td>
                <td className="px-4 py-2">{row.date}</td>
                <td className="px-4 py-2">{row.login_time}</td>
                <td className="px-4 py-2">{row.logout_time}</td>
                <td className="px-4 py-2">{row.active_minutes}</td>
                <td className="px-4 py-2">{row.breaks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserActivityReport;
