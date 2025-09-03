// src/pages/EmployeeDashboard.jsx

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PhoneCall,
  Search,
  Bell,
  MessageCircle,
  PlusCircle,
  ChevronRight,
} from "lucide-react";
import { Button } from "../components/ui/button";
import EmployeeLayout from "../components/layout/EmployeeLayout";
import avatar from "../assets/avatar.svg";
import dashboardArt from "../assets/dashboard.jpg";

const EmployeeDashboard = () => {
  const [username, setUsername] = useState("User");
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUsername(parsed.name || "User");
      } catch {
        setUsername("User");
      }
    }
  }, []);

  return (
    <EmployeeLayout>
      {/* Top Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-purple-800 mb-1">
            Welcome, {username}
          </h1>
          <p className="text-sm text-gray-600">Here’s what’s happening today</p>
        </div>
        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-2 border rounded px-3 py-2 bg-white">
            <Search size={16} />
            <input
              placeholder="Search by contact number"
              className="outline-none w-48 text-sm"
            />
          </div>
          <Bell className="text-gray-600 cursor-pointer" />
          <img src={avatar} alt="avatar" className="w-10 h-10 rounded-full" />
        </div>
      </div>

      {/* Welcome Banner */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold mb-3">Welcome to your dashboard</h2>
          <Button
            className="bg-purple-600 hover:bg-purple-700"
            onClick={() => navigate("/lead/calling")}
          >
            <PhoneCall size={18} className="mr-2" /> Start
          </Button>
        </div>
        <img
          src={dashboardArt}
          alt="illustration"
          className="w-52 hidden md:block"
        />
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
        <DashboardCard
          title="My Campaigns"
          color="from-violet-500 to-violet-700"
        />
        <DashboardCard title="My Leads" color="from-pink-500 to-pink-700" />
        <DashboardCard title="My Tasks" color="from-indigo-500 to-indigo-700" />
        <DashboardCard title="My Reports" color="from-rose-500 to-rose-700" />
        <DashboardCard title="Call Logs" color="from-blue-500 to-blue-700" />
        <DashboardCard
          title="Walk-In Lead"
          color="from-teal-500 to-teal-700"
          icon={<PlusCircle />}
        />
      </div>

      {/* Filter + Calling */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <select className="border px-4 py-2 rounded-md shadow-sm">
            <option value="">Filter Leads</option>
            <option value="new">New</option>
            <option value="follow-up">Follow-Up</option>
            <option value="not-connected">Not Connected</option>
          </select>
          <Button className="bg-purple-600 hover:bg-purple-700 transition">
            Start Calling
          </Button>
        </div>
        <Button
          variant="ghost"
          className="bg-green-500 text-white hover:bg-green-600"
        >
          <MessageCircle size={18} className="mr-2" />
          Message Us (WhatsApp)
        </Button>
      </div>
    </EmployeeLayout>
  );
};

const DashboardCard = ({ title, color, icon }) => (
  <div
    className={`bg-gradient-to-br ${color} text-white rounded-xl p-5 shadow-xl hover:scale-105 transition-transform cursor-pointer`}
  >
    <div className="flex justify-between items-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      {icon ?? <ChevronRight size={20} />}
    </div>
    <p className="text-xs mt-2">View</p>
  </div>
);

export default EmployeeDashboard;
