import React, {
  createContext,
  useReducer,
  useEffect,
  useState,
  useCallback,
} from "react";
import { debounce } from "lodash";
import { cartService } from "../services/api.js";

// Enhanced Cart actions
const CART_ACTIONS = {
  SET_LOADING: "SET_LOADING",
  SET_CART: "SET_CART",
  SET_ERROR: "SET_ERROR",
  ADD_TO_CART: "ADD_TO_CART",
  REMOVE_FROM_CART: "REMOVE_FROM_CART",
  UPDATE_QUANTITY: "UPDATE_QUANTITY",
  CLEAR_CART: "CLEAR_CART",
  LOAD_CART: "LOAD_CART",
  MERGE_CART: "MERGE_CART",
  // ✅ NEW: Performance optimizations
  SET_OPTIMISTIC_UPDATE: "SET_OPTIMISTIC_UPDATE",
  ROLLBACK_UPDATE: "ROLLBACK_UPDATE",
  SET_PENDING_UPDATES: "SET_PENDING_UPDATES",
  SET_LAST_SYNC: "SET_LAST_SYNC",
};

// Enhanced Cart reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    case CART_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    case CART_ACTIONS.SET_CART:
      return {
        ...state,
        items: action.payload.items || [],
        totalAmount: action.payload.totalAmount || 0,
        totalItems: action.payload.totalItems || 0,
        isGuestCart: action.payload.isGuestCart || false,
        loading: false,
        error: null,
        lastSync: Date.now(),
        pendingUpdates: new Set(), // Clear pending updates on successful sync
      };

    case CART_ACTIONS.ADD_TO_CART: {
      const { product, quantity = 1 } = action.payload;
      const existingItem = state.items.find(
        (item) => item.productId === product.id
      );

      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          ),
        };
      }

      return {
        ...state,
        items: [
          ...state.items,
          {
            productId: product.id,
            product: product,
            quantity,
            unitPrice: product.price,
            totalPrice: product.price * quantity,
          },
        ],
      };
    }

    case CART_ACTIONS.REMOVE_FROM_CART:
      return {
        ...state,
        items: state.items.filter((item) => item.productId !== action.payload),
      };

    // ✅ NEW: Optimistic update
    case CART_ACTIONS.SET_OPTIMISTIC_UPDATE: {
      const { productId, quantity } = action.payload;

      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.productId !== productId),
          pendingUpdates: new Set([...state.pendingUpdates, productId]),
        };
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity,
                totalPrice: item.unitPrice * quantity,
                isOptimistic: true,
              }
            : item
        ),
        pendingUpdates: new Set([...state.pendingUpdates, productId]),
      };
    }

    // ✅ NEW: Rollback optimistic update
    case CART_ACTIONS.ROLLBACK_UPDATE: {
      const productId = action.payload;
      const newPendingUpdates = new Set(state.pendingUpdates);
      newPendingUpdates.delete(productId);

      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === productId ? { ...item, isOptimistic: false } : item
        ),
        pendingUpdates: newPendingUpdates,
      };
    }

    case CART_ACTIONS.UPDATE_QUANTITY: {
      const { productId, quantity } = action.payload;

      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.productId !== productId),
        };
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === productId
            ? { ...item, quantity, totalPrice: item.unitPrice * quantity }
            : item
        ),
      };
    }

    case CART_ACTIONS.CLEAR_CART:
      return {
        ...state,
        items: [],
        totalAmount: 0,
        totalItems: 0,
      };

    case CART_ACTIONS.LOAD_CART:
      return {
        ...state,
        items: action.payload || [],
      };

    case CART_ACTIONS.MERGE_CART:
      return {
        ...state,
        items: action.payload.items || state.items,
        totalAmount: action.payload.totalAmount || state.totalAmount,
        totalItems: action.payload.totalItems || state.totalItems,
        isGuestCart: false, // After merge, it's no longer a guest cart
      };

    case CART_ACTIONS.SET_PENDING_UPDATES:
      return {
        ...state,
        pendingUpdates: action.payload,
      };

    case CART_ACTIONS.SET_LAST_SYNC:
      return {
        ...state,
        lastSync: action.payload,
      };

    default:
      return state;
  }
};

