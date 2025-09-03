// /frontend/src/components/Header.jsx
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const [username, setUsername] = useState("User");
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.name) {
      setUsername(user.name);
    } else {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          setUsername(parsed.name || "User");
        } catch {
          setUsername("User");
        }
      }
    }
  }, [user]);

  const handleLogoutClick = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="h-16 bg-white shadow px-6 flex items-center justify-between">
      <h1 className="text-lg font-semibold text-gray-700">
        Welcome {username}
      </h1>
      <button
        onClick={handleLogoutClick}
        // Make the button a 'group' so child elements can react to its hover state
        className="
          group // <--- ADDED THIS FOR GROUP-HOVER EFFECTS
          flex items-center justify-center gap-2
          py-2 px-4 rounded-full
          bg-red-500 text-white font-semibold text-sm
          relative overflow-hidden
          transition-all duration-300 ease-in-out
          shadow-md hover:shadow-lg
          transform hover:scale-105 active:scale-95
          focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-opacity-75
          before:content-[''] before:absolute before:inset-0
          before:bg-gradient-to-br before:from-red-600 before:to-red-400
          before:opacity-0 before:transition-opacity before:duration-300
          hover:before:opacity-100
        "
      >
        <span className="relative z-10 flex items-center gap-2">
          {/* SVG Icon for Logout */}
          <svg
            className="w-5 h-5 text-white transition-transform duration-300 ease-out // Apply animation to SVG
                           group-hover:translate-x-1 // <--- ICON ANIMATION ON BUTTON HOVER
                           "
            fill="currentColor" // Or 'none' if using stroke
            viewBox="0 0 24 24" // Adjust viewBox based on your SVG
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Replace with your actual SVG path data */}
            <path
              d="M16 9V7a2 2 0 00-2-2H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2m-4-3l4 4m0-4l-4 4" // Example path for a door with arrow
              stroke="currentColor" // Or remove if fill is used
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 12H21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />{" "}
            {/* Example for the arrow part if separate */}
            {/* You might need to adjust the paths based on your icon's exact SVG structure.
                    If you have the SVG file, open it in a text editor and copy the <path> d="" attributes.
                    Or convert your PNG to SVG using an online tool if you want to use SVG here. */}
          </svg>
          Logout
        </span>
      </button>
    </header>
  );
};

export default Header;
