import React from "react";
import { ResponsivePie } from "@nivo/pie";

const TagPieChart = ({ tags }) => {
  // Renamed prop from 'data' to 'tags' for clarity
  if (!tags?.length)
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        No tags to show
      </div>
    );

  // Nivo Pie Chart expects data in format [{ id: 'tag', value: count, label: 'Tag Name' }]
  // Assuming 'tags' array contains objects like { tag: 'Lead Tag', count: X }
  const formattedData = tags.map((item) => ({
    id: item.tag,
    value: parseInt(item.count, 10), // Ensure value is a number
    label: item.tag,
  }));

  if (formattedData.every((d) => d.value === 0)) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        No tag data available for the selected pipeline.
      </div>
    );
  }

  return (
    <div style={{ height: 300 }}>
      <ResponsivePie
        data={formattedData}
        margin={{ top: 40, right: 80, bottom: 80, left: 80 }}
        innerRadius={0.6}
        padAngle={0.7}
        cornerRadius={3}
        activeOuterRadiusOffset={8}
        colors={{ scheme: "pastel1" }}
        borderWidth={1}
        arcLabelsSkipAngle={10}
        arcLinkLabelsSkipAngle={10}
        tooltip={({ datum }) => (
          <div className="bg-white p-2 rounded shadow text-xs">
            <strong>{datum.id}:</strong> {datum.value}
          </div>
        )}
      />
    </div>
  );
};

export default TagPieChart;
