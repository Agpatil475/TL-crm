// src/components/layout/EmployeeLayout.jsx

import React from "react";
import {
  Home,
  ClipboardList,
  FileText,
  BarChart3,
  MessageCircle,
  LogOut,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import avatar from "../../assets/avatar.svg"; // Use your actual path

const EmployeeLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const username = user?.name || "Employee";

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const NavItem = ({ icon, label, path }) => (
    <div
      onClick={() => navigate(path)}
      className={`flex items-center gap-3 px-4 py-2 rounded cursor-pointer transition hover:bg-purple-800 ${
        location.pathname === path ? "bg-purple-800" : ""
      }`}
    >
      {icon}
      <span>{label}</span>
    </div>
  );

  return (
    <div className="flex min-h-screen font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-purple-700 to-purple-900 text-white flex flex-col justify-between">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-8 tracking-wide">NeoCRM</h2>
          <nav className="flex flex-col gap-3">
            <NavItem
              icon={<Home size={18} />}
              label="Dashboard"
              path="/employee/dashboard"
            />
            <NavItem
              icon={<ClipboardList size={18} />}
              label="My Leads"
              path="/employee/leads"
            />
            <NavItem
              icon={<FileText size={18} />}
              label="My Tasks"
              path="/employee/tasks"
            />
            <NavItem
              icon={<BarChart3 size={18} />}
              label="Reports"
              path="/employee/dispositions"
            />
          </nav>
        </div>
        <div className="p-4 border-t border-purple-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={avatar} className="w-8 h-8 rounded-full" alt="avatar" />
              <div className="text-sm">
                <div className="font-semibold">{username}</div>
                <div className="text-xs text-purple-200">Employee</div>
              </div>
            </div>
            <LogOut
              size={18}
              className="cursor-pointer hover:text-red-400"
              onClick={logout}
            />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 bg-gray-100 overflow-auto">{children}</main>
    </div>
  );
};

export default EmployeeLayout;
