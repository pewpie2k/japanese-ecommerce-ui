// services/index.js - Complete API Services
// Updated to match backend API documentation
// API Base URL: http://localhost:5273/api
// All authentication endpoints under /api/auth/*
import apiClient from "./api.js";

// User API Services
export const userService = {
  // ✅ Login with real API
  login: async (credentials) => {
    try {
      console.log("🔐 userService.login: Attempting login with:", {
        email: credentials.email,
      });

      const response = await apiClient.post("/auth/login", {
        email: credentials.email,
        password: credentials.password,
        rememberMe: credentials.rememberMe || false,
      });

      console.log("✅ userService.login: Login successful:", response);

      // Store token in localStorage for future requests
      if (response.data?.token) {
        localStorage.setItem("auth_token", response.data.token);
        localStorage.setItem("refresh_token", response.data.refreshToken);
        localStorage.setItem("user_data", JSON.stringify(response.data.user));
        localStorage.setItem("token_expires_at", response.data.expiresAt);
      }

      return {
        user: response.data?.user || null,
        token: response.data?.token || null,
        refreshToken: response.data?.refreshToken || null,
        expiresAt: response.data?.expiresAt || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ userService.login: Error:", error);
      throw error;
    }
  },

  // ✅ Register with real API (simplified - only required fields)
  register: async (userData) => {
    try {
      console.log("📝 userService.register: Attempting registration", userData);

      const payload = {
        email: userData.email,
        password: userData.password,
        confirmPassword: userData.confirmPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
      };

      // Add optional fields if provided
      if (userData.phoneNumber) payload.phoneNumber = userData.phoneNumber;
      if (userData.dateOfBirth) payload.dateOfBirth = userData.dateOfBirth;
      if (userData.gender) payload.gender = userData.gender;
      if (userData.preferredLanguage)
        payload.preferredLanguage = userData.preferredLanguage;
      if (userData.acceptTerms !== undefined)
        payload.acceptTerms = userData.acceptTerms;
      if (userData.emailNotifications !== undefined)
        payload.emailNotifications = userData.emailNotifications;
      if (userData.smsNotifications !== undefined)
        payload.smsNotifications = userData.smsNotifications;

      const response = await apiClient.post("/auth/register", payload);

      console.log(
        "✅ userService.register: Registration successful:",
        response
      );

      // Store token if registration returns it
      if (response.data?.token) {
        localStorage.setItem("auth_token", response.data.token);
        localStorage.setItem("refresh_token", response.data.refreshToken);
        localStorage.setItem("user_data", JSON.stringify(response.data.user));
        localStorage.setItem("token_expires_at", response.data.expiresAt);
      }

      return {
        success: true,
        user: response.data?.user || response.user || null,
        token: response.data?.token || response.token || null,
        refreshToken:
          response.data?.refreshToken || response.refreshToken || null,
        expiresAt: response.data?.expiresAt || response.expiresAt || null,
        message: response.message || "Đăng ký thành công!",
      };
    } catch (error) {
      console.error("❌ userService.register: Error:", error);
      throw error;
    }
  },

  // ✅ Get Current User Info (GET /api/auth/me)
  getCurrentUser: async () => {
    try {
      const response = await apiClient.get("/auth/me");

      // Update stored user data
      if (response.data) {
        localStorage.setItem("user_data", JSON.stringify(response.data));
      }

      return {
        user: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error fetching current user:", error);
      throw error;
    }
  },

  // ✅ Check Authentication Status (GET /api/auth/check)
  checkAuthStatus: async () => {
    try {
      const response = await apiClient.get("/auth/check");
      return {
        isAuthenticated: response.data?.isAuthenticated || false,
        user: response.data?.user || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error checking auth status:", error);
      throw error;
    }
  },

  // ✅ Logout with refresh token
  logout: async () => {
    try {
      const refreshToken = localStorage.getItem("refresh_token");
      if (refreshToken) {
        await apiClient.post("/auth/logout", {
          refreshToken: refreshToken,
        });
      }
    } catch (error) {
      console.warn("Logout API call failed:", error);
    } finally {
      // Always clear local storage
      localStorage.removeItem("auth_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user_data");
      localStorage.removeItem("token_expires_at");
    }
  },

  // ✅ Refresh Token (POST /api/auth/refresh-token)
  refreshToken: async () => {
    try {
      const refreshToken = localStorage.getItem("refresh_token");
      const accessToken = localStorage.getItem("auth_token");

      if (!refreshToken || !accessToken) {
        throw new Error("No refresh token or access token available");
      }

      const response = await apiClient.post("/auth/refresh-token", {
        accessToken: accessToken,
        refreshToken: refreshToken,
      });

      if (response.data?.token) {
        localStorage.setItem("auth_token", response.data.token);
        localStorage.setItem("refresh_token", response.data.refreshToken);
        localStorage.setItem("token_expires_at", response.data.expiresAt);
      }

      return {
        token: response.data?.token || null,
        refreshToken: response.data?.refreshToken || null,
        expiresAt: response.data?.expiresAt || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error refreshing token:", error);
      // Clear tokens if refresh fails
      localStorage.removeItem("auth_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user_data");
      localStorage.removeItem("token_expires_at");
      throw error;
    }
  },

  // ✅ Revoke Specific Token (POST /api/auth/revoke-token)
  revokeToken: async (refreshToken) => {
    try {
      const tokenToRevoke =
        refreshToken || localStorage.getItem("refresh_token");

      const response = await apiClient.post("/auth/revoke-token", {
        refreshToken: tokenToRevoke,
      });

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error revoking token:", error);
      throw error;
    }
  },

  // ✅ Revoke All Tokens (POST /api/auth/revoke-all-tokens)
  revokeAllTokens: async () => {
    try {
      const response = await apiClient.post("/auth/revoke-all-tokens");

      // Clear local storage after revoking all tokens
      localStorage.removeItem("auth_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user_data");
      localStorage.removeItem("token_expires_at");

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error revoking all tokens:", error);
      throw error;
    }
  },

  // ✅ Change Password (POST /api/auth/change-password)
  changePassword: async (passwordData) => {
    try {
      const response = await apiClient.post("/auth/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
        confirmPassword: passwordData.confirmPassword,
      });

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error changing password:", error);
      throw error;
    }
  },

  // ✅ Forgot Password (POST /api/auth/forgot-password)
  forgotPassword: async (email) => {
    try {
      const response = await apiClient.post("/auth/forgot-password", {
        email: email,
      });

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error sending forgot password email:", error);
      throw error;
    }
  },

  // ✅ Reset Password (POST /api/auth/reset-password)
  resetPassword: async (resetData) => {
    try {
      const response = await apiClient.post("/auth/reset-password", {
        email: resetData.email,
        token: resetData.token,
        newPassword: resetData.newPassword,
        confirmPassword: resetData.confirmPassword,
      });

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error resetting password:", error);
      throw error;
    }
  },

  // ✅ Verify Email (POST /api/auth/verify-email)
  verifyEmail: async (verificationData) => {
    try {
      const response = await apiClient.post("/auth/verify-email", {
        email: verificationData.email,
        token: verificationData.token,
      });

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error verifying email:", error);
      throw error;
    }
  },

  // ✅ Resend Email Verification (POST /api/auth/resend-email-verification)
  resendEmailVerification: async (email) => {
    try {
      const response = await apiClient.post(
        "/auth/resend-email-verification",
        email
      );

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error resending email verification:", error);
      throw error;
    }
  },

  // Helper Functions
  // Check if user is logged in
  isLoggedIn: () => {
    const token = localStorage.getItem("auth_token");
    const userData = localStorage.getItem("user_data");
    const expiresAt = localStorage.getItem("token_expires_at");

    if (!token || !userData) {
      return false;
    }

    // Check if token is expired
    if (expiresAt) {
      const expirationTime = new Date(expiresAt).getTime();
      const currentTime = new Date().getTime();

      if (currentTime >= expirationTime) {
        // Token expired, clear storage
        localStorage.removeItem("auth_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user_data");
        localStorage.removeItem("token_expires_at");
        return false;
      }
    }

    return true;
  },

  // Get stored user data
  getStoredUser: () => {
    try {
      const userData = localStorage.getItem("user_data");
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error("Error parsing stored user data:", error);
      return null;
    }
  },

  // Get stored token
  getStoredToken: () => {
    return localStorage.getItem("auth_token");
  },

  // Legacy aliases for backward compatibility
  getProfile: async () => {
    return await userService.getCurrentUser();
  },

  updateProfile: async (userData) => {
    try {
      console.log("🔄 userService.updateProfile: Updating profile with:", userData);
      const response = await apiClient.put("/user/profile", userData);
      console.log("✅ userService.updateProfile: Success:", response);
      
      // Update stored user data
      if (response.data) {
        localStorage.setItem("user_data", JSON.stringify(response.data));
      }

      return {
        user: response.data || null,
        success: response.success,
        message: response.message || "Cập nhật thông tin thành công",
      };
    } catch (error) {
      console.error("❌ userService.updateProfile: Error:", error);
      throw error;
    }
  },

  // Get user statistics
  getUserStats: async () => {
    try {
      const response = await apiClient.get("/user/stats");
      return {
        stats: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ userService.getUserStats: Error:", error);
      throw error;
    }
  },

  // Get user activities/audit log
  getUserActivities: async (params = {}) => {
    try {
      const response = await apiClient.get("/user/activities", {
        page: params.page || 1,
        pageSize: params.pageSize || 20,
        ...params,
      });
      return {
        activities: response.data || [],
        pagination: response.pagination || {},
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ userService.getUserActivities: Error:", error);
      // Return mock data for now if API not implemented
      return {
        activities: [
          {
            id: 1,
            activityType: "Login",
            description: "Đăng nhập hệ thống",
            ipAddress: "192.168.1.1",
            createdAt: new Date().toISOString(),
          },
          {
            id: 2,
            activityType: "ChangePassword",
            description: "Thay đổi mật khẩu",
            ipAddress: "192.168.1.1",
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ],
        success: true,
        message: "Activities loaded (mock data)",
      };
    }
  },
};

// Product API Services
export const productService = {
  // Get all products with pagination and filters
  getProducts: async (params = {}) => {
    try {
      console.log(
        "🔍 productService.getProducts: Calling API with params:",
        params
      );
      const response = await apiClient.get("/product", params);
      console.log("✅ productService.getProducts: Got response:", response);

      return {
        products: response.data || [],
        pagination: response.pagination || {},
        totalCount: response.totalCount || 0,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ productService.getProducts: Error:", error);
      throw error;
    }
  },

  // Get single product by ID
  getProductById: async (id) => {
    try {
      console.log(`🔍 productService.getProductById: Fetching product ${id}`);
      const response = await apiClient.get(`/product/${id}`);
      console.log("✅ productService.getProductById: Got response:", response);

      return {
        product: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ productService.getProductById: Error fetching product ${id}:`,
        error
      );
      throw error;
    }
  },

  // Get featured products
  getFeaturedProducts: async (params = {}) => {
    try {
      const response = await apiClient.get("/product", {
        isFeatured: true,
        pageSize: params.pageSize || 10,
        page: params.page || 1,
        ...params,
      });

      return {
        products: response.data || [],
        pagination: response.pagination || {},
        totalCount: response.totalCount || 0,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ productService.getFeaturedProducts: Error:", error);
      throw error;
    }
  },

  // Get products by category
  getProductsByCategory: async (categorySlug, params = {}) => {
    try {
      const response = await apiClient.get("/product", {
        category: categorySlug,
        page: params.page || 1,
        pageSize: params.pageSize || 12,
        sortBy: params.sortBy || "name",
        sortOrder: params.sortOrder || "asc",
        ...params,
      });

      return {
        products: response.data || [],
        pagination: response.pagination || {},
        totalCount: response.totalCount || 0,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ productService.getProductsByCategory: Error fetching products for category ${categorySlug}:`,
        error
      );
      throw error;
    }
  },

  // Get new products
  getNewProducts: async (params = {}) => {
    try {
      const response = await apiClient.get("/product", {
        isNew: true,
        pageSize: params.pageSize || 10,
        page: params.page || 1,
        sortBy: "createdAt",
        sortOrder: "desc",
        ...params,
      });

      return {
        products: response.data || [],
        pagination: response.pagination || {},
        totalCount: response.totalCount || 0,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ productService.getNewProducts: Error:", error);
      throw error;
    }
  },

  // Get bestseller products
  getBestsellerProducts: async (params = {}) => {
    try {
      const response = await apiClient.get("/product", {
        isBestseller: true,
        pageSize: params.pageSize || 10,
        page: params.page || 1,
        sortBy: "salesCount",
        sortOrder: "desc",
        ...params,
      });

      return {
        products: response.data || [],
        pagination: response.pagination || {},
        totalCount: response.totalCount || 0,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ productService.getBestsellerProducts: Error:", error);
      throw error;
    }
  },

  // Get sale products
  getSaleProducts: async (params = {}) => {
    try {
      const response = await apiClient.get("/product", {
        onSale: true,
        pageSize: params.pageSize || 10,
        page: params.page || 1,
        sortBy: "discountPercent",
        sortOrder: "desc",
        ...params,
      });

      return {
        products: response.data || [],
        pagination: response.pagination || {},
        totalCount: response.totalCount || 0,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ productService.getSaleProducts: Error:", error);
      throw error;
    }
  },

  // Search products
  searchProducts: async (query, params = {}) => {
    try {
      console.log(`🔍 productService.searchProducts: Searching for "${query}"`);
      const response = await apiClient.get("/product", {
        search: query,
        page: params.page || 1,
        pageSize: params.pageSize || 12,
        sortBy: params.sortBy || "relevance",
        sortOrder: params.sortOrder || "desc",
        ...params,
      });

      return {
        products: response.data || [],
        pagination: response.pagination || {},
        totalCount: response.totalCount || 0,
        success: response.success,
        message: response.message,
        query: query,
      };
    } catch (error) {
      console.error(
        `❌ productService.searchProducts: Error searching products with query "${query}":`,
        error
      );
      throw error;
    }
  },

  // Get product reviews
  getProductReviews: async (productId, params = {}) => {
    try {
      const response = await apiClient.get(`/product/${productId}/reviews`, {
        page: params.page || 1,
        pageSize: params.pageSize || 10,
        sortBy: params.sortBy || "createdAt",
        sortOrder: params.sortOrder || "desc",
        ...params,
      });

      return {
        reviews: response.data || [],
        pagination: response.pagination || {},
        totalCount: response.totalCount || 0,
        averageRating: response.averageRating || 0,
        ratingDistribution: response.ratingDistribution || {},
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ productService.getProductReviews: Error fetching reviews for product ${productId}:`,
        error
      );
      throw error;
    }
  },

  // Add product review
  addProductReview: async (productId, reviewData) => {
    try {
      const response = await apiClient.post(`/product/${productId}/reviews`, {
        rating: reviewData.rating,
        title: reviewData.title,
        comment: reviewData.comment,
        images: reviewData.images || [],
      });

      return {
        review: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ productService.addProductReview: Error adding review for product ${productId}:`,
        error
      );
      throw error;
    }
  },
};

// Category API Services
export const categoryService = {
  // Get all categories
  getCategories: async (params = {}) => {
    try {
      console.log("🔍 categoryService.getCategories: Calling API...");
      const response = await apiClient.get("/category", {
        includeProductCount: params.includeProductCount || false,
        parentOnly: params.parentOnly || false,
        ...params,
      });
      console.log("✅ categoryService.getCategories: Got response:", response);

      return {
        categories: response.data || [],
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ categoryService.getCategories: Error:", error);
      throw error;
    }
  },

  // Get category by slug
  getCategoryBySlug: async (slug) => {
    try {
      console.log(
        `🔍 categoryService.getCategoryBySlug: Fetching category ${slug}`
      );
      const response = await apiClient.get(`/category/${slug}`);
      console.log(
        "✅ categoryService.getCategoryBySlug: Got response:",
        response
      );

      return {
        category: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ categoryService.getCategoryBySlug: Error fetching category ${slug}:`,
        error
      );
      throw error;
    }
  },

  // Get category by ID
  getCategoryById: async (id) => {
    try {
      const response = await apiClient.get(`/category/${id}`);

      return {
        category: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ categoryService.getCategoryById: Error fetching category ${id}:`,
        error
      );
      throw error;
    }
  },
};

// Brand API Services
export const brandService = {
  // Get all brands
  getBrands: async (params = {}) => {
    try {
      console.log("🔍 brandService.getBrands: Calling API...");
      const response = await apiClient.get("/brand", {
        includeProductCount: params.includeProductCount || false,
        ...params,
      });
      console.log("✅ brandService.getBrands: Got response:", response);

      return {
        brands: response.data || [],
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ brandService.getBrands: Error:", error);
      throw error;
    }
  },

  // Get brand by slug
  getBrandBySlug: async (slug) => {
    try {
      const response = await apiClient.get(`/brand/${slug}`);

      return {
        brand: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ brandService.getBrandBySlug: Error fetching brand ${slug}:`,
        error
      );
      throw error;
    }
  },

  // Get brand by ID
  getBrandById: async (id) => {
    try {
      const response = await apiClient.get(`/brand/${id}`);

      return {
        brand: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ brandService.getBrandById: Error fetching brand ${id}:`,
        error
      );
      throw error;
    }
  },
};

// Wishlist API Services
export const wishlistService = {
  // Get user wishlist
  getWishlist: async (params = {}) => {
    try {
      const response = await apiClient.get("/user/wishlist", {
        page: params.page || 1,
        pageSize: params.pageSize || 20,
        ...params,
      });

      return {
        items: response.data || [],
        pagination: response.pagination || {},
        totalCount: response.totalCount || 0,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ wishlistService.getWishlist: Error:", error);
      throw error;
    }
  },

  // Add to wishlist
  addToWishlist: async (productId) => {
    try {
      const response = await apiClient.post("/user/wishlist", {
        productId: productId,
      });

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ wishlistService.addToWishlist: Error adding product ${productId}:`,
        error
      );
      throw error;
    }
  },

  // Remove from wishlist
  removeFromWishlist: async (productId) => {
    try {
      const response = await apiClient.delete(`/user/wishlist/${productId}`);

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ wishlistService.removeFromWishlist: Error removing product ${productId}:`,
        error
      );
      throw error;
    }
  },

  // Check if product is in wishlist
  isInWishlist: async (productId) => {
    try {
      const response = await apiClient.get(`/user/wishlist/${productId}`);

      return {
        isInWishlist: response.data?.isInWishlist || false,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ wishlistService.isInWishlist: Error checking product ${productId}:`,
        error
      );
      return { isInWishlist: false, success: false };
    }
  },
};

// Order API Services
export const orderService = {
  // Get user orders
  getOrders: async (params = {}) => {
    try {
      const response = await apiClient.get("/order", {
        page: params.page || 1,
        pageSize: params.pageSize || 10,
        status: params.status,
        sortBy: params.sortBy || "createdAt",
        sortOrder: params.sortOrder || "desc",
        ...params,
      });

      return {
        orders: response.data || [],
        pagination: response.pagination || {},
        totalCount: response.totalCount || 0,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ orderService.getOrders: Error:", error);
      throw error;
    }
  },

  // Create new order
  createOrder: async (orderData) => {
    try {
      const response = await apiClient.post("/order", {
        items: orderData.items,
        shippingAddress: orderData.shippingAddress,
        billingAddress: orderData.billingAddress,
        paymentMethod: orderData.paymentMethod,
        notes: orderData.notes,
        couponCode: orderData.couponCode,
      });

      return {
        order: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ orderService.createOrder: Error:", error);
      throw error;
    }
  },

  // Get order by ID
  getOrderById: async (id) => {
    try {
      const response = await apiClient.get(`/order/${id}`);

      return {
        order: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ orderService.getOrderById: Error fetching order ${id}:`,
        error
      );
      throw error;
    }
  },

  // Cancel order
  cancelOrder: async (orderId, reason) => {
    try {
      const response = await apiClient.post(`/order/${orderId}/cancel`, {
        reason: reason,
      });

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ orderService.cancelOrder: Error canceling order ${orderId}:`,
        error
      );
      throw error;
    }
  },

  // Get order tracking
  getOrderTracking: async (orderId) => {
    try {
      const response = await apiClient.get(`/order/${orderId}/tracking`);

      return {
        tracking: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ orderService.getOrderTracking: Error fetching tracking for order ${orderId}:`,
        error
      );
      throw error;
    }
  },
};

// Cart API Services
export const cartService = {
  // Get cart items
  getCart: async () => {
    try {
      const response = await apiClient.get("/cart");
      console.log("🛒 cartService.getCart: Raw API response:", response);
      
      return {
        items: response?.items || [],
        totalAmount: response?.totalAmount || 0,
        totalItems: response?.totalItems || 0,
        success: true, // API call was successful if we reach here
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
      console.log("🛒 cartService.addToCart: Request data:", itemData);
      const response = await apiClient.post("/cart", {
        productId: itemData.productId,
        quantity: itemData.quantity || 1,
        variantId: itemData.variantId || null,
      });
      
      console.log("🛒 cartService.addToCart: Raw API response:", response);

      return {
        item: response || null,
        success: true, // API call was successful if we reach here
        message: response?.message || "Thêm vào giỏ hàng thành công",
      };
    } catch (error) {
      console.error("❌ cartService.addToCart: Error:", error);
      return {
        item: null,
        success: false,
        message: error.message || "Không thể thêm vào giỏ hàng",
      };
    }
  },

  // Update cart item quantity
  updateCartItem: async (itemId, quantity) => {
    try {
      const response = await apiClient.put(`/cart/${itemId}`, {
        quantity: quantity,
      });

      return {
        item: response || null,
        success: true,
        message: response?.message || "Cập nhật giỏ hàng thành công",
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
      const response = await apiClient.delete(`/cart/${itemId}`);

      return {
        success: true,
        message: response?.message || "Xóa sản phẩm thành công",
      };
    } catch (error) {
      console.error(`❌ cartService.removeFromCart: Error removing item ${itemId}:`, error);
      return {
        success: false,
        message: error.message || "Không thể xóa sản phẩm",
      };
    }
  },

  // Clear cart
  clearCart: async () => {
    try {
      const response = await apiClient.delete("/cart");

      return {
        success: true,
        message: response?.message || "Xóa giỏ hàng thành công",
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
      const response = await apiClient.post("/cart/apply-coupon", {
        code: couponCode,
      });

      return {
        discount: response?.discount || 0,
        success: true,
        message: response?.message || "Áp dụng mã giảm giá thành công",
      };
    } catch (error) {
      console.error(`❌ cartService.applyCoupon: Error applying coupon ${couponCode}:`, error);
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
      const response = await apiClient.delete("/cart/coupon");

      return {
        success: true,
        message: response?.message || "Xóa mã giảm giá thành công",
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

// Address API Services
export const addressService = {
  // Get user addresses
  getAddresses: async () => {
    try {
      const response = await apiClient.get("/user/addresses");

      return {
        addresses: response.data || [],
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ addressService.getAddresses: Error:", error);
      throw error;
    }
  },

  // Add new address
  addAddress: async (addressData) => {
    try {
      const response = await apiClient.post("/user/addresses", addressData);

      return {
        address: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ addressService.addAddress: Error:", error);
      throw error;
    }
  },

  // Update address
  updateAddress: async (addressId, addressData) => {
    try {
      const response = await apiClient.put(
        `/user/addresses/${addressId}`,
        addressData
      );

      return {
        address: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ addressService.updateAddress: Error updating address ${addressId}:`,
        error
      );
      throw error;
    }
  },

  // Delete address
  deleteAddress: async (addressId) => {
    try {
      const response = await apiClient.delete(`/user/addresses/${addressId}`);

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ addressService.deleteAddress: Error deleting address ${addressId}:`,
        error
      );
      throw error;
    }
  },

  // Set default address
  setDefaultAddress: async (addressId) => {
    try {
      const response = await apiClient.post(
        `/user/addresses/${addressId}/set-default`
      );

      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ addressService.setDefaultAddress: Error setting default address ${addressId}:`,
        error
      );
      throw error;
    }
  },
};

// Coupon API Services
export const couponService = {
  // Get available coupons
  getAvailableCoupons: async () => {
    try {
      const response = await apiClient.get("/coupon/available");

      return {
        coupons: response.data || [],
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("❌ couponService.getAvailableCoupons: Error:", error);
      throw error;
    }
  },

  // Validate coupon
  validateCoupon: async (couponCode, orderData = {}) => {
    try {
      const response = await apiClient.post("/coupon/validate", {
        code: couponCode,
        orderTotal: orderData.total,
        items: orderData.items,
      });

      return {
        coupon: response.data || null,
        discount: response.discount || 0,
        isValid: response.isValid || false,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `❌ couponService.validateCoupon: Error validating coupon ${couponCode}:`,
        error
      );
      throw error;
    }
  },
};

// Analytics API Services (for admin/tracking)
export const analyticsService = {
  // Track page view
  trackPageView: async (pageData) => {
    try {
      await apiClient.post("/analytics/page-view", {
        page: pageData.page,
        title: pageData.title,
        referrer: pageData.referrer,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("❌ analyticsService.trackPageView: Error:", error);
      // Don't throw error for analytics to avoid breaking user experience
    }
  },

  // Track product view
  trackProductView: async (productId) => {
    try {
      await apiClient.post("/analytics/product-view", {
        productId: productId,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("❌ analyticsService.trackProductView: Error:", error);
    }
  },

  // Track search
  trackSearch: async (query, resultsCount = 0) => {
    try {
      await apiClient.post("/analytics/search", {
        query: query,
        resultsCount: resultsCount,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("❌ analyticsService.trackSearch: Error:", error);
    }
  },
};

// Export all services
export default {
  userService,
  productService,
  categoryService,
  brandService,
  cartService,
  wishlistService,
  orderService,
  addressService,
  couponService,
  analyticsService,
};
