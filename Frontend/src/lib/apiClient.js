import axios from "axios";

const normalizeBaseUrl = (url) => {
  if (!url) {
    return "http://localhost:3000";
  }
  return url.endsWith("/") ? url.slice(0, -1) : url;
};

const apiClient = axios.create({
  baseURL: normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL),
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const API_BASE_URL = apiClient.defaults.baseURL;
export default apiClient;
