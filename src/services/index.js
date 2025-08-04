import apiClient from "./api.js";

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
      const response = await apiClient.get(`/product/${id}`);
      return {
        product: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(`Error fetching product ${id}:`, error);
      throw error;
    }
  },

  // Get featured products
  getFeaturedProducts: async () => {
    try {
      const response = await apiClient.get("/product", {
        isFeatured: true,
        pageSize: 10,
      });
      return {
        products: response.data || [],
        pagination: response.pagination || {},
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error fetching featured products:", error);
      throw error;
    }
  },

  // Get products by category
  getProductsByCategory: async (categorySlug, params = {}) => {
    try {
      const response = await apiClient.get("/product", {
        category: categorySlug,
        ...params,
      });
      return {
        products: response.data || [],
        pagination: response.pagination || {},
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(
        `Error fetching products for category ${categorySlug}:`,
        error
      );
      throw error;
    }
  },

  // Get new products
  getNewProducts: async () => {
    try {
      const response = await apiClient.get("/product", {
        isNew: true,
        pageSize: 10,
      });
      return {
        products: response.data || [],
        pagination: response.pagination || {},
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error fetching new products:", error);
      throw error;
    }
  },

  // Get bestseller products
  getBestsellerProducts: async () => {
    try {
      const response = await apiClient.get("/product", {
        isBestseller: true,
        pageSize: 10,
      });
      return {
        products: response.data || [],
        pagination: response.pagination || {},
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error fetching bestseller products:", error);
      throw error;
    }
  },

  // Search products
  searchProducts: async (query, params = {}) => {
    try {
      const response = await apiClient.get("/product", {
        search: query,
        ...params,
      });
      return {
        products: response.data || [],
        pagination: response.pagination || {},
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(`Error searching products with query "${query}":`, error);
      throw error;
    }
  },
};

// Category API Services
export const categoryService = {
  // Get all categories
  getCategories: async () => {
    try {
      console.log("🔍 categoryService.getCategories: Calling API...");
      const response = await apiClient.get("/category");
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
      const response = await apiClient.get(`/category/${slug}`);
      return {
        category: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error(`Error fetching category ${slug}:`, error);
      throw error;
    }
  },
};

// Brand API Services
export const brandService = {
  // Get all brands
  getBrands: async () => {
    try {
      const response = await apiClient.get("/brand");
      return {
        brands: response.data || [],
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error fetching brands:", error);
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
      console.error(`Error fetching brand ${slug}:`, error);
      throw error;
    }
  },
};

// User API Services (for future use)
export const userService = {
  // Login
  login: async (credentials) => {
    try {
      const response = await apiClient.post("/auth/login", credentials);
      return {
        user: response.data || null,
        token: response.token || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error during login:", error);
      throw error;
    }
  },

  // Register
  register: async (userData) => {
    try {
      const response = await apiClient.post("/auth/register", userData);
      return {
        user: response.data || null,
        token: response.token || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error during registration:", error);
      throw error;
    }
  },

  // Get user profile
  getProfile: async () => {
    try {
      const response = await apiClient.get("/user/profile");
      return {
        user: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error fetching user profile:", error);
      throw error;
    }
  },
};

// Order API Services (for future use)
export const orderService = {
  // Get user orders
  getOrders: async (params = {}) => {
    try {
      const response = await apiClient.get("/order", params);
      return {
        orders: response.data || [],
        pagination: response.pagination || {},
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error fetching orders:", error);
      throw error;
    }
  },

  // Create new order
  createOrder: async (orderData) => {
    try {
      const response = await apiClient.post("/order", orderData);
      return {
        order: response.data || null,
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      console.error("Error creating order:", error);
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
      console.error(`Error fetching order ${id}:`, error);
      throw error;
    }
  },
};

export default {
  productService,
  categoryService,
  brandService,
  userService,
  orderService,
};
