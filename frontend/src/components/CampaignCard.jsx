// frontend/src/components/CampaignCard.jsx
import React from "react";

const CampaignCard = ({ campaign, onRemove }) => {
  // onRemove prop added
  return (
    <div className="bg-gray-100 p-4 rounded-lg shadow-sm border border-gray-200 flex items-center justify-between">
      <div className="flex items-center">
        <div className="w-10 h-10 bg-purple-200 text-purple-800 rounded-full flex items-center justify-center font-bold text-xl mr-3">
          {campaign.name ? campaign.name.charAt(0).toUpperCase() : "N/A"}
        </div>
        <span className="font-semibold text-lg">
          {campaign.name || "Unnamed Campaign"}
        </span>
      </div>
      <button
        onClick={() => onRemove(campaign.id)} // Call onRemove with campaign ID
        className="text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300 rounded-full p-1"
        aria-label={`Remove campaign ${campaign.name}`}
      >
        &times; {/* Close/remove button */}
      </button>
    </div>
  );
};

export default CampaignCard;
