import React from "react";
import { ResponsiveFunnel } from "@nivo/funnel";

const FunnelChart = ({ stats }) => {
  // Nivo Funnel Chart expects data in format [{ id: 'stage', value: count, label: 'Stage Name' }]
  // Assuming stats will have total, inProgress, closed
  const data = [
    {
      id: "Total Leads",
      value: stats?.total || 0,
      label: "Total Leads",
    },
    {
      id: "In-Progress",
      value: stats?.inProgress || 0,
      label: "In-Progress",
    },
    {
      id: "Closed",
      value: stats?.closed || 0,
      label: "Closed",
    },
    // You might need more stages if your backend provides them.
    // For now, mapping the three provided stats.
  ];

  if (!stats)
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        Loading funnel data...
      </div>
    );

  if (data.every((d) => d.value === 0)) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        No funnel data available for the selected pipeline.
      </div>
    );
  }

  return (
    <div style={{ height: 300 }}>
      <ResponsiveFunnel
        data={data}
        margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        valueFormat=">-.0f"
        colors={{ scheme: "nivo" }}
        borderWidth={20}
        labelColor={{ from: "color", modifiers: [["darker", 3]] }}
        enableBeforeSeparators={true}
        enableAfterSeparators={true}
        currentPartSizeExtension={10}
        currentBorderWidth={40}
        motionConfig="stiff"
        // Adjust these to match your design preferences
        labelPosition="inside"
        labelOffset={10}
        fillOpacity={0.9}
        // tooltips
        tooltip={({ part }) => (
          <div className="bg-white p-2 rounded shadow text-xs">
            <strong>{part.data.label}:</strong> {part.data.value}
          </div>
        )}
      />
    </div>
  );
};

export default FunnelChart;
