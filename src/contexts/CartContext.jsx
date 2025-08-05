import React, { createContext, useReducer, useEffect, useState } from "react";
import cartService from "../services/cartService.js";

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
        loading: false,
        error: null,
      };

    case CART_ACTIONS.ADD_TO_CART: {
      const { product, quantity = 1 } = action.payload;
      const existingItem = state.items.find((item) => item.id === product.id);

      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          ),
        };
      }

      return {
        ...state,
        items: [...state.items, { ...product, quantity }],
      };
    }

    case CART_ACTIONS.REMOVE_FROM_CART:
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      };

    case CART_ACTIONS.UPDATE_QUANTITY: {
      const { id, quantity } = action.payload;

      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.id !== id),
        };
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.id === id ? { ...item, quantity } : item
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

    default:
      return state;
  }
};

// Initial state
const initialState = {
  items: [],
  totalAmount: 0,
  totalItems: 0,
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

  // Load cart from API on mount
  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });

      const response = await cartService.getCart();
      console.log("🛒 CartContext.loadCart: API response:", response);

      if (response.success) {
        console.log("🛒 Cart items from API:", response.items);
        dispatch({
          type: CART_ACTIONS.SET_CART,
          payload: {
            items: response.items || [],
            totalAmount: response.totalAmount || 0,
            totalItems: response.totalItems || 0,
          },
        });
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.message });
      }
    } catch (error) {
      console.error("Error loading cart:", error);
      dispatch({
        type: CART_ACTIONS.SET_ERROR,
        payload: "Không thể tải giỏ hàng",
      });
    }
  };

  // Cart actions with API calls
  const addToCart = async (product, quantity = 1) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });

      const response = await cartService.addToCart({
        productId: product.id,
        quantity: quantity,
        variantId: product.variantId || null,
      });

      if (response.success) {
        // Reload cart to get updated data from server
        await loadCart();
        return { success: true, message: "Thêm vào giỏ hàng thành công" };
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.message });
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      dispatch({
        type: CART_ACTIONS.SET_ERROR,
        payload: "Không thể thêm vào giỏ hàng",
      });
      return { success: false, message: "Không thể thêm vào giỏ hàng" };
    }
  };

  const removeFromCart = async (productId) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });

      const response = await cartService.removeFromCart(productId);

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

      const response = await cartService.updateCartItem(productId, quantity);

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
  };

  const closeCart = () => {
    setIsOpen(false);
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
      state.items.reduce((total, item) => total + item.price * item.quantity, 0)
    );
  };

  const isInCart = (productId) => {
    return state.items.some((item) => item.id === productId);
  };

  const getCartItem = (productId) => {
    return state.items.find((item) => item.id === productId);
  };

  // Context value
  const value = {
    // State
    cartItems: state.items,
    cartItemCount: getCartItemCount(),
    cartTotal: getCartTotal(),
    totalAmount: state.totalAmount,
    totalItems: state.totalItems,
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

    // Utilities
    isInCart,
    getCartItem,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartContext;
