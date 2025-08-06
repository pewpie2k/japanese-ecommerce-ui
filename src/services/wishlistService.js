// services/wishlistService.js - Wishlist API Service

class WishlistService {
  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || "http://localhost:5273";
  }

  // Get authorization headers
  getAuthHeaders() {
    const token = localStorage.getItem("auth_token");
    return {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    };
  }

  // Handle API response
  async handleResponse(response) {
    try {
      console.log("🔍 Response status:", response.status, response.statusText);

      // Handle 404 - API endpoint not implemented yet
      if (response.status === 404) {
        console.warn(
          "⚠️ Wishlist API not implemented yet (404). Frontend ready for backend."
        );
        throw new Error(
          "Wishlist API chưa được backend implement. Vui lòng đợi backend team hoàn thành."
        );
      }

      const contentType = response.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        // If not JSON, get text response for debugging
        const text = await response.text();
        console.error("❌ Non-JSON response:", {
          status: response.status,
          contentType,
          textPreview: text.substring(0, 500),
        });

        if (text.includes("application/problem+json")) {
          throw new Error(
            "Backend validation error. Wishlist API có thể chưa sẵn sàng."
          );
        }

        throw new Error(
          `Expected JSON response but got: ${contentType || "unknown"}`
        );
      }

      const result = await response.json();
      console.log("🔍 Response JSON:", result);

      if (!response.ok) {
        console.error("❌ HTTP Error:", { status: response.status, result });
        throw new Error(
          result.message || `HTTP error! status: ${response.status}`
        );
      }

      if (result.success === false) {
        console.error("❌ API Error:", result);
        throw new Error(result.message || "Request failed");
      }

      return result;
    } catch (error) {
      if (error instanceof SyntaxError) {
        console.error("❌ JSON parse error:", error);
        throw new Error("Invalid JSON response from server");
      }
      throw error;
    }
  }

  // Get all wishlists
  async getWishlists() {
    try {
      console.log("📋 Getting wishlists...");

      const headers = this.getAuthHeaders();
      console.log("🔑 Auth headers:", {
        hasToken: !!headers.Authorization,
        tokenPreview: headers.Authorization
          ? headers.Authorization.substring(0, 20) + "..."
          : "none",
      });

      const response = await fetch(`${this.baseURL}/api/wishlist`, {
        method: "GET",
        headers,
      });

      const result = await this.handleResponse(response);
      console.log("✅ Wishlists retrieved:", result.data);

      return result.data || [];
    } catch (error) {
      console.error("❌ Get wishlists error:", error);
      throw error;
    }
  }

  // Get specific wishlist
  async getWishlist(wishlistId) {
    try {
      console.log("📖 Getting wishlist:", wishlistId);

      const response = await fetch(
        `${this.baseURL}/api/wishlist/${wishlistId}`,
        {
          method: "GET",
          headers: this.getAuthHeaders(),
        }
      );

      const result = await this.handleResponse(response);
      console.log("✅ Wishlist retrieved:", result.data);

      return result.data;
    } catch (error) {
      console.error("❌ Get wishlist error:", error);
      throw error;
    }
  }

  // Get default wishlist
  async getDefaultWishlist() {
    try {
      console.log("⭐ Getting default wishlist...");

      const response = await fetch(`${this.baseURL}/api/wishlist/default`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      });

      const result = await this.handleResponse(response);
      console.log("✅ Default wishlist retrieved:", result.data);

      return result.data;
    } catch (error) {
      console.error("❌ Get default wishlist error:", error);
      throw error;
    }
  }

  // Create new wishlist
  async createWishlist(wishlistData) {
    try {
      console.log("➕ Creating wishlist:", wishlistData);

      const response = await fetch(`${this.baseURL}/api/wishlist`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(wishlistData),
      });

      const result = await this.handleResponse(response);
      console.log("✅ Wishlist created:", result.data);

      return result.data;
    } catch (error) {
      console.error("❌ Create wishlist error:", error);
      throw error;
    }
  }

  // Update wishlist
  async updateWishlist(wishlistId, updateData) {
    try {
      console.log("✏️ Updating wishlist:", wishlistId, updateData);

      const response = await fetch(
        `${this.baseURL}/api/wishlist/${wishlistId}`,
        {
          method: "PUT",
          headers: this.getAuthHeaders(),
          body: JSON.stringify(updateData),
        }
      );

      const result = await this.handleResponse(response);
      console.log("✅ Wishlist updated:", result.data);

      return result.data;
    } catch (error) {
      console.error("❌ Update wishlist error:", error);
      throw error;
    }
  }

  // Delete wishlist
  async deleteWishlist(wishlistId) {
    try {
      console.log("🗑️ Deleting wishlist:", wishlistId);

      const response = await fetch(
        `${this.baseURL}/api/wishlist/${wishlistId}`,
        {
          method: "DELETE",
          headers: this.getAuthHeaders(),
        }
      );

      const result = await this.handleResponse(response);
      console.log("✅ Wishlist deleted");

      return result;
    } catch (error) {
      console.error("❌ Delete wishlist error:", error);
      throw error;
    }
  }

  // Add product to wishlist
  async addToWishlist(productId, wishlistId = null, notes = "") {
    try {
      console.log("➕ Adding to wishlist:", { productId, wishlistId, notes });

      const payload = { productId };
      // Only add wishlistId if it's provided and not null
      if (wishlistId && wishlistId !== null) {
        payload.wishlistId = wishlistId;
      }
      if (notes && notes.trim()) {
        payload.notes = notes.trim();
      }

      const response = await fetch(`${this.baseURL}/api/wishlist/items`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await this.handleResponse(response);
      console.log("✅ Added to wishlist:", result.data);

      return result.data;
    } catch (error) {
      console.error("❌ Add to wishlist error:", error);
      throw error;
    }
  }

  // Remove product from wishlist
  async removeFromWishlist(wishlistItemId) {
    try {
      console.log("🗑️ Removing from wishlist:", wishlistItemId);

      const response = await fetch(`${this.baseURL}/api/wishlist/items`, {
        method: "DELETE",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ wishlistItemId }),
      });

      const result = await this.handleResponse(response);
      console.log("✅ Removed from wishlist");

      return result;
    } catch (error) {
      console.error("❌ Remove from wishlist error:", error);
      throw error;
    }
  }

  // Move item to cart
  async moveToCart(wishlistItemId, quantity = 1) {
    try {
      console.log("🛒 Moving to cart:", { wishlistItemId, quantity });

      const response = await fetch(
        `${this.baseURL}/api/wishlist/items/${wishlistItemId}/move-to-cart?quantity=${quantity}`,
        {
          method: "POST",
          headers: this.getAuthHeaders(),
        }
      );

      const result = await this.handleResponse(response);
      console.log("✅ Moved to cart");

      return result;
    } catch (error) {
      console.error("❌ Move to cart error:", error);
      throw error;
    }
  }

  // Move all items to cart
  async moveAllToCart(wishlistId) {
    try {
      console.log("🛒 Moving all to cart:", wishlistId);

      const response = await fetch(
        `${this.baseURL}/api/wishlist/${wishlistId}/move-all-to-cart`,
        {
          method: "POST",
          headers: this.getAuthHeaders(),
        }
      );

      const result = await this.handleResponse(response);
      console.log("✅ All items moved to cart");

      return result;
    } catch (error) {
      console.error("❌ Move all to cart error:", error);
      throw error;
    }
  }

  // Bulk add items
  async bulkAdd(wishlistId, items) {
    try {
      console.log("📦 Bulk adding items:", { wishlistId, items });

      const response = await fetch(`${this.baseURL}/api/wishlist/bulk/add`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ wishlistId, items }),
      });

      const result = await this.handleResponse(response);
      console.log("✅ Bulk add completed:", result.data);

      return result.data;
    } catch (error) {
      console.error("❌ Bulk add error:", error);
      throw error;
    }
  }

  // Bulk remove items
  async bulkRemove(wishlistItemIds) {
    try {
      console.log("🗑️ Bulk removing items:", wishlistItemIds);

      const response = await fetch(`${this.baseURL}/api/wishlist/bulk/remove`, {
        method: "DELETE",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ wishlistItemIds }),
      });

      const result = await this.handleResponse(response);
      console.log("✅ Bulk remove completed");

      return result;
    } catch (error) {
      console.error("❌ Bulk remove error:", error);
      throw error;
    }
  }

  // Share wishlist
  async shareWishlist(wishlistId) {
    try {
      console.log("🔗 Sharing wishlist:", wishlistId);

      const response = await fetch(
        `${this.baseURL}/api/wishlist/${wishlistId}/share`,
        {
          method: "POST",
          headers: this.getAuthHeaders(),
        }
      );

      const result = await this.handleResponse(response);
      console.log("✅ Wishlist shared:", result.data);

      return result.data; // Share URL
    } catch (error) {
      console.error("❌ Share wishlist error:", error);
      throw error;
    }
  }

  // Get shared wishlist (public endpoint)
  async getSharedWishlist(shareToken) {
    try {
      console.log("👁️ Getting shared wishlist:", shareToken);

      const response = await fetch(
        `${this.baseURL}/api/wishlist/shared/${shareToken}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );

      const result = await this.handleResponse(response);
      console.log("✅ Shared wishlist retrieved:", result.data);

      return result.data;
    } catch (error) {
      console.error("❌ Get shared wishlist error:", error);
      throw error;
    }
  }

  // Set privacy
  async setPrivacy(wishlistId, isPublic) {
    try {
      console.log("🔐 Setting privacy:", { wishlistId, isPublic });

      const response = await fetch(
        `${this.baseURL}/api/wishlist/${wishlistId}/privacy?isPublic=${isPublic}`,
        {
          method: "PATCH",
          headers: this.getAuthHeaders(),
        }
      );

      const result = await this.handleResponse(response);
      console.log("✅ Privacy updated");

      return result;
    } catch (error) {
      console.error("❌ Set privacy error:", error);
      throw error;
    }
  }
}

export const wishlistService = new WishlistService();
export default wishlistService;
