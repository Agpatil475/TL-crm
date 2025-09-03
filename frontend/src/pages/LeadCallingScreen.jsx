// src/pages/LeadCallingScreen.jsx

import React, { useEffect, useState } from "react";
import {
  PhoneCall,
  User,
  CalendarDays,
  Briefcase,
  ArrowRight,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { useNavigate } from "react-router-dom";
import EmployeeLayout from "../components/layout/EmployeeLayout";

const LeadCallingScreen = () => {
  const [lead, setLead] = useState(null);
  const [callStarted, setCallStarted] = useState(false);
  const navigate = useNavigate();

  const employeeId = JSON.parse(localStorage.getItem("user"))?.id;

  useEffect(() => {
    const fetchAndAssignLead = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/leads");
        const data = await res.json();

        const openLead = data.leads.find(
          (l) => l.status === "Open" && !l.assigned_to
        );
        if (!openLead) return alert("No open unassigned leads available.");

        // Assign lead to this employee
        await fetch(`http://localhost:5000/api/leads/assign/${openLead.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ assigned_to: employeeId }),
        });

        const assignedLead = {
          name: openLead.name,
          phone: openLead.primary_number,
          campaign: openLead.campaign || "General",
          followUp: openLead.created_at?.split("T")[0],
          status: openLead.status,
          leadId: openLead.id,
        };

        setLead(assignedLead);
        localStorage.setItem("activeLead", JSON.stringify(assignedLead));
      } catch (err) {
        console.error("Error fetching/assigning lead:", err);
      }
    };

    fetchAndAssignLead();
  }, [employeeId]);

  const handleStartCall = () => {
    setCallStarted(true);
    setTimeout(() => {
      alert("Call triggered to " + lead.phone);
    }, 500);
  };

  const handleProceedToDisposition = () => {
    navigate("/lead/dispose");
  };

  if (!lead) return <div className="p-8 text-center">Loading lead...</div>;

  return (
    <EmployeeLayout>
      <div className="min-h-screen bg-gray-50 p-8 font-sans">
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-purple-700 mb-4">
            Lead Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-gray-700">
            <LeadInfo
              label="Name"
              value={lead.name}
              icon={<User size={16} />}
            />
            <LeadInfo
              label="Phone"
              value={lead.phone}
              icon={<PhoneCall size={16} />}
            />
            <LeadInfo
              label="Campaign"
              value={lead.campaign}
              icon={<Briefcase size={16} />}
            />
            <LeadInfo
              label="Follow-Up"
              value={lead.followUp}
              icon={<CalendarDays size={16} />}
            />
            <LeadInfo label="Status" value={lead.status} />
            <LeadInfo label="Lead ID" value={lead.leadId} />
          </div>

          <div className="mt-8 flex gap-4 justify-end">
            {!callStarted ? (
              <Button
                className="bg-purple-600 hover:bg-purple-700"
                onClick={handleStartCall}
              >
                <PhoneCall className="mr-2" size={18} /> Start Call
              </Button>
            ) : (
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={handleProceedToDisposition}
              >
                Proceed to Disposition <ArrowRight className="ml-2" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </EmployeeLayout>
  );
};

const LeadInfo = ({ label, value, icon }) => (
  <div className="flex items-start gap-3">
    {icon && <div className="mt-1 text-purple-500">{icon}</div>}
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-md font-medium">{value}</p>
    </div>
  </div>
);

export default LeadCallingScreen;
