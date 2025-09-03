import React from "react";

const Input = ({ type = "text", className = "", ...props }) => {
  return (
    <input
      type={type}
      className={`border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 ${className}`}
      {...props}
    />
  );
};

export { Input };
