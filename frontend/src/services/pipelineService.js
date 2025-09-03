import axios from "../utils/axiosConfig";

// If using hardcoded URL
const BASE_URL = "http://localhost:5000/api/pipelines";

export const getPipelines = () => axios.get(BASE_URL);

export const createPipeline = (data) => axios.post(BASE_URL, data);

export const getStages = (pipelineId) => {
  if (!pipelineId) {
    return Promise.reject(new Error("Pipeline ID is required"));
  }
  return axios.get(`${BASE_URL}/${pipelineId}/stages`);
};

export const addStage = (pipelineId, data) => {
  if (!pipelineId) {
    return Promise.reject(new Error("Pipeline ID is required"));
  }
  return axios.post(`${BASE_URL}/${pipelineId}/stages`, data);
};

export const updateStage = (pipelineId, stageId, data) => {
  if (!pipelineId || !stageId) {
    return Promise.reject(new Error("Pipeline ID and Stage ID are required"));
  }
  return axios.put(`${BASE_URL}/${pipelineId}/stages/${stageId}`, data);
};

export const deleteStage = (pipelineId, stageId) => {
  if (!pipelineId || !stageId) {
    return Promise.reject(new Error("Pipeline ID and Stage ID are required"));
  }
  return axios.delete(`${BASE_URL}/${pipelineId}/stages/${stageId}`);
};

// ✅ TRANSITIONS
export const getTransitions = (pipelineId) => {
  return axios.get(`${BASE_URL}/${pipelineId}/transitions`);
};

export const createTransition = (pipelineId, fromStageId, data) => {
  return axios.post(
    `${BASE_URL}/${pipelineId}/stages/${fromStageId}/transitions`,
    data
  );
};

export const deleteTransition = (transitionId) => {
  return axios.delete(`${BASE_URL}/transitions/${transitionId}`);
};
