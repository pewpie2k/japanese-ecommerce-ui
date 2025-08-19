// src/services/orderService.js
import apiClient from "./api";

export const orderService = {
  // Tính tổng tiền đơn hàng
  calculateTotal: async (data) => {
    try {
      const response = await apiClient.post("/order/calculate-total", data);
      return response;
    } catch (error) {
      console.error("Calculate total error:", error);
      throw error;
    }
  },

  // Validate đơn hàng trước khi tạo
  validateOrder: async (data) => {
    try {
      const response = await apiClient.post("/order/validate", data);
      return response;
    } catch (error) {
      console.error("Validate order error:", error);
      throw error;
    }
  },

  // Tạo đơn hàng mới
  createOrder: async (orderData) => {
    try {
      const response = await apiClient.post("/order", orderData);
      return response;
    } catch (error) {
      console.error("Create order error:", error);
      throw error;
    }
  },

  // Lấy chi tiết đơn hàng
  getOrderById: async (orderId) => {
    try {
      const response = await apiClient.get(`/order/${orderId}`);
      return response;
    } catch (error) {
      console.error("Get order error:", error);
      throw error;
    }
  },
};
