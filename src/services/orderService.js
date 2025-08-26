// src/services/orderService.js - Enhanced with better validation and error handling
import apiClient from "./api";

export const orderService = {
  // Tính tổng tiền đơn hàng
  calculateTotal: async (data) => {
    try {
      console.log("Calculating order total...", data);

      if (!data || typeof data !== "object") {
        throw new Error("Invalid data provided for total calculation");
      }

      if (
        !data.items ||
        !Array.isArray(data.items) ||
        data.items.length === 0
      ) {
        throw new Error("Items are required for total calculation");
      }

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
      console.log("Validating order...", data);

      if (!data || typeof data !== "object") {
        throw new Error("Invalid order data provided");
      }

      const response = await apiClient.post("/order/validate", data);
      return response;
    } catch (error) {
      console.error("Validate order error:", error);
      throw error;
    }
  },

  // Tạo đơn hàng mới - ENHANCED với validation
  createOrder: async (orderData) => {
    try {
      console.log("Creating order with payload:", orderData);

      // CLIENT-SIDE VALIDATION trước khi gửi lên server
      if (!orderData || typeof orderData !== "object") {
        throw new Error("Invalid order data");
      }

      if (!orderData.customerId) {
        throw new Error("Customer ID is required");
      }

      if (
        !orderData.items ||
        !Array.isArray(orderData.items) ||
        orderData.items.length === 0
      ) {
        throw new Error("Order must contain at least one item");
      }

      if (
        !orderData.shippingAddress ||
        typeof orderData.shippingAddress !== "object"
      ) {
        throw new Error("Shipping address is required");
      }

      if (
        !orderData.paymentMethod ||
        typeof orderData.paymentMethod !== "object"
      ) {
        throw new Error("Payment method is required");
      }

      // VALIDATE ITEMS DATA
      for (const item of orderData.items) {
        if (!item.productId) {
          throw new Error("Product ID is required for all items");
        }
        if (!item.quantity || item.quantity <= 0) {
          throw new Error("Valid quantity is required for all items");
        }
        if (item.unitPrice === undefined || item.unitPrice < 0) {
          throw new Error("Valid unit price is required for all items");
        }
        if (!item.productName || typeof item.productName !== "string") {
          throw new Error("Product name is required for all items");
        }
      }

      // VALIDATE SHIPPING ADDRESS
      const requiredAddressFields = [
        "fullName",
        "phoneNumber",
        "addressLine1",
        "ward",
        "district",
        "city",
      ];
      for (const field of requiredAddressFields) {
        if (!orderData.shippingAddress[field]) {
          throw new Error(`Shipping address ${field} is required`);
        }
      }

      // VALIDATE PAYMENT METHOD
      if (!orderData.paymentMethod.type) {
        throw new Error("Payment method type is required");
      }

      // ENSURE PROPER DATA TYPES
      const sanitizedData = {
        ...orderData,
        customerId: String(orderData.customerId),
        items: orderData.items.map((item) => ({
          ...item,
          productId: parseInt(item.productId),
          quantity: parseInt(item.quantity),
          unitPrice: parseFloat(item.unitPrice),
          productName: String(item.productName),
          productImage: item.productImage || null,
          productSku: item.productSku || null,
        })),
        shippingAddress: {
          ...orderData.shippingAddress,
          id: orderData.shippingAddress.id
            ? parseInt(orderData.shippingAddress.id)
            : null,
          fullName: String(orderData.shippingAddress.fullName),
          phoneNumber: String(orderData.shippingAddress.phoneNumber),
          addressLine1: String(orderData.shippingAddress.addressLine1),
          addressLine2: orderData.shippingAddress.addressLine2
            ? String(orderData.shippingAddress.addressLine2)
            : null,
          ward: String(orderData.shippingAddress.ward),
          district: String(orderData.shippingAddress.district),
          city: String(orderData.shippingAddress.city),
          postalCode: orderData.shippingAddress.postalCode
            ? String(orderData.shippingAddress.postalCode)
            : null,
          isDefault: Boolean(orderData.shippingAddress.isDefault),
        },
        shippingMethod: {
          ...orderData.shippingMethod,
          id: String(orderData.shippingMethod.id),
          name: String(orderData.shippingMethod.name),
          description: String(orderData.shippingMethod.description || ""),
          price: parseFloat(orderData.shippingMethod.price || 0),
          estimatedDays: parseInt(orderData.shippingMethod.estimatedDays || 3),
        },
        paymentMethod: {
          ...orderData.paymentMethod,
          type: String(orderData.paymentMethod.type),
          name: String(orderData.paymentMethod.name),
          description: String(orderData.paymentMethod.description || ""),
        },
        coupon: orderData.coupon
          ? {
              code: String(orderData.coupon.code),
              discountAmount: parseFloat(orderData.coupon.discountAmount || 0),
              type: String(orderData.coupon.type || "fixed"),
              description: String(orderData.coupon.description || ""),
            }
          : null,
        rewardPoints: parseInt(orderData.rewardPoints || 0),
        notes: String(orderData.notes || ""),
        orderSummary: {
          subtotal: parseFloat(orderData.orderSummary?.subtotal || 0),
          shippingFee: parseFloat(orderData.orderSummary?.shippingFee || 0),
          discount: parseFloat(orderData.orderSummary?.discount || 0),
          rewardPointsDiscount: parseFloat(
            orderData.orderSummary?.rewardPointsDiscount || 0
          ),
          total: parseFloat(orderData.orderSummary?.total || 0),
        },
      };

      console.log("Sanitized order data:", sanitizedData);

      const response = await apiClient.post("/order", sanitizedData);

      console.log("Order created successfully:", response);
      return response;
    } catch (error) {
      console.error("Create order error:", error);

      // PROVIDE MEANINGFUL ERROR MESSAGES
      if (
        error.message.includes("validation") ||
        error.message.includes("400")
      ) {
        console.error("Validation error details:", error);
        throw new Error(
          "Thông tin đơn hàng không hợp lệ. Vui lòng kiểm tra lại."
        );
      }

      if (
        error.message.includes("401") ||
        error.message.includes("Unauthorized")
      ) {
        throw new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      }

      if (
        error.message.includes("403") ||
        error.message.includes("Forbidden")
      ) {
        throw new Error("Bạn không có quyền thực hiện thao tác này.");
      }

      if (error.message.includes("404")) {
        throw new Error("Không tìm thấy thông tin cần thiết để tạo đơn hàng.");
      }

      if (error.message.includes("409") || error.message.includes("Conflict")) {
        throw new Error("Đơn hàng đã tồn tại hoặc có xung đột dữ liệu.");
      }

      if (error.message.includes("500")) {
        throw new Error("Lỗi server. Vui lòng thử lại sau ít phút.");
      }

      if (
        error.message.includes("Network Error") ||
        error.message.includes("timeout")
      ) {
        throw new Error("Lỗi kết nối. Vui lòng kiểm tra internet và thử lại.");
      }

      // Default error
      throw new Error(
        error.message || "Không thể tạo đơn hàng. Vui lòng thử lại."
      );
    }
  },

  // Lấy chi tiết đơn hàng
  getOrderById: async (orderId) => {
    try {
      console.log("Getting order details for:", orderId);

      if (!orderId) {
        throw new Error("Order ID is required");
      }

      // Sanitize orderId
      const sanitizedOrderId = String(orderId).replace(/[^a-zA-Z0-9-_]/g, "");
      if (!sanitizedOrderId) {
        throw new Error("Invalid order ID format");
      }

      const response = await apiClient.get(`/order/${sanitizedOrderId}`);
      return response;
    } catch (error) {
      console.error("Get order error:", error);

      if (error.message.includes("404")) {
        throw new Error("Không tìm thấy đơn hàng");
      }

      if (error.message.includes("403")) {
        throw new Error("Bạn không có quyền xem đơn hàng này");
      }

      throw error;
    }
  },

  // NEW: Get user orders with pagination
  getUserOrders: async (params = {}) => {
    try {
      const {
        page = 1,
        limit = 10,
        status = null,
        sortBy = "createdAt",
        sortOrder = "desc",
      } = params;
      console.log("Getting user orders:", params);

      // Validate parameters
      const validatedPage = Math.max(1, parseInt(page) || 1);
      const validatedLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));
      const validSortOrders = ["asc", "desc"];
      const validatedSortOrder = validSortOrders.includes(sortOrder)
        ? sortOrder
        : "desc";

      let endpoint = `/orders?page=${validatedPage}&limit=${validatedLimit}&sortBy=${sortBy}&sortOrder=${validatedSortOrder}`;

      if (status && typeof status === "string") {
        // Validate status values
        const validStatuses = [
          "pending",
          "confirmed",
          "processing",
          "shipped",
          "delivered",
          "cancelled",
          "refunded",
        ];
        if (validStatuses.includes(status.toLowerCase())) {
          endpoint += `&status=${status.toLowerCase()}`;
        }
      }

      const response = await apiClient.get(endpoint);
      return response;
    } catch (error) {
      console.error("Get user orders error:", error);
      throw error;
    }
  },

  // NEW: Cancel order
  cancelOrder: async (orderId, reason = "") => {
    try {
      console.log("Cancelling order:", orderId, reason);

      if (!orderId) {
        throw new Error("Order ID is required");
      }

      const sanitizedOrderId = String(orderId).replace(/[^a-zA-Z0-9-_]/g, "");
      if (!sanitizedOrderId) {
        throw new Error("Invalid order ID format");
      }

      const payload = {
        reason: String(reason || "Khách hàng hủy đơn"),
        cancelledAt: new Date().toISOString(),
      };

      const response = await apiClient.post(
        `/order/${sanitizedOrderId}/cancel`,
        payload
      );
      return response;
    } catch (error) {
      console.error("Cancel order error:", error);

      if (error.message.includes("400")) {
        throw new Error(
          "Không thể hủy đơn hàng này. Đơn hàng có thể đã được xử lý."
        );
      }

      if (error.message.includes("404")) {
        throw new Error("Không tìm thấy đơn hàng cần hủy");
      }

      if (error.message.includes("403")) {
        throw new Error("Bạn không có quyền hủy đơn hàng này");
      }

      throw error;
    }
  },

  // NEW: Update order status (for admin/staff)
  updateOrderStatus: async (orderId, newStatus, note = "") => {
    try {
      console.log("Updating order status:", orderId, newStatus);

      if (!orderId || !newStatus) {
        throw new Error("Order ID and new status are required");
      }

      const validStatuses = [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "refunded",
      ];
      if (!validStatuses.includes(newStatus.toLowerCase())) {
        throw new Error("Invalid order status");
      }

      const sanitizedOrderId = String(orderId).replace(/[^a-zA-Z0-9-_]/g, "");

      const payload = {
        status: newStatus.toLowerCase(),
        note: String(note || ""),
        updatedAt: new Date().toISOString(),
      };

      const response = await apiClient.put(
        `/order/${sanitizedOrderId}/status`,
        payload
      );
      return response;
    } catch (error) {
      console.error("Update order status error:", error);
      throw error;
    }
  },

  // NEW: Get order tracking info
  getOrderTracking: async (orderId) => {
    try {
      console.log("Getting order tracking for:", orderId);

      if (!orderId) {
        throw new Error("Order ID is required");
      }

      const sanitizedOrderId = String(orderId).replace(/[^a-zA-Z0-9-_]/g, "");

      const response = await apiClient.get(
        `/order/${sanitizedOrderId}/tracking`
      );
      return response;
    } catch (error) {
      console.error("Get order tracking error:", error);

      if (error.message.includes("404")) {
        throw new Error("Không tìm thấy thông tin vận chuyển");
      }

      throw error;
    }
  },

  // NEW: Request order return/refund
  requestReturn: async (orderId, returnData) => {
    try {
      console.log("Requesting order return:", orderId, returnData);

      if (!orderId) {
        throw new Error("Order ID is required");
      }

      if (!returnData || !returnData.reason) {
        throw new Error("Return reason is required");
      }

      const sanitizedOrderId = String(orderId).replace(/[^a-zA-Z0-9-_]/g, "");

      const payload = {
        reason: String(returnData.reason),
        description: String(returnData.description || ""),
        items: returnData.items || [],
        requestedAmount: parseFloat(returnData.requestedAmount || 0),
        returnType: returnData.returnType || "refund", // refund, exchange, store_credit
        attachments: returnData.attachments || [],
      };

      const response = await apiClient.post(
        `/order/${sanitizedOrderId}/return`,
        payload
      );
      return response;
    } catch (error) {
      console.error("Request return error:", error);

      if (error.message.includes("400")) {
        throw new Error("Không thể tạo yêu cầu trả hàng cho đơn hàng này");
      }

      throw error;
    }
  },

  // NEW: Get order statistics
  getOrderStats: async (dateRange = {}) => {
    try {
      console.log("Getting order statistics:", dateRange);

      let endpoint = "/orders/stats";
      const params = new URLSearchParams();

      if (dateRange.startDate) {
        params.append("startDate", dateRange.startDate);
      }

      if (dateRange.endDate) {
        params.append("endDate", dateRange.endDate);
      }

      if (params.toString()) {
        endpoint += `?${params.toString()}`;
      }

      const response = await apiClient.get(endpoint);
      return response;
    } catch (error) {
      console.error("Get order stats error:", error);
      throw error;
    }
  },
};
