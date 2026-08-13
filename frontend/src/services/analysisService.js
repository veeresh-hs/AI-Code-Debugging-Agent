import axios from "axios";

const API_URL = "http://localhost:5001/api/analysis";

export const createAnalysis = async (code, language) => {
  const response = await axios.post(API_URL, {
    code,
    language,
  });

  return response.data;
};

export const getAnalyses = async () => {
  const response = await axios.get(API_URL);

  return response.data;
};