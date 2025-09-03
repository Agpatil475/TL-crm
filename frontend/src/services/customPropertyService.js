// src/services/customPropertyService.js
import axios from "../utils/axiosConfig";

export const getEnabledCustomProperties = async () => {
  const res = await axios.get("/api/custom-properties/enabled");
  return res.data;
};
