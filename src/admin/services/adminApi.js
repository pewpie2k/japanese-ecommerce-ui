// Admin API Service - SakuraHome API Integration
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://localhost:8080/api";

// Create axios instance with interceptors
const adminApiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add token
adminApiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
adminApiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired, try refresh
      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (refreshToken) {
          const response = await axios.post(
            `${API_BASE_URL}/auth/refresh-token`,
            {
              refreshToken: refreshToken,
            }
          );

          if (response.data.success) {
            localStorage.setItem("adminToken", response.data.data.token);
            // Retry original request
            error.config.headers.Authorization = `Bearer ${response.data.data.token}`;
            return adminApiClient.request(error.config);
          }
        }
      } catch (refreshError) {
        console.error("Token refresh failed:", refreshError);
      }

      // Redirect to login if refresh fails
      localStorage.removeItem("adminToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("adminInfo");
      window.location.href = "/admin/login";
    }
    return Promise.reject(error);
  }
);

// =========================
// AUTHENTICATION SERVICES
// =========================

export const authService = {
  // Admin login
  async login(credentials) {
    try {
      const response = await adminApiClient.post("/auth/login", {
        email: credentials.email,
        password: credentials.password,
        rememberMe: true,
      });

      if (response.data.success) {
        const { token, refreshToken, user } = response.data.data;

        // Store tokens and user info
        localStorage.setItem("adminToken", token);
        localStorage.setItem("refreshToken", refreshToken);
        localStorage.setItem("adminInfo", JSON.stringify(user));

        return { success: true, user, token };
      }

      return { success: false, message: response.data.message };
    } catch (error) {
      console.error("Admin login error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Đăng nhập thất bại",
      };
    }
  },

  // Get current admin info
  async getCurrentAdmin() {
    try {
      const response = await adminApiClient.get("/auth/me");
      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error("Get current admin error:", error);
      return null;
    }
  },

  // Logout
  async logout() {
    try {
      await adminApiClient.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("adminInfo");
    }
  },

  // Check admin role
  checkAdminRole() {
    const adminInfo = JSON.parse(localStorage.getItem("adminInfo") || "{}");
    let role = adminInfo.role;
    // Ép kiểu về số nếu có thể
    if (typeof role === "string" && !isNaN(role)) {
      role = Number(role);
    }
    return (
      role === 2 ||
      role === 3 ||
      role === 4 ||
      role === "Staff" ||
      role === "Admin" ||
      role === "SuperAdmin"
    );
  },
  // Check if logged in
  isLoggedIn() {
    const token = localStorage.getItem("adminToken");
    const adminInfo = localStorage.getItem("adminInfo");
    return !!(token && adminInfo && this.checkAdminRole());
  },
};

// =========================
// DASHBOARD SERVICES
// =========================

export const dashboardService = {
  // Get dashboard overview
  async getOverview() {
    try {
      const response = await adminApiClient.get("/Admin/dashboard/overview");
      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error("Dashboard overview error:", error);
      throw error;
    }
  },

  // Get sales analytics
  async getSalesAnalytics(period = "30d") {
    try {
      const response = await adminApiClient.get(
        `/Admin/analytics/sales?period=${period}`
      );
      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error("Sales analytics error:", error);
      throw error;
    }
  },

  // Get top products
  async getTopProducts(limit = 10, period = "30d") {
    try {
      const response = await adminApiClient.get(
        `/Admin/analytics/top-products?limit=${limit}&period=${period}`
      );
      return response.data.success ? response.data.data : [];
    } catch (error) {
      console.error("Top products error:", error);
      return [];
    }
  },
};

// =========================
// USER MANAGEMENT SERVICES
// =========================

