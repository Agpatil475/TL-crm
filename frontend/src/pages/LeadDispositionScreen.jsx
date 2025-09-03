// src/pages/LeadDispositionScreen.jsx

import React, { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  Send,
  MessageCircle,
  Mail,
  ArrowRightCircle,
} from "lucide-react";
import { Button } from "../components/ui/button";
import EmployeeLayout from "../components/layout/EmployeeLayout";
import axios from "../utils/axiosConfig";

const LeadDispositionScreen = () => {
  const [status, setStatus] = useState(null); // 'connected' | 'not-connected'
  const [remarks, setRemarks] = useState("");
  const [selectedReason, setSelectedReason] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [whatsappMessage, setWhatsappMessage] = useState(
    "Hi, thank you for speaking with us."
  );
  const [stage, setStage] = useState("Interested");

  const currentUser = JSON.parse(localStorage.getItem("user"));
  const activeLead = JSON.parse(localStorage.getItem("activeLead"));

  const connectedStages = ["Interested", "Converted", "Follow-up"];
  const notConnectedReasons = [
    "Did not pick",
    "Busy",
    "Disconnected",
    "Switched Off",
    "Out of Network",
    "Invalid Number",
    "Not in Use",
    "Incoming Blocked",
    "Other",
  ];

  useEffect(() => {
    if (!activeLead || !currentUser) {
      alert("No active lead found.");
      window.location.href = "/employeedashboard";
    }
  }, []);

  const handleSubmit = async () => {
    try {
      const payload = {
        lead_id: activeLead.leadId,
        user_id: currentUser.id,
        status: status === "connected" ? "Connected" : "Not Connected",
        remarks,
        reason: status === "not-connected" ? selectedReason : null,
        follow_up_date: followUp,
        message_sent: status === "connected" ? true : false,
      };

      const res = await axios.get("/api/leads/dispositions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to submit disposition");

      alert("Disposition submitted successfully!");
      localStorage.removeItem("activeLead");
      window.location.href = "/employeedashboard";
    } catch (err) {
      console.error("Disposition error:", err);
      alert("Failed to save disposition.");
    }
  };

  return (
    <EmployeeLayout>
      <div className="max-w-3xl mx-auto bg-white p-8 mt-10 rounded-xl shadow-md">
        <h2 className="text-xl font-bold mb-6 text-purple-700">Dispose Lead</h2>

        {/* Status Buttons */}
        <div className="flex gap-4 mb-6">
          <Button
            onClick={() => setStatus("connected")}
            className={`flex items-center gap-2 ${
              status === "connected"
                ? "bg-green-600 text-white hover:bg-green-700"
                : "border border-green-600 text-green-600 hover:bg-green-100"
            }`}
          >
            <CheckCircle size={18} /> Yes, Connected
          </Button>
          <Button
            onClick={() => setStatus("not-connected")}
            className={`flex items-center gap-2 ${
              status === "not-connected"
                ? "bg-red-600 text-white hover:bg-red-700"
                : "border border-red-600 text-red-600 hover:bg-red-100"
            }`}
          >
            <XCircle size={18} /> Not Connected
          </Button>
        </div>

        {/* Connected UI only */}
        {status === "connected" && (
          <>
            <div className="mb-4">
              <label className="block font-medium mb-1">Stage/Tag</label>
              <select
                className="w-full border px-4 py-2 rounded"
                value={stage}
                onChange={(e) => setStage(e.target.value)}
              >
                {connectedStages.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="block font-medium mb-1">Send Message</label>
              <textarea
                className="w-full border px-4 py-2 rounded"
                rows={2}
                value={whatsappMessage}
                onChange={(e) => setWhatsappMessage(e.target.value)}
              />
              <div className="flex gap-3 mt-2">
                <Button variant="ghost" className="bg-green-500 text-white">
                  <MessageCircle size={16} className="mr-2" /> WhatsApp
                </Button>
                <Button variant="ghost" className="bg-blue-500 text-white">
                  <Mail size={16} className="mr-2" /> Email
                </Button>
              </div>
            </div>
          </>
        )}

        {/* Not Connected UI only */}
        {status === "not-connected" && (
          <>
            <div className="mb-4">
              <label className="block font-medium mb-1">Reason</label>
              <select
                className="w-full border px-4 py-2 rounded"
                value={selectedReason}
                onChange={(e) => setSelectedReason(e.target.value)}
              >
                <option value="">Select a reason</option>
                {notConnectedReasons.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {/* Follow-up Date */}
        <div className="mb-4">
          <label className="block font-medium mb-1">
            Follow-Up Date (optional)
          </label>
          <input
            type="date"
            className="w-full border px-4 py-2 rounded"
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
          />
        </div>

        {/* Remarks */}
        <div className="mb-4">
          <label className="block font-medium mb-1">Remarks</label>
          <textarea
            className="w-full border px-4 py-2 rounded"
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </div>

        <Button
          className="bg-purple-600 hover:bg-purple-700 mt-4"
          onClick={handleSubmit}
        >
          <ArrowRightCircle size={18} className="mr-2" /> Submit Disposition
        </Button>
      </div>
    </EmployeeLayout>
  );
};

export default LeadDispositionScreen;
