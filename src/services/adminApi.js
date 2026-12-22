
import axios from "axios";

const adminApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://employment-management-backend.vercel.app/api",
});

// Automatically attach admin token
adminApi.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("adminToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // FormData ke liye JSON Content-Type remove karo
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid admin session
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem("adminToken");
      sessionStorage.removeItem("adminData");
    }

    return Promise.reject(error);
  }
);

export default adminApi;
