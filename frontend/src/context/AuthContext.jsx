import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "../utils/axiosConfig"; // Assuming axiosConfig is one level up from context

// 1. Create the AuthContext. It's exported as a named export.
export const AuthContext = createContext(null);

// 2. AuthProvider component to wrap your application. This is the default export.
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Stores user details including role_id
  const [userPermissions, setUserPermissions] = useState([]); // Stores an array of permission names (e.g., ['Contacts: View', 'Roles: Create'])
  const [loading, setLoading] = useState(true); // Manages loading state during initial authentication check

  // Function to handle user login
  const login = async (userData, token) => {
    localStorage.setItem("authToken", token); // Store the authentication token
    // Assuming userData directly contains role_id after successful login
    setUser(userData);
    await fetchUserPermissions(userData.role_id); // Fetch permissions for the logged-in user's role
  };

  // Function to handle user logout
  const logout = () => {
    localStorage.removeItem("authToken"); // Remove the token from local storage
    localStorage.removeItem("user"); // Remove user details if stored separately
    setUser(null); // Clear user data
    setUserPermissions([]); // Clear user permissions
    window.location.href = "/login"; // Redirect to login page after logout
  };

  // Function to fetch permissions for a given role ID
  const fetchUserPermissions = async (roleId) => {
    if (!roleId) {
      setUserPermissions([]);
      setLoading(false);
      return;
    }
    try {
      // API call to get permissions for a specific role
      // This uses the route: GET /api/roles/:roleId/permissions
      const res = await axios.get(`/api/roles/${roleId}/permissions`);
      setUserPermissions(res.data.map((p) => p.name)); // Map response to an array of permission names (e.g., "Contacts: View")
    } catch (error) {
      console.error("Failed to fetch user permissions:", error);
      setUserPermissions([]); // Clear permissions on error
    } finally {
      setLoading(false); // Set loading to false once fetching is complete (or errors)
    }
  };

  // Effect hook to run once on component mount for initial authentication check
  useEffect(() => {
    const token = localStorage.getItem("authToken"); // Get token from local storage
    if (token) {
      // If a token exists, attempt to fetch user details using it.
      // This typically involves decoding the token (if JWT) or making an API call
      // to your backend (e.g., /api/auth/me) that validates the token and
      // returns the authenticated user's details, including their role_id.
      try {
        // Assuming your token payload contains user data, including role_id
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUser(payload);
        // Fetch permissions based on their role_id from the token payload
        fetchUserPermissions(payload.role_id);
      } catch (error) {
        console.error("Error decoding token or fetching user:", error);
        logout(); // Logout if token is invalid or corrupted
      }
    } else {
      setLoading(false); // No token, so not loading for auth
    }
  }, []); // Empty dependency array means this runs only once on mount

  // Helper function to check if the user has a specific permission
  const hasPermission = (permissionName) => {
    // Normalize permissionName if your stored names or checks require it
    return userPermissions.includes(permissionName);
  };

  // 3. Provide the context values to children components.
  // We are providing user, setUser, logout, hasPermission, and loading.
  return (
    <AuthContext.Provider
      value={{ user, setUser, logout, hasPermission, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider; // Export AuthProvider as the default

// Optional: Custom hook to easily consume the AuthContext in functional components
// You can use this instead of useContext(AuthContext) directly for cleaner code
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
