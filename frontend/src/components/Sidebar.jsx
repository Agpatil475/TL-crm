// src/components/Sidebar.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  ChevronDown,
  ChevronUp,
  GaugeCircle,
  Contact,
  GitBranch,
  LineChart,
  PlugZap,
  SlidersHorizontal,
} from "lucide-react";
import axios from "../utils/axiosConfig";

const Sidebar = () => {
  const [pipelines, setPipelines] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    axios
      .get("/api/pipelines")
      .then((res) => setPipelines(res.data))
      .catch((err) => console.error("Failed to load pipelines", err));
  }, []);

  const handlePipelineClick = (pipelineName) => {
    setShowDropdown(false);
    navigate(`/pipeline/${pipelineName.toLowerCase()}`);
  };

  return (
    <aside className="w-64 bg-[#0f172a] text-white h-screen fixed left-0 top-0 z-50 shadow-xl">
      <div className="px-6 py-4 text-2xl font-bold">Admin Portal</div>
      <nav className="flex flex-col gap-2 px-4">
        <Link
          to="/"
          className="flex items-center gap-3 py-2 text-sm hover:text-purple-300"
        >
          <GaugeCircle size={20} /> Dashboard
        </Link>

        <Link
          to="/contacts"
          className="flex items-center gap-3 py-2 text-sm hover:text-purple-300"
        >
          <Contact size={20} /> Contacts
        </Link>

        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 w-full py-2 text-sm hover:text-purple-300"
          >
            <span className="flex items-center gap-3">
              <GitBranch size={20} /> Pipeline
            </span>
            {showDropdown ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showDropdown && (
            <div className="absolute left-[110%] top-0 bg-white text-black mt-1 rounded-md shadow-xl w-48 max-h-60 overflow-y-auto z-50 transition-all duration-200">
              {pipelines.slice(0, 4).map((pipeline, idx) => (
                <div
                  key={idx}
                  onClick={() => handlePipelineClick(pipeline.name)}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 cursor-pointer"
                >
                  <div
                    className={`w-1 h-6 rounded-sm ${
                      [
                        "border-l-pink-500",
                        "border-l-teal-500",
                        "border-l-orange-500",
                      ][idx % 3]
                    } bg-current`}
                  />
                  {pipeline.name}
                </div>
              ))}
              {pipelines.length > 4 && (
                <div
                  onClick={() => navigate("/pipeline/all")}
                  className="text-center text-sm px-4 py-2 hover:bg-gray-100 cursor-pointer border-t"
                >
                  View all
                </div>
              )}
            </div>
          )}
        </div>

        <Link
          to="/reports"
          className="flex items-center gap-3 py-2 text-sm hover:text-purple-300"
        >
          <LineChart size={20} /> Reports
        </Link>

        <Link
          to="/integrations"
          className="flex items-center gap-3 py-2 text-sm hover:text-purple-300"
        >
          <PlugZap size={20} /> Integrations
        </Link>

        <Link
          to="/settings"
          className="flex items-center gap-3 py-2 text-sm hover:text-purple-300"
        >
          <SlidersHorizontal size={20} /> Settings
        </Link>
      </nav>
    </aside>
  );
};

export default Sidebar;
