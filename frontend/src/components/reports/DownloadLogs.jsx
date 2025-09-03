// components/reports/DownloadLogs.jsx
import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";

export default function DownloadLogs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get("/api/reports/download-logs");
      setLogs(res.data);
    } catch (err) {
      console.error("Error fetching logs", err);
    }
  };

  const handleDownload = async (reportType) => {
    try {
      const response = await axios.get(`/api/reports/download/${reportType}`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${reportType}-report.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      fetchLogs(); // Refresh log table
    } catch (err) {
      console.error("Download error", err);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">Download Logs</h2>
      <table className="min-w-full border rounded">
        <thead>
          <tr className="bg-gray-100">
            <th className="px-4 py-2 text-left">Report</th>
            <th className="px-4 py-2 text-left">Downloaded At</th>
            <th className="px-4 py-2 text-left">Action</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, index) => (
            <tr key={index} className="border-t">
              <td className="px-4 py-2">{log.report_name}</td>
              <td className="px-4 py-2">
                {new Date(log.downloaded_at).toLocaleString()}
              </td>
              <td className="px-4 py-2">
                <button
                  className="text-blue-600 hover:underline"
                  onClick={() => handleDownload(log.report_name)}
                >
                  Download Now
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