// Enhanced Initial state
const initialState = {
  items: [],
  totalAmount: 0,
  totalItems: 0,
  isGuestCart: false,
  loading: false,
  error: null,
  isOpen: false,
  // ✅ NEW: Performance tracking
  pendingUpdates: new Set(),
  lastSync: null,
  retryQueue: [],
};

// Create context
const CartContext = createContext();

// Enhanced Cart provider component
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);

  console.log("🛒 CartProvider rendered:", {
    cartItems: state.items?.length || 0,
    user: user?.name || "guest",
    pendingUpdates: state.pendingUpdates.size,
    lastSync: state.lastSync
      ? new Date(state.lastSync).toLocaleTimeString()
      : "never",
  });

  // ✅ NEW: Local storage backup
  useEffect(() => {
    if (state.items.length > 0) {
      const backupData = {
        items: state.items,
        totalAmount: state.totalAmount,
        totalItems: state.totalItems,
        timestamp: Date.now(),
        isGuestCart: state.isGuestCart,
      };

      try {
        localStorage.setItem("cart_backup", JSON.stringify(backupData));
        console.log("💾 Cart backed up to localStorage");
      } catch (error) {
        console.warn("⚠️ Failed to backup cart:", error);
      }
    }
  }, [state.items, state.totalAmount, state.totalItems, state.isGuestCart]);

  // ✅ NEW: Recovery from backup
  const recoverFromBackup = useCallback(async () => {
    try {
      const backup = localStorage.getItem("cart_backup");
      if (backup) {
        const backupData = JSON.parse(backup);

        // Check if backup is recent (within 24 hours)
        if (Date.now() - backupData.timestamp < 24 * 60 * 60 * 1000) {
          console.log("🔄 Recovering cart from backup");
          dispatch({
            type: CART_ACTIONS.SET_CART,
            payload: backupData,
          });
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error("❌ Failed to recover from backup:", error);
      return false;
    }
  }, []);

  // Enhanced loadCart with better error handling
  const loadCart = useCallback(async () => {
    try {
      console.log("🛒 CartContext.loadCart: Starting to load cart...");
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });

      const response = await cartService.getCart();
      console.log("🛒 CartContext.loadCart: API response:", response);

      if (response && response.success) {
        console.log("🛒 Cart items from API:", response.data?.items);
        console.log("🛒 Full cart response:", response);

        // API returns data nested in response.data according to documentation
        const cartData = response.data || {};
        dispatch({
          type: CART_ACTIONS.SET_CART,
          payload: {
            items: cartData.items || [],
            totalAmount: cartData.summary?.total || 0,
            totalItems: cartData.summary?.totalItems || 0,
            isGuestCart: cartData.isGuestCart || false,
          },
        });
      } else {
        console.log("🛒 Cart load failed or no response:", response);

        // ✅ NEW: Try recovery from backup
        const recovered = await recoverFromBackup();
        if (!recovered) {
          dispatch({
            type: CART_ACTIONS.SET_ERROR,
            payload: response?.message || "Không thể tải giỏ hàng",
          });
        }
      }
    } catch (error) {
      console.error("Error loading cart:", error);

      // ✅ NEW: Try recovery from backup on network error
      const recovered = await recoverFromBackup();

      if (!recovered) {
        // Don't show error for guest users - they may not have a cart yet
        if (user) {
          dispatch({
            type: CART_ACTIONS.SET_ERROR,
            payload: "Không thể tải giỏ hàng",
          });
        } else {
          // For guest users, just set empty cart
          dispatch({
            type: CART_ACTIONS.SET_CART,
            payload: {
              items: [],
              totalAmount: 0,
              totalItems: 0,
              isGuestCart: true,
            },
          });
        }
      }
    }
  }, [user, recoverFromBackup]);

  // Listen for auth changes
  useEffect(() => {
    let previousUser = null;

    const handleStorageChange = async () => {
      const token =
        localStorage.getItem("accessToken") ||
        localStorage.getItem("auth_token");
      const storedUser = localStorage.getItem("user");

      if (token && storedUser) {
        try {
          const userData = JSON.parse(storedUser);

          // If user just logged in (was null before), try to merge guest cart
          if (!previousUser && userData) {
            console.log(
              "🔀 User just logged in, attempting to merge guest cart..."
            );
            try {
              const mergeResult = await cartService.mergeGuestCart();
              if (mergeResult.success) {
                console.log("✅ Guest cart merged successfully after login");
                // Reload cart after successful merge
                loadCart();
              }
            } catch (error) {
              console.error("❌ Error merging guest cart after login:", error);
              // Don't show error to user, merging is not critical
            }
          }

          previousUser = userData;
          setUser(userData);
        } catch (error) {
          console.error("Error parsing user data:", error);
          setUser(null);
          previousUser = null;
        }
      } else {
        setUser(null);
        previousUser = null;
      }
    };

    // Initial check
    handleStorageChange();

    // Listen for storage changes
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [loadCart]); // Only depend on loadCart

  // Load cart from API on mount and when auth state changes
  useEffect(() => {
    console.log("🛒 CartProvider: useEffect triggered, calling loadCart");
    loadCart();
  }, [loadCart]);

  // Merge guest cart after login
  const mergeGuestCart = async () => {
    try {
      console.log(
        "🔀 CartContext.mergeGuestCart: Starting to merge guest cart..."
      );

      const response = await cartService.mergeGuestCart();

      if (response.success) {
        console.log("🔀 Guest cart merged successfully");
        // Reload cart to get updated data
        await loadCart();
        return { success: true, message: "Đã gộp giỏ hàng thành công" };
      } else {
        console.log(
          "🔀 No guest cart to merge or merge failed:",
          response.message
        );
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("🔀 Error merging guest cart:", error);
      // Don't throw error, merging is not critical
      return { success: false, message: "Không thể gộp giỏ hàng" };
    }
  };

  // ✅ NEW: Enhanced addToCart with retry logic
  const addToCart = async (
    product,
    quantity = 1,
    customOptions = {},
    retryCount = 0
  ) => {
    try {
      console.log("🛒 CartContext.addToCart called with:", {
        product,
        quantity,
        customOptions,
        userAuth: !!user,
        retryAttempt: retryCount,
      });

      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });

      const response = await cartService.addToCart({
        productId: product.id,
        quantity: quantity,
        customOptions: customOptions,
      });

      console.log("🛒 CartContext.addToCart response:", response);

      if (response && response.success) {
        console.log("🛒 Add to cart successful, reloading cart...");
        // Reload cart to get updated data from server
        await loadCart();
        return { success: true, message: "Thêm vào giỏ hàng thành công" };
      } else {
        throw new Error(response?.message || "Không thể thêm vào giỏ hàng");
      }
    } catch (error) {
      console.error("🛒 Error adding to cart:", error);

      // ✅ NEW: Retry logic for network errors
      if (
        retryCount < 2 &&
        (error.code === "NETWORK_ERROR" || error.name === "NetworkError")
      ) {
        console.log(`🔄 Retrying addToCart, attempt ${retryCount + 1}`);
        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * (retryCount + 1))
        );
        return addToCart(product, quantity, customOptions, retryCount + 1);
      }

      const errorMessage = error.message || "Không thể thêm vào giỏ hàng";
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: errorMessage });
      return { success: false, message: errorMessage };
    }
  };

  // Enhanced removeFromCart
  const removeFromCart = async (productId) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });

      const response = await cartService.removeFromCart({
        productId: productId,
      });

      if (response.success) {
        await loadCart();
        return { success: true, message: "Xóa khỏi giỏ hàng thành công" };
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.message });
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Error removing from cart:", error);
      dispatch({
        type: CART_ACTIONS.SET_ERROR,
        payload: "Không thể xóa khỏi giỏ hàng",
      });
      return { success: false, message: "Không thể xóa khỏi giỏ hàng" };
    }
  };

  // ✅ NEW: Enhanced updateQuantity with optimistic updates
  const updateQuantity = async (productId, quantity) => {
    try {
      // ✅ NEW: Optimistic update first
      dispatch({
        type: CART_ACTIONS.SET_OPTIMISTIC_UPDATE,
        payload: { productId, quantity },
      });

      if (quantity <= 0) {
        const result = await removeFromCart(productId);
        // Clear pending update
        dispatch({
          type: CART_ACTIONS.ROLLBACK_UPDATE,
          payload: productId,
        });
        return result;
      }

      const response = await cartService.updateCartItem({
        productId: productId,
        quantity: quantity,
      });

      if (response.success) {
        // ✅ NEW: Clear pending update
        dispatch({
          type: CART_ACTIONS.ROLLBACK_UPDATE,
          payload: productId,
        });

        await loadCart();
        return { success: true, message: "Cập nhật số lượng thành công" };
      } else {
        // ✅ NEW: Rollback optimistic update
        await loadCart();
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.message });
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Error updating cart item:", error);
      // ✅ NEW: Rollback on error
      await loadCart();
      dispatch({
        type: CART_ACTIONS.SET_ERROR,
        payload: "Không thể cập nhật số lượng",
      });
      return { success: false, message: "Không thể cập nhật số lượng" };
    }
  };

  // Enhanced clearCart
  const clearCart = async () => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });

      const response = await cartService.clearCart();

      if (response.success) {
        dispatch({ type: CART_ACTIONS.CLEAR_CART });
        // ✅ NEW: Clear localStorage backup
        localStorage.removeItem("cart_backup");
        return { success: true, message: "Xóa toàn bộ giỏ hàng thành công" };
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.message });
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Error clearing cart:", error);
      dispatch({
        type: CART_ACTIONS.SET_ERROR,
        payload: "Không thể xóa giỏ hàng",
      });
      return { success: false, message: "Không thể xóa giỏ hàng" };
    }
  };

  const openCart = () => {
    setIsOpen(true);

    // 🔥 ADD BODY CLASS HANDLING
    document.body.classList.add("cart-open");
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = "15px";
  };

  const closeCart = () => {
    setIsOpen(false);

    // 🔥 ADD BODY CLASS HANDLING
    document.body.classList.remove("cart-open");
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
  };

  // Enhanced Cart utilities
  const getCartItemCount = () => {
    return (
      state.totalItems ||
      state.items.reduce((total, item) => total + item.quantity, 0)
    );
  };

  const getCartTotal = () => {
    return (
      state.totalAmount ||
      state.items.reduce(
        (total, item) =>
          total + (item.totalPrice || item.unitPrice * item.quantity),
        0
      )
    );
  };

  const isInCart = (productId) => {
    return state.items.some((item) => item.productId === productId);
  };

  const getCartItem = (productId) => {
    return state.items.find((item) => item.productId === productId);
  };

  // ✅ NEW: Performance monitoring
  const getPerformanceMetrics = useCallback(() => {
    return {
      itemCount: state.items.length,
      pendingUpdates: state.pendingUpdates.size,
      lastSync: state.lastSync,
      timeSinceLastSync: state.lastSync ? Date.now() - state.lastSync : null,
      hasBackup: !!localStorage.getItem("cart_backup"),
      isOnline: navigator.onLine,
    };
  }, [state.items.length, state.pendingUpdates.size, state.lastSync]);

  // Enhanced Context value
  const value = {
    // State
    cartItems: state.items,
    cartItemCount: getCartItemCount(),
    cartTotal: getCartTotal(),
    totalAmount: state.totalAmount,
    totalItems: state.totalItems,
    isGuestCart: state.isGuestCart,
    loading: state.loading,
    error: state.error,
    isCartOpen: isOpen,

    // ✅ NEW: Performance data
    pendingUpdates: state.pendingUpdates,
    lastSync: state.lastSync,

    // Actions
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    openCart,
    closeCart,
    loadCart,
    mergeGuestCart,

    // Utilities
    isInCart,
    getCartItem,

    // ✅ NEW: Enhanced utilities
    getPerformanceMetrics,
    recoverFromBackup,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartContext;