export const userService = {
  // Get users with filters
  async getUsers(filters = {}) {
    try {
      const params = new URLSearchParams({
        page: filters.page || 1,
        pageSize: filters.pageSize || 20,
        ...filters,
      });

      const response = await adminApiClient.get(`/Admin/users?${params}`);
      if (response.data.success && response.data.data) {
        // Trả về structure gọn cho frontend
        return {
          users: response.data.data.users || [],
          totalCount: response.data.data.totalCount || 0,
          page: response.data.data.page || 1,
          pageSize: response.data.data.pageSize || 20,
        };
      }
      return { users: [], totalCount: 0, page: 1, pageSize: 20 };
    } catch (error) {
      console.error("Get users error:", error);
      throw error;
    }
  },

  // Get user by ID
  async getUserById(userId) {
    try {
      const response = await adminApiClient.get(`/Admin/users/${userId}`);
      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error("Get user by ID error:", error);
      throw error;
    }
  },

  // Update user
  async updateUser(userId, userData) {
    try {
      const response = await adminApiClient.put(
        `/Admin/users/${userId}`,
        userData
      );
      return response.data;
    } catch (error) {
      console.error("Update user error:", error);
      throw error;
    }
  },

  // Toggle user status
  async toggleUserStatus(userId, status) {
    try {
      const response = await adminApiClient.patch(
        `/Admin/users/${userId}/status`,
        {
          status,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Toggle user status error:", error);
      throw error;
    }
  },

  // Get user statistics
  async getUserStats() {
    try {
      const response = await adminApiClient.get("/Admin/users/stats");
      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error("Get user stats error:", error);
      throw error;
    }
  },
};

// =========================
// PRODUCT MANAGEMENT SERVICES
// =========================

export const productService = {
  // Get products with filters
  async getProducts(filters = {}) {
    try {
      const params = new URLSearchParams({
        page: filters.page || 1,
        pageSize: filters.pageSize || 20,
        ...filters,
      });

      const response = await adminApiClient.get(`/product?${params}`);
      const res = response.data;
      if (res.success) {
        return {
          items: res.data,
          pagination: res.pagination,
          totalItems: res.pagination?.totalItems || 0,
        };
      }
      return { items: [], pagination: {}, totalItems: 0 };
    } catch (error) {
      console.error("Get products error:", error);
      throw error;
    }
  },

  // Get product by ID
  async getProductById(productId) {
    try {
      const response = await adminApiClient.get(`/product/${productId}`);
      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error("Get product by ID error:", error);
      throw error;
    }
  },

  // Create product
  async createProduct(productData) {
    try {
      const response = await adminApiClient.post("/product", productData);
      return response.data;
    } catch (error) {
      console.error("Create product error:", error);
      throw error;
    }
  },

  // Update product
  async updateProduct(productId, productData) {
    try {
      const response = await adminApiClient.put(
        `/product/${productId}`,
        productData
      );
      return response.data;
    } catch (error) {
      console.error("Update product error:", error);
      throw error;
    }
  },

  // Update stock
  async updateStock(productId, stockData) {
    try {
      const response = await adminApiClient.patch(
        `/product/${productId}/stock`,
        stockData
      );
      return response.data;
    } catch (error) {
      console.error("Update stock error:", error);
      throw error;
    }
  },

  // Delete product
  async deleteProduct(productId) {
    try {
      const response = await adminApiClient.delete(`/product/${productId}`);
      return response.data;
    } catch (error) {
      console.error("Delete product error:", error);
      throw error;
    }
  },
};

// =========================
// BRAND MANAGEMENT SERVICES
// =========================

export const brandService = {
  // Get brands
  async getBrands(page = 1, featured = false) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: "20",
      });
      if (featured) params.append("featured", "true");

      const response = await adminApiClient.get(`/brand?${params}`);
      return response.data.success
        ? response.data
        : { items: [], totalItems: 0 };
    } catch (error) {
      console.error("Get brands error:", error);
      throw error;
    }
  },

  // Create brand
  async createBrand(brandData) {
    try {
      const response = await adminApiClient.post("/brand", brandData);
      return response.data;
    } catch (error) {
      console.error("Create brand error:", error);
      throw error;
    }
  },

  // Delete brand
  async deleteBrand(brandId) {
    try {
      const response = await adminApiClient.delete(`/brand/${brandId}`);
      return response.data;
    } catch (error) {
      console.error("Delete brand error:", error);
      throw error;
    }
  },
};

// =========================
// CATEGORY MANAGEMENT SERVICES
// =========================

