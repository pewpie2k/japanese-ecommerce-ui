// Wishlist API Service - Clean implementation
import apiClient from "./api.js";

export const wishlistService = {
  // Get user wishlists
  getWishlist: async () => {
    try {
      console.log("❤️ wishlistService.getWishlist: Fetching user wishlists");

      const response = await apiClient.get("/wishlist");
      console.log(
        "✅ wishlistService.getWishlist: Raw API response:",
        response
      );

      return {
        items: response?.data?.items || response?.data || [],
        totalItems: response?.data?.length || 0,
        success: response?.success !== false,
        message: response?.message || "Wishlists loaded successfully",
      };
    } catch (error) {
      console.error("❌ wishlistService.getWishlist: Error:", error);
      return {
        items: [],
        totalItems: 0,
        success: false,
        message: error.message || "Không thể tải danh sách yêu thích",
      };
    }
  },

  // Add item to wishlist
  addToWishlist: async (productId, wishlistId = null, notes = "") => {
    try {
      console.log("❤️ wishlistService.addToWishlist: Adding product:", {
        productId,
        wishlistId,
        notes,
      });

      const response = await apiClient.post("/wishlist/items", {
        productId: productId,
        wishlistId: wishlistId, // null = add to default wishlist
        notes: notes,
      });

      console.log(
        "✅ wishlistService.addToWishlist: Success response:",
        response
      );

      return {
        item: response?.data || null,
        success: response?.success !== false,
        message: response?.message || "Đã thêm vào danh sách yêu thích",
      };
    } catch (error) {
      console.error("❌ wishlistService.addToWishlist: Error:", error);
      return {
        item: null,
        success: false,
        message: error.message || "Không thể thêm vào danh sách yêu thích",
      };
    }
  },

  // Remove item from wishlist
  removeFromWishlist: async (wishlistItemId) => {
    try {
      console.log(
        "💔 wishlistService.removeFromWishlist: Removing item:",
        wishlistItemId
      );

      const response = await apiClient.delete("/wishlist/items", {
        data: { wishlistItemId: wishlistItemId },
      });

      console.log(
        "✅ wishlistService.removeFromWishlist: Success response:",
        response
      );

      return {
        success: response?.success !== false,
        message: response?.message || "Đã xóa khỏi danh sách yêu thích",
      };
    } catch (error) {
      console.error(
        `❌ wishlistService.removeFromWishlist: Error removing item ${wishlistItemId}:`,
        error
      );
      return {
        success: false,
        message: error.message || "Không thể xóa khỏi danh sách yêu thích",
      };
    }
  },

  // Check if product is in wishlist
  isInWishlist: async (productId) => {
    try {
      console.log(
        "🔍 wishlistService.isInWishlist: Checking if product is in wishlist:",
        productId
      );

      // Since there's no direct check endpoint, get all wishlists and check manually
      const wishlistResponse = await wishlistService.getWishlist();
      if (wishlistResponse.success && wishlistResponse.items) {
        // Check all wishlists for the product
        let isInList = false;

        wishlistResponse.items.forEach((wishlist) => {
          if (
            wishlist.items &&
            wishlist.items.some(
              (item) => (item.productId || item.product?.id) === productId
            )
          ) {
            isInList = true;
          }
        });

        return {
          isInWishlist: isInList,
          success: true,
          message: "Kiểm tra thành công",
        };
      }

      return {
        isInWishlist: false,
        success: false,
        message: "Không thể kiểm tra danh sách yêu thích",
      };
    } catch (error) {
      console.error(
        `❌ wishlistService.isInWishlist: Error checking product ${productId}:`,
        error
      );
      return {
        isInWishlist: false,
        success: false,
        message: error.message || "Không thể kiểm tra danh sách yêu thích",
      };
    }
  },

  // Move item from wishlist to cart
  moveToCart: async (wishlistItemId, quantity = 1) => {
    try {
      console.log("🛒 wishlistService.moveToCart: Moving item to cart:", {
        wishlistItemId,
        quantity,
      });

      const response = await apiClient.post(
        `/wishlist/items/${wishlistItemId}/move-to-cart?quantity=${quantity}`
      );

      console.log("✅ wishlistService.moveToCart: Success response:", response);

      return {
        success: response?.success !== false,
        message: response?.message || "Đã chuyển vào giỏ hàng",
      };
    } catch (error) {
      console.error(
        `❌ wishlistService.moveToCart: Error moving item ${wishlistItemId} to cart:`,
        error
      );
      return {
        success: false,
        message: error.message || "Không thể chuyển vào giỏ hàng",
      };
    }
  },

  // Clear entire wishlist
  clearWishlist: async (wishlistId) => {
    try {
      console.log(
        "🧹 wishlistService.clearWishlist: Clearing wishlist:",
        wishlistId
      );

      // Since there's no clear endpoint, we'll delete the wishlist
      const response = await apiClient.delete(`/wishlist/${wishlistId}`);

      console.log(
        "✅ wishlistService.clearWishlist: Success response:",
        response
      );

      return {
        success: response?.success !== false,
        message: response?.message || "Đã xóa danh sách yêu thích",
      };
    } catch (error) {
      console.error("❌ wishlistService.clearWishlist: Error:", error);
      return {
        success: false,
        message: error.message || "Không thể xóa danh sách yêu thích",
      };
    }
  },

  // Create new wishlist
  createWishlist: async (
    name = "Danh sách yêu thích",
    description = "",
    isPublic = false
  ) => {
    try {
      console.log("💖 wishlistService.createWishlist: Creating wishlist:", {
        name,
        description,
        isPublic,
      });

      const response = await apiClient.post("/wishlist", {
        name: name,
        description: description,
        isPublic: isPublic,
      });

      console.log(
        "✅ wishlistService.createWishlist: Success response:",
        response
      );

      return {
        wishlist: response?.data || null,
        success: response?.success !== false,
        message: response?.message || "Đã tạo danh sách yêu thích",
      };
    } catch (error) {
      console.error("❌ wishlistService.createWishlist: Error:", error);
      return {
        wishlist: null,
        success: false,
        message: error.message || "Không thể tạo danh sách yêu thích",
      };
    }
  },
};
