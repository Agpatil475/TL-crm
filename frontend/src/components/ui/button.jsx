import React from "react";

const Button = ({ children, className = "", ...props }) => {
  return (
    <button
      className={`bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded transition duration-200 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export { Button };
