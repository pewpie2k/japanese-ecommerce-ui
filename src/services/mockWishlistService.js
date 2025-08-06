// services/mockWishlistService.js - Mock Wishlist Service cho development
class MockWishlistService {
  constructor() {
    this.baseURL = "http://localhost:5273";
    this.mockData = this.initMockData();
  }

  initMockData() {
    // Initialize mock data if not exists
    const stored = localStorage.getItem("mock_wishlists");
    if (stored) {
      return JSON.parse(stored);
    }

    const defaultData = {
      wishlists: [
        {
          id: 1,
          name: "Yêu thích",
          description: "Danh sách yêu thích mặc định",
          isDefault: true,
          isPublic: false,
          itemCount: 0,
          totalValue: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          items: [],
          shareToken: null,
        },
      ],
      nextId: 2,
      nextItemId: 1,
    };

    localStorage.setItem("mock_wishlists", JSON.stringify(defaultData));
    return defaultData;
  }

  saveMockData() {
    localStorage.setItem("mock_wishlists", JSON.stringify(this.mockData));
  }

  // Get authorization headers
  getAuthHeaders() {
    const token = localStorage.getItem("auth_token");
    return {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    };
  }

  // Mock delay to simulate network
  async mockDelay(ms = 300) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // Get all wishlists
  async getWishlists() {
    try {
      console.log("📋 [MOCK] Getting wishlists...");
      await this.mockDelay();

      console.log("✅ [MOCK] Wishlists retrieved:", this.mockData.wishlists);
      return this.mockData.wishlists;
    } catch (error) {
      console.error("❌ [MOCK] Get wishlists error:", error);
      throw error;
    }
  }

  // Get specific wishlist
  async getWishlist(wishlistId) {
    try {
      console.log("📖 [MOCK] Getting wishlist:", wishlistId);
      await this.mockDelay();

      const wishlist = this.mockData.wishlists.find(
        (w) => w.id === parseInt(wishlistId)
      );
      if (!wishlist) {
        throw new Error("Wishlist not found");
      }

      console.log("✅ [MOCK] Wishlist retrieved:", wishlist);
      return wishlist;
    } catch (error) {
      console.error("❌ [MOCK] Get wishlist error:", error);
      throw error;
    }
  }

  // Get default wishlist
  async getDefaultWishlist() {
    try {
      console.log("⭐ [MOCK] Getting default wishlist...");
      await this.mockDelay();

      const defaultWishlist = this.mockData.wishlists.find((w) => w.isDefault);
      if (!defaultWishlist) {
        throw new Error("Default wishlist not found");
      }

      console.log("✅ [MOCK] Default wishlist retrieved:", defaultWishlist);
      return defaultWishlist;
    } catch (error) {
      console.error("❌ [MOCK] Get default wishlist error:", error);
      throw error;
    }
  }

  // Add product to wishlist
  async addToWishlist(productId, wishlistId = null, notes = "") {
    try {
      console.log("➕ [MOCK] Adding to wishlist:", {
        productId,
        wishlistId,
        notes,
      });
      await this.mockDelay();

      // Find target wishlist (default if not specified)
      let targetWishlist;
      if (wishlistId) {
        targetWishlist = this.mockData.wishlists.find(
          (w) => w.id === parseInt(wishlistId)
        );
      } else {
        targetWishlist = this.mockData.wishlists.find((w) => w.isDefault);
      }

      if (!targetWishlist) {
        throw new Error("Wishlist not found");
      }

      // Check if product already exists
      const existingItem = targetWishlist.items.find(
        (item) => item.productId === parseInt(productId)
      );
      if (existingItem) {
        throw new Error("Product already exists in wishlist");
      }

      // Create new item
      const newItem = {
        id: this.mockData.nextItemId++,
        productId: parseInt(productId),
        product: {
          id: parseInt(productId),
          name: `Mock Product ${productId}`,
          slug: `mock-product-${productId}`,
          mainImage: `https://via.placeholder.com/300x200?text=Product+${productId}`,
          price: Math.floor(Math.random() * 500000) + 100000,
          originalPrice: null,
          isInStock: true,
          isOnSale: Math.random() > 0.7,
          brand: {
            id: 1,
            name: "Mock Brand",
            slug: "mock-brand",
          },
        },
        addedAt: new Date().toISOString(),
        notes: notes || "",
      };

      // Add to wishlist
      targetWishlist.items.push(newItem);
      targetWishlist.itemCount = targetWishlist.items.length;
      targetWishlist.totalValue = targetWishlist.items.reduce(
        (sum, item) => sum + item.product.price,
        0
      );
      targetWishlist.updatedAt = new Date().toISOString();

      this.saveMockData();

      console.log("✅ [MOCK] Added to wishlist:", newItem);
      return targetWishlist;
    } catch (error) {
      console.error("❌ [MOCK] Add to wishlist error:", error);
      throw error;
    }
  }

