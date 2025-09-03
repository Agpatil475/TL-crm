import React from "react";
import { EllipsisVerticalIcon } from "@heroicons/react/24/solid"; // Updated import for Heroicons v2

const CampaignListItem = ({
  campaign,
  onTogglePause,
  onSelect,
  isSelected,
}) => {
  return (
    <div className="flex items-center justify-between py-2 px-3 border-b border-gray-200 last:border-b-0 hover:bg-gray-50">
      <div className="flex items-center flex-grow">
        <input
          type="checkbox"
          className="form-checkbox h-4 w-4 text-purple-600 transition duration-150 ease-in-out"
          checked={isSelected}
          onChange={() => onSelect && onSelect(campaign.id)}
        />
        <span className="ml-3 text-sm font-medium text-gray-900 truncate flex-grow">
          {campaign.name}
        </span>
      </div>
      <div className="flex-shrink-0 ml-2">
        {/* Placeholder for context menu - you can expand this with a dropdown */}
        <button className="p-1 rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500">
          <EllipsisVerticalIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default CampaignListItem;
