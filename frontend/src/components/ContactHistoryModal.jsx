// frontend/src/components/CampaignCard.jsx
import React from "react";

const CampaignCard = ({ campaign }) => {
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
      <button className="text-gray-500 hover:text-gray-700">
        &times; {/* Close/remove button */}
      </button>
    </div>
  );
};

export default CampaignCard;
