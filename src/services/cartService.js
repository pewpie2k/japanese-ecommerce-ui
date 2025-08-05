// Cart API Service - Clean implementation
import apiClient from "./api.js";

const cartService = {
  // Get cart items
  getCart: async () => {
    try {
      const response = await apiClient.get("/cart");
      console.log("🛒 cartService.getCart: Raw API response:", response);

      return {
        items: response?.data?.items || [],
        totalAmount: response?.data?.total || response?.data?.totalAmount || 0,
        totalItems: response?.data?.totalItems || 0,
        success: response?.success !== false,
        message: response?.message || "Cart loaded successfully",
      };
    } catch (error) {
      console.error("❌ cartService.getCart: Error:", error);
      return {
        items: [],
        totalAmount: 0,
        totalItems: 0,
        success: false,
        message: error.message || "Không thể tải giỏ hàng",
      };
    }
  },

  // Add item to cart
  addToCart: async (itemData) => {
    try {
      console.log(
        "🛒 cartService.addToCart: Starting request with data:",
        itemData
      );
      console.log("🛒 cartService.addToCart: API endpoint: /cart/items");

      const requestBody = {
        productId: itemData.productId,
        quantity: itemData.quantity || 1,
        customOptions: itemData.customOptions || null,
        giftMessage: itemData.giftMessage || null,
        isGift: itemData.isGift || false,
      };

      console.log("🛒 cartService.addToCart: Request body:", requestBody);

      const response = await apiClient.post("/cart/items", requestBody);

      console.log("🛒 cartService.addToCart: Raw API response:", response);
      console.log(
        "🛒 cartService.addToCart: Response success:",
        response?.success
      );
      console.log("🛒 cartService.addToCart: Response data:", response?.data);

      return {
        item: response?.data || null,
        success: response?.data?.success || response?.success || true,
        message:
          response?.data?.message ||
          response?.message ||
          "Thêm vào giỏ hàng thành công",
      };
    } catch (error) {
      console.error("❌ cartService.addToCart: Error:", error);
      console.error(
        "❌ cartService.addToCart: Error details:",
        error.response?.data
      );
      console.error(
        "❌ cartService.addToCart: Error status:",
        error.response?.status
      );
      return {
        item: null,
        success: false,
        message:
          error.response?.data?.message ||
          error.message ||
          "Không thể thêm vào giỏ hàng",
      };
    }
  },

  // Update cart item quantity
  updateCartItem: async (itemId, quantity) => {
    try {
      console.log("🔄 cartService.updateCartItem: Updating cart item:", {
        itemId,
        quantity,
      });

      const response = await apiClient.put("/cart/items", {
        productId: itemId,
        quantity: parseInt(quantity),
      });

      console.log("✅ cartService.updateCartItem: Success response:", response);

      return {
        item: response?.data || response || null,
        success: response?.data?.success || response?.success || true,
        message:
          response?.data?.message ||
          response?.message ||
          "Cập nhật giỏ hàng thành công",
      };
    } catch (error) {
      console.error("❌ cartService.updateCartItem: Error:", error);
      return {
        item: null,
        success: false,
        message: error.message || "Không thể cập nhật giỏ hàng",
      };
    }
  },

  // Remove item from cart
  removeFromCart: async (itemId) => {
    try {
      console.log("🗑️ cartService.removeFromCart: Removing item:", itemId);

      const response = await apiClient.delete("/cart/items", {
        data: { productId: itemId },
      });

      console.log("✅ cartService.removeFromCart: Success response:", response);

      return {
        success: response?.data?.success || response?.success || true,
        message:
          response?.data?.message ||
          response?.message ||
          "Xóa sản phẩm thành công",
      };
    } catch (error) {
      console.error(
        `❌ cartService.removeFromCart: Error removing item ${itemId}:`,
        error
      );
      return {
        success: false,
        message: error.message || "Không thể xóa sản phẩm",
      };
    }
  },

  // Clear cart
  clearCart: async () => {
    try {
      console.log("🧹 cartService.clearCart: Clearing cart");

      const response = await apiClient.delete("/cart/clear");

      console.log("✅ cartService.clearCart: Success response:", response);

      return {
        success: response?.data?.success || response?.success || true,
        message:
          response?.data?.message ||
          response?.message ||
          "Xóa giỏ hàng thành công",
      };
    } catch (error) {
      console.error("❌ cartService.clearCart: Error:", error);
      return {
        success: false,
        message: error.message || "Không thể xóa giỏ hàng",
      };
    }
  },

  // Apply coupon to cart
  applyCoupon: async (couponCode) => {
    try {
      console.log("🎟️ cartService.applyCoupon: Applying coupon:", couponCode);

      const response = await apiClient.post(`/cart/coupon/${couponCode}`);

      console.log("✅ cartService.applyCoupon: Success response:", response);

      return {
        discount: response?.data?.discount || response?.discount || 0,
        success: response?.data?.success || response?.success || true,
        message:
          response?.data?.message ||
          response?.message ||
          "Áp dụng mã giảm giá thành công",
      };
    } catch (error) {
      console.error(
        `❌ cartService.applyCoupon: Error applying coupon ${couponCode}:`,
        error
      );
      return {
        discount: 0,
        success: false,
        message: error.message || "Không thể áp dụng mã giảm giá",
      };
    }
  },

  // Remove coupon from cart
  removeCoupon: async () => {
    try {
      console.log("🗑️ cartService.removeCoupon: Removing coupon");

      const response = await apiClient.delete("/cart/coupon");

      console.log("✅ cartService.removeCoupon: Success response:", response);

      return {
        success: response?.data?.success || response?.success || true,
        message:
          response?.data?.message ||
          response?.message ||
          "Xóa mã giảm giá thành công",
      };
    } catch (error) {
      console.error("❌ cartService.removeCoupon: Error:", error);
      return {
        success: false,
        message: error.message || "Không thể xóa mã giảm giá",
      };
    }
  },
};

// Export both as default and named export for compatibility
export { cartService };
export default cartService;
