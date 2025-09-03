// src/utils/axiosConfig.js
import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:5000", // Correct backend URL
});

// Add a request interceptor to include the authorization header
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default instance;