export const categoryService = {
  // Get category tree
  async getCategoryTree() {
    try {
      const response = await adminApiClient.get("/category");
      return response.data.success ? response.data.data : [];
    } catch (error) {
      console.error("Get category tree error:", error);
      throw error;
    }
  },

  // Create category
  async createCategory(categoryData) {
    try {
      const response = await adminApiClient.post("/category", categoryData);
      return response.data;
    } catch (error) {
      console.error("Create category error:", error);
      throw error;
    }
  },

  // Delete category
  async deleteCategory(categoryId) {
    try {
      const response = await adminApiClient.delete(`/category/${categoryId}`);
      return response.data;
    } catch (error) {
      console.error("Delete category error:", error);
      throw error;
    }
  },
};

// =========================
// ORDER MANAGEMENT SERVICES
// =========================

export const orderService = {
  // Get orders with filters
  async getOrders(filters = {}) {
    try {
      const params = new URLSearchParams({
        page: filters.page || 1,
        pageSize: filters.pageSize || 20,
        ...filters,
      });

      const response = await adminApiClient.get(`/order?${params}`);
      return response.data.success
        ? response.data
        : { items: [], totalItems: 0 };
    } catch (error) {
      console.error("Get orders error:", error);
      throw error;
    }
  },

  // Get order by ID
  async getOrderById(orderId) {
    try {
      const response = await adminApiClient.get(`/order/${orderId}`);
      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error("Get order by ID error:", error);
      throw error;
    }
  },

  // Get order statistics
  async getOrderStats() {
    try {
      const response = await adminApiClient.get("/order/stats");
      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error("Get order stats error:", error);
      throw error;
    }
  },

  // Get recent orders
  async getRecentOrders(limit = 10) {
    try {
      const response = await adminApiClient.get(`/order/recent?limit=${limit}`);
      return response.data.success ? response.data.data : [];
    } catch (error) {
      console.error("Get recent orders error:", error);
      return [];
    }
  },

  // Update order status
  async updateOrderStatus(orderId, status, notes = "") {
    try {
      const response = await adminApiClient.patch(`/order/${orderId}/status`, {
        status,
        notes,
      });
      return response.data;
    } catch (error) {
      console.error("Update order status error:", error);
      throw error;
    }
  },

  // Confirm order
  async confirmOrder(orderId, notes = "") {
    try {
      const response = await adminApiClient.patch(`/order/${orderId}/confirm`, {
        notes,
      });
      return response.data;
    } catch (error) {
      console.error("Confirm order error:", error);
      throw error;
    }
  },

  // Process order
  async processOrder(orderId, notes = "") {
    try {
      const response = await adminApiClient.patch(`/order/${orderId}/process`, {
        notes,
      });
      return response.data;
    } catch (error) {
      console.error("Process order error:", error);
      throw error;
    }
  },

  // Ship order
  async shipOrder(orderId, trackingInfo) {
    try {
      const response = await adminApiClient.patch(
        `/order/${orderId}/ship`,
        trackingInfo
      );
      return response.data;
    } catch (error) {
      console.error("Ship order error:", error);
      throw error;
    }
  },

  // Deliver order
  async deliverOrder(orderId, deliveryInfo) {
    try {
      const response = await adminApiClient.patch(
        `/order/${orderId}/deliver`,
        deliveryInfo
      );
      return response.data;
    } catch (error) {
      console.error("Deliver order error:", error);
      throw error;
    }
  },
};

// =========================
// UTILITY FUNCTIONS
// =========================

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Intl.DateTimeFormat("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
};

export const getStatusColor = (status) => {
  const colors = {
    Pending: "#f59e0b",
    Confirmed: "#3b82f6",
    Processing: "#06b6d4",
    Shipped: "#8b5cf6",
    Delivered: "#10b981",
    Cancelled: "#ef4444",
    Returned: "#6b7280",
    Refunded: "#eab308",
    Active: "#10b981",
    Inactive: "#6b7280",
    Locked: "#ef4444",
  };
  return colors[status] || "#6b7280";
};

export default adminApiClient;
