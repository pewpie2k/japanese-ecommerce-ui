// src/services/locationService.js
import apiClient from "./api";

export const locationService = {
  // Lấy danh sách tỉnh/thành phố
  getProvinces: async () => {
    try {
      console.log("📍 Fetching provinces from API...");
      const response = await apiClient.get("/address/provinces");
      console.log("📍 Provinces response:", response);
      return response;
    } catch (error) {
      console.error("❌ Get provinces error:", error);
      throw error;
    }
  },

  // Lấy danh sách phường/xã theo provinceId
  getWardsByProvince: async (provinceId) => {
    try {
      console.log("📍 Fetching wards for province:", provinceId);
      const response = await apiClient.get(
        `/address/provinces/${provinceId}/wards`
      );
      console.log("📍 Wards response:", response);
      return response;
    } catch (error) {
      console.error("❌ Get wards error:", error);
      throw error;
    }
  },
};
