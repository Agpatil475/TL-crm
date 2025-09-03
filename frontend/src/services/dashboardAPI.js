// /frontend/src/services/dashboardAPI.js
import axios from "../utils/axiosConfig";

const BASE_URL = "http://localhost:5000/api/dashboard"; // Dashboard-specific APIs
const REPORTS_URL = "http://localhost:5000/api/reports"; // Assuming reports have a different base
const CAMPAIGNS_URL = "http://localhost:5000/api/campaigns"; // Assuming campaigns have a different base

export const getCampaigns = async () => {
  try {
    const res = await axios.get(`${BASE_URL}/campaigns`);
    return res.data;
  } catch (error) {
    console.error("Error fetching pinned campaigns:", error);
    return [];
  }
};

// New function to get ALL campaigns for the dropdown
export const getAllCampaignsForDropdown = async () => {
  try {
    const res = await axios.get(`${CAMPAIGNS_URL}/`); // Uses the campaign routes defined in campaign.js
    return res.data;
  } catch (error) {
    console.error("Error fetching all campaigns for dropdown:", error);
    return [];
  }
};

export const getLeadSources = async () => {
  try {
    const res = await axios.get(`${BASE_URL}/lead-sources`);
    return res.data;
  } catch (error) {
    console.error("Error fetching lead sources:", error);
    return [];
  }
};

export const getLeadAnalysis = async () => {
  try {
    const res = await axios.get(`${BASE_URL}/lead-analysis`);
    return res.data;
  } catch (error) {
    console.error("Error fetching lead analysis:", error);
    return [];
  }
};

export const getCallAnalysis = async () => {
  try {
    const res = await axios.get(`${BASE_URL}/call-analysis`);
    return res.data;
  } catch (error) {
    console.error("Error fetching call analysis:", error);
    return [];
  }
};

export const getAgentActivity = async () => {
  try {
    const res = await axios.get(`${BASE_URL}/agent-activity`);
    return res.data;
  } catch (error) {
    console.error("Error fetching agent activity:", error);
    return {};
  }
};

export const getLeadsByStage = async (filters = {}) => {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const res = await axios.get(`${BASE_URL}/leads-by-stage?${queryParams}`);
    return res.data;
  } catch (error) {
    console.error("Error fetching leads by stage:", error);
    return [];
  }
};

export const deleteCampaign = async (id) => {
  try {
    const res = await axios.delete(`${BASE_URL}/campaigns/${id}`);
    return res.data;
  } catch (error) {
    console.error(`Error deleting campaign ${id}:`, error);
    throw error;
  }
};

export const getFeedbackTypes = async () => {
  try {
    const res = await axios.get(`${REPORTS_URL}/feedback-types`);
    return res.data;
  } catch (error) {
    console.error("Error fetching feedback types:", error);
    return [];
  }
};

// Ensure all desired functions are exported here:
// Before: export { getCampaigns, getLeadSources, ... }
// After (make sure getAllCampaignsForDropdown is included):
// No change needed to the export statement itself if you are using named exports like 'export const funcName = ...'
// The issue was likely a typo in the function name itself or it was not marked with 'export'.
