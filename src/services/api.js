// API Configuration and Base Service
import axios from "axios";
import config from "../config/index.js";

const { API_BASE_URL, API_TIMEOUT } = config;

console.log("🔧 API Configuration Debug:");
console.log("📍 API_BASE_URL:", API_BASE_URL);
console.log("⏱️ API_TIMEOUT:", API_TIMEOUT);

// Create axios instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    console.log("🔄 API Response interceptor:", response.data);

    // Return the entire response data structure
    // Backend returns: { success: true, message: "...", data: {...}, errors: [], timestamp: "..." }
    return response.data;
  },
  (error) => {
    console.error("❌ API Response error interceptor:", error);

    if (error.response) {
      // Server responded with error status
      const errorData = error.response.data;
      const errorMessage =
        errorData?.message ||
        errorData?.errors?.[0] ||
        error.response.statusText ||
        `HTTP ${error.response.status}`;
      throw new Error(errorMessage);
    } else if (error.request) {
      // Request was made but no response received
      throw new Error(
        "Không thể kết nối đến server. Vui lòng kiểm tra kết nối internet."
      );
    } else {
      // Something else happened
      throw new Error(error.message || "Có lỗi xảy ra khi gọi API");
    }
  }
);

// API Client with error handling
class ApiClient {
  // GET request
  async get(endpoint, params = {}) {
    try {
      return await axiosInstance.get(endpoint, { params });
    } catch (error) {
      console.error("API GET error:", error);
      throw error;
    }
  }

  // POST request
  async post(endpoint, data = {}) {
    try {
      return await axiosInstance.post(endpoint, data);
    } catch (error) {
      console.error("API POST error:", error);
      throw error;
    }
  }

  // PUT request
  async put(endpoint, data = {}) {
    try {
      return await axiosInstance.put(endpoint, data);
    } catch (error) {
      console.error("API PUT error:", error);
      throw error;
    }
  }

  // DELETE request
  async delete(endpoint) {
    try {
      return await axiosInstance.delete(endpoint);
    } catch (error) {
      console.error("API DELETE error:", error);
      throw error;
    }
  }

  // PATCH request
  async patch(endpoint, data = {}) {
    try {
      return await axiosInstance.patch(endpoint, data);
    } catch (error) {
      console.error("API PATCH error:", error);
      throw error;
    }
  }
}

// Create API client instance
const apiClient = new ApiClient();

export default apiClient;