  // Remove product from wishlist
  async removeFromWishlist(wishlistItemId) {
    try {
      console.log("🗑️ [MOCK] Removing from wishlist:", wishlistItemId);
      await this.mockDelay();

      // Find wishlist containing the item
      let targetWishlist = null;
      let itemIndex = -1;

      for (const wishlist of this.mockData.wishlists) {
        itemIndex = wishlist.items.findIndex(
          (item) => item.id === parseInt(wishlistItemId)
        );
        if (itemIndex !== -1) {
          targetWishlist = wishlist;
          break;
        }
      }

      if (!targetWishlist || itemIndex === -1) {
        throw new Error("Wishlist item not found");
      }

      // Remove item
      targetWishlist.items.splice(itemIndex, 1);
      targetWishlist.itemCount = targetWishlist.items.length;
      targetWishlist.totalValue = targetWishlist.items.reduce(
        (sum, item) => sum + item.product.price,
        0
      );
      targetWishlist.updatedAt = new Date().toISOString();

      this.saveMockData();

      console.log("✅ [MOCK] Removed from wishlist");
      return true;
    } catch (error) {
      console.error("❌ [MOCK] Remove from wishlist error:", error);
      throw error;
    }
  }

  // Move item to cart
  async moveToCart(wishlistItemId, quantity = 1) {
    try {
      console.log("🛒 [MOCK] Moving to cart:", { wishlistItemId, quantity });
      await this.mockDelay();

      // For mock, just remove from wishlist
      await this.removeFromWishlist(wishlistItemId);

      console.log("✅ [MOCK] Moved to cart (removed from wishlist)");
      return true;
    } catch (error) {
      console.error("❌ [MOCK] Move to cart error:", error);
      throw error;
    }
  }

  // Move all items to cart
  async moveAllToCart(wishlistId) {
    try {
      console.log("🛒 [MOCK] Moving all to cart:", wishlistId);
      await this.mockDelay();

      const wishlist = this.mockData.wishlists.find(
        (w) => w.id === parseInt(wishlistId)
      );
      if (!wishlist) {
        throw new Error("Wishlist not found");
      }

      // Clear all items
      wishlist.items = [];
      wishlist.itemCount = 0;
      wishlist.totalValue = 0;
      wishlist.updatedAt = new Date().toISOString();

      this.saveMockData();

      console.log("✅ [MOCK] Moved all to cart");
      return true;
    } catch (error) {
      console.error("❌ [MOCK] Move all to cart error:", error);
      throw error;
    }
  }

  // Create new wishlist
  async createWishlist(wishlistData) {
    try {
      console.log("➕ [MOCK] Creating wishlist:", wishlistData);
      await this.mockDelay();

      const newWishlist = {
        id: this.mockData.nextId++,
        name: wishlistData.name,
        description: wishlistData.description || "",
        isDefault: false,
        isPublic: wishlistData.isPublic || false,
        itemCount: 0,
        totalValue: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        items: [],
        shareToken: null,
      };

      this.mockData.wishlists.push(newWishlist);
      this.saveMockData();

      console.log("✅ [MOCK] Wishlist created:", newWishlist);
      return newWishlist;
    } catch (error) {
      console.error("❌ [MOCK] Create wishlist error:", error);
      throw error;
    }
  }

  // Share wishlist
  async shareWishlist(wishlistId) {
    try {
      console.log("🔗 [MOCK] Sharing wishlist:", wishlistId);
      await this.mockDelay();

      const wishlist = this.mockData.wishlists.find(
        (w) => w.id === parseInt(wishlistId)
      );
      if (!wishlist) {
        throw new Error("Wishlist not found");
      }

      if (!wishlist.isPublic) {
        throw new Error("Only public wishlists can be shared");
      }

      const shareToken = `SHARE_${Date.now()}_${Math.random()
        .toString(36)
        .substring(2)}`;
      wishlist.shareToken = shareToken;
      this.saveMockData();

      const shareUrl = `${window.location.origin}/wishlist/shared/${shareToken}`;
      console.log("✅ [MOCK] Wishlist shared:", shareUrl);
      return shareUrl;
    } catch (error) {
      console.error("❌ [MOCK] Share wishlist error:", error);
      throw error;
    }
  }
}

export const mockWishlistService = new MockWishlistService();
