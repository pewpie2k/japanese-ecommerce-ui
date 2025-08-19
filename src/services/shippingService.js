// src/services/shippingService.js
import apiClient from "./api";

export const shippingService = {
  // Lấy phương thức vận chuyển theo địa chỉ
  getMethods: async (addressId) => {
    try {
      const response = await apiClient.get(
        `/shipping/methods?addressId=${addressId}`
      );
      return response;
    } catch (error) {
      console.error("Get shipping methods error:", error);
      // Fallback với data cứng khi API chưa sẵn sàng
      return {
        success: true,
        data: [
          {
            id: "cod",
            name: "Thanh toán khi nhận hàng (COD)",
            description: "3-5 ngày làm việc",
            price: 30000,
            icon: "📦",
            isAvailable: true,
          },
        ],
      };
    }
  },

  // Tính phí vận chuyển
  calculateFee: async (addressId, items) => {
    try {
      const response = await apiClient.post("/shipping/calculate", {
        addressId,
        items,
      });
      return response;
    } catch (error) {
      console.error("Calculate shipping fee error:", error);
      // Fallback với phí cố định
      return {
        success: true,
        data: {
          fee: 30000,
          estimatedDays: 3,
        },
      };
    }
  },

  // Lấy thông tin tracking
  trackShipment: async (trackingNumber) => {
    try {
      const response = await apiClient.get(`/shipping/track/${trackingNumber}`);
      return response;
    } catch (error) {
      console.error("Track shipment error:", error);
      throw error;
    }
  },
};
