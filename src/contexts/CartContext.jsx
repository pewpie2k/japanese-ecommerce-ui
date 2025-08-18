import React, {
  createContext,
  useReducer,
  useEffect,
  useState,
  useCallback,
} from "react";
import { cartService } from "../services/api.js";

// Cart actions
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
};

// Cart reducer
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
        coupon: action.payload.coupon || null,
        isGuestCart: action.payload.isGuestCart || false,
        loading: false,
        error: null,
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
        coupon: null,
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

    default:
      return state;
  }
};

// Initial state
const initialState = {
  items: [],
  totalAmount: 0,
  totalItems: 0,
  coupon: null,
  isGuestCart: false,
  loading: false,
  error: null,
  isOpen: false,
};

// Create context
const CartContext = createContext();

// Cart provider component
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);

  console.log("🛒 CartProvider rendered:", {
    cartItems: state.cartItems?.length || 0,
    user: user?.name || "guest",
  });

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
            coupon: cartData.coupon || null,
            isGuestCart: cartData.isGuestCart || false,
          },
        });
      } else {
        console.log("🛒 Cart load failed or no response:", response);
        dispatch({
          type: CART_ACTIONS.SET_ERROR,
          payload: response?.message || "Không thể tải giỏ hàng",
        });
      }
    } catch (error) {
      console.error("Error loading cart:", error);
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
            coupon: null,
            isGuestCart: true,
          },
        });
      }
    }
  }, [user]);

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

  // Cart actions with API calls
  const addToCart = async (product, quantity = 1, customOptions = {}) => {
    try {
      console.log("🛒 CartContext.addToCart called with:", {
        product,
        quantity,
        customOptions,
        userAuth: !!user,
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
        console.error("🛒 Add to cart failed:", response?.message);
        const errorMessage = response?.message || "Không thể thêm vào giỏ hàng";
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: errorMessage });
        return { success: false, message: errorMessage };
      }
    } catch (error) {
      console.error("🛒 Error adding to cart:", error);
      const errorMessage = error.message || "Không thể thêm vào giỏ hàng";
      dispatch({
        type: CART_ACTIONS.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, message: errorMessage };
    }
  };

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

  const updateQuantity = async (productId, quantity) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });

      if (quantity <= 0) {
        return await removeFromCart(productId);
      }

      const response = await cartService.updateCartItem({
        productId: productId,
        quantity: quantity,
      });

      if (response.success) {
        await loadCart();
        return { success: true, message: "Cập nhật số lượng thành công" };
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.message });
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Error updating cart item:", error);
      dispatch({
        type: CART_ACTIONS.SET_ERROR,
        payload: "Không thể cập nhật số lượng",
      });
      return { success: false, message: "Không thể cập nhật số lượng" };
    }
  };

  const clearCart = async () => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });

      const response = await cartService.clearCart();

      if (response.success) {
        dispatch({ type: CART_ACTIONS.CLEAR_CART });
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

  const applyCoupon = async (couponCode) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });

      const response = await cartService.applyCoupon(couponCode);

      if (response.success) {
        await loadCart(); // Reload to get updated totals
        return {
          success: true,
          message: "Áp dụng mã giảm giá thành công",
          discount: response.discount,
        };
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.message });
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Error applying coupon:", error);
      dispatch({
        type: CART_ACTIONS.SET_ERROR,
        payload: "Không thể áp dụng mã giảm giá",
      });
      return { success: false, message: "Không thể áp dụng mã giảm giá" };
    }
  };

  const removeCoupon = async () => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });

      const response = await cartService.removeCoupon();

      if (response.success) {
        await loadCart();
        return { success: true, message: "Xóa mã giảm giá thành công" };
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.message });
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Error removing coupon:", error);
      dispatch({
        type: CART_ACTIONS.SET_ERROR,
        payload: "Không thể xóa mã giảm giá",
      });
      return { success: false, message: "Không thể xóa mã giảm giá" };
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

  // Cart utilities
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

  // Context value
  const value = {
    // State
    cartItems: state.items,
    cartItemCount: getCartItemCount(),
    cartTotal: getCartTotal(),
    totalAmount: state.totalAmount,
    totalItems: state.totalItems,
    coupon: state.coupon,
    isGuestCart: state.isGuestCart,
    loading: state.loading,
    error: state.error,
    isCartOpen: isOpen,

    // Actions
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    applyCoupon,
    removeCoupon,
    openCart,
    closeCart,
    loadCart,
    mergeGuestCart,

    // Utilities
    isInCart,
    getCartItem,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartContext;
