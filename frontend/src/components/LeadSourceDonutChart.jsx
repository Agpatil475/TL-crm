// frontend/src/components/LeadSourceDonutChart.jsx
import React from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const LeadSourceDonutChart = ({ data }) => {
  if (!data || data.length === 0) return <p>No lead source data available.</p>;

  const totalLeads = data.reduce((sum, item) => sum + item.total_leads, 0);

  const chartData = {
    labels: data.map((l) => l.source_name),
    datasets: [
      {
        data: data.map((l) => l.total_leads),
        // Define a palette of colors. Extend this if you have many lead sources.
        backgroundColor: [
          "#8B5CF6",
          "#A020F0",
          "#C084FC",
          "#A78BFA",
          "#DDD6FE",
          "#A3A3A3",
          "#525252",
        ], // Added more colors for more sources
        borderColor: "#ffffff", // White border between slices
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "70%", // Makes it a donut chart
    plugins: {
      legend: {
        display: false, // We'll create a custom legend manually
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            let label = context.label || "";
            if (label) {
              label += ": ";
            }
            if (context.parsed !== null) {
              label += context.parsed + " leads";
            }
            return label;
          },
        },
      },
    },
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-col h-auto">
      {" "}
      {/* Removed fixed height for flexibility */}
      {/* <h2 className="text-xl font-semibold text-orange-600 mb-4 flex items-center gap-2">
        🎯 Lead Source Summary
        <span className="text-gray-500 text-sm" title="Lead Source Information">
          ⓘ
        </span>
      </h2> */}
      <div className="flex flex-col items-center justify-center relative mb-4">
        <div className="relative w-40 h-40">
          {" "}
          {/* Adjust size as needed */}
          <Doughnut data={chartData} options={chartOptions} />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-xl font-bold text-purple-700">
            {totalLeads}
            <p className="text-sm text-gray-500 mt-0.5">Total</p>
          </div>
        </div>
      </div>
      {/* Custom Legend for Lead Sources */}
      <div className="text-sm w-full space-y-1">
        {data.map((l, index) => (
          <div key={l.id} className="flex justify-between items-center py-0.5">
            <span className="flex items-center">
              <span
                className="w-2.5 h-2.5 rounded-full mr-2"
                style={{
                  backgroundColor:
                    chartData.datasets[0].backgroundColor[
                      index % chartData.datasets[0].backgroundColor.length
                    ],
                }}
              ></span>
              {l.source_name}
            </span>
            <span className="font-medium text-gray-800">
              {l.total_leads} leads
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LeadSourceDonutChart;
