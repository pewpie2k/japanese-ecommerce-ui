// hooks/useCartManagement.js - Complete Cart Management Hook
import { useContext, useCallback } from "react";
import CartContext from "../contexts/CartContext";
import { useAuth } from "./useAuth";

export const useCartManagement = () => {
  const cartContext = useContext(CartContext);
  const { user } = useAuth();

  if (!cartContext) {
    throw new Error("useCartManagement must be used within a CartProvider");
  }

  const {
    cartItems,
    cartItemCount,
    cartTotal,
    totalAmount,
    totalItems,
    coupon,
    isGuestCart,
    loading,
    error,
    isCartOpen,
    addToCart: contextAddToCart,
    removeFromCart: contextRemoveFromCart,
    updateQuantity: contextUpdateQuantity,
    clearCart: contextClearCart,
    applyCoupon: contextApplyCoupon,
    removeCoupon: contextRemoveCoupon,
    openCart,
    closeCart,
    loadCart,
    mergeGuestCart,
    isInCart,
    getCartItem,
  } = cartContext;

  // Enhanced add to cart with better error handling
  const addItem = useCallback(
    async (product, quantity = 1, customOptions = {}) => {
      try {
        if (!product || !product.id) {
          throw new Error("Invalid product data");
        }

        if (quantity <= 0) {
          throw new Error("Quantity must be greater than 0");
        }

        // Check stock if available
        if (product.stock !== undefined && quantity > product.stock) {
          throw new Error(`Chỉ còn ${product.stock} sản phẩm trong kho`);
        }

        console.log("🛒 useCartManagement.addItem:", {
          product: product.name,
          productId: product.id,
          quantity,
          customOptions,
          isAuthenticated: !!user,
          isGuestCart,
        });

        const result = await contextAddToCart(product, quantity, customOptions);

        if (result.success) {
          console.log("✅ Item added successfully to cart");
        }

        return result;
      } catch (error) {
        console.error("❌ Error in addItem:", error);
        return { success: false, message: error.message };
      }
    },
    [contextAddToCart, user, isGuestCart]
  );

  // Enhanced update with validation
  const updateItem = useCallback(
    async (productId, quantity) => {
      try {
        if (!productId) {
          throw new Error("Product ID is required");
        }

        if (quantity < 0) {
          throw new Error("Quantity cannot be negative");
        }

        const item = getCartItem(productId);
        if (!item) {
          throw new Error("Product not found in cart");
        }

        // Check stock if available
        if (
          item.product?.stock !== undefined &&
          quantity > item.product.stock
        ) {
          throw new Error(`Chỉ còn ${item.product.stock} sản phẩm trong kho`);
        }

        console.log("🔄 useCartManagement.updateItem:", {
          productId,
          oldQuantity: item.quantity,
          newQuantity: quantity,
          isAuthenticated: !!user,
          isGuestCart,
        });

        const result = await contextUpdateQuantity(productId, quantity);

        if (result.success) {
          console.log("✅ Item quantity updated successfully");
        }

        return result;
      } catch (error) {
        console.error("❌ Error in updateItem:", error);
        return { success: false, message: error.message };
      }
    },
    [contextUpdateQuantity, user, isGuestCart, getCartItem]
  );

  // Enhanced remove with confirmation
  const removeItem = useCallback(
    async (productId, confirm = false) => {
      try {
        if (!productId) {
          throw new Error("Product ID is required");
        }

        const item = getCartItem(productId);
        if (!item) {
          throw new Error("Product not found in cart");
        }

        if (!confirm) {
          // Return confirmation required
          return {
            success: false,
            requiresConfirmation: true,
            message: `Bạn có chắc muốn xóa "${
              item.product?.name || "sản phẩm này"
            }" khỏi giỏ hàng?`,
          };
        }

        console.log("🗑️ useCartManagement.removeItem:", {
          productId,
          productName: item.product?.name,
          isAuthenticated: !!user,
          isGuestCart,
        });

        const result = await contextRemoveFromCart(productId);

        if (result.success) {
          console.log("✅ Item removed successfully from cart");
        }

        return result;
      } catch (error) {
        console.error("❌ Error in removeItem:", error);
        return { success: false, message: error.message };
      }
    },
    [contextRemoveFromCart, user, isGuestCart, getCartItem]
  );

  // Enhanced clear with confirmation
  const clearAll = useCallback(
    async (confirm = false) => {
      try {
        if (cartItemCount === 0) {
          return { success: true, message: "Giỏ hàng đã trống" };
        }

        if (!confirm) {
          return {
            success: false,
            requiresConfirmation: true,
            message: `Bạn có chắc muốn xóa toàn bộ ${cartItemCount} sản phẩm khỏi giỏ hàng?`,
          };
        }

        console.log("🗑️ useCartManagement.clearAll:", {
          itemCount: cartItemCount,
          isAuthenticated: !!user,
          isGuestCart,
        });

        const result = await contextClearCart();

        if (result.success) {
          console.log("✅ Cart cleared successfully");
        }

        return result;
      } catch (error) {
        console.error("❌ Error in clearAll:", error);
        return { success: false, message: error.message };
      }
    },
    [contextClearCart, cartItemCount, user, isGuestCart]
  );

  // Enhanced coupon application
  const applyCouponCode = useCallback(
    async (couponCode) => {
      try {
        if (!couponCode || !couponCode.trim()) {
          throw new Error("Mã giảm giá không được để trống");
        }

        const trimmedCode = couponCode.trim().toUpperCase();

        console.log("🎫 useCartManagement.applyCouponCode:", {
          couponCode: trimmedCode,
          currentTotal: cartTotal,
          isAuthenticated: !!user,
          isGuestCart,
        });

        const result = await contextApplyCoupon(trimmedCode);

        if (result.success) {
          console.log("✅ Coupon applied successfully");
        }

        return result;
      } catch (error) {
        console.error("❌ Error in applyCouponCode:", error);
        return { success: false, message: error.message };
      }
    },
    [contextApplyCoupon, cartTotal, user, isGuestCart]
  );

  // Enhanced coupon removal
  const removeCouponCode = useCallback(async () => {
    try {
      if (!coupon) {
        return { success: true, message: "Không có mã giảm giá để xóa" };
      }

      console.log("🗑️ useCartManagement.removeCouponCode:", {
        currentCoupon: coupon.code,
        isAuthenticated: !!user,
        isGuestCart,
      });

      const result = await contextRemoveCoupon();

      if (result.success) {
        console.log("✅ Coupon removed successfully");
      }

      return result;
    } catch (error) {
      console.error("❌ Error in removeCouponCode:", error);
      return { success: false, message: error.message };
    }
  }, [contextRemoveCoupon, coupon, user, isGuestCart]);

  // Cart summary helpers
  const getCartSummary = useCallback(() => {
    return {
      itemCount: cartItemCount,
      totalItems: totalItems,
      subtotal: cartTotal,
      total: totalAmount,
      hasItems: cartItemCount > 0,
      isEmpty: cartItemCount === 0,
      coupon: coupon,
      isGuestCart: isGuestCart,
    };
  }, [cartItemCount, totalItems, cartTotal, totalAmount, coupon, isGuestCart]);

  // Check if product is in cart with quantity
  const getProductCartInfo = useCallback(
    (productId) => {
      const item = getCartItem(productId);
      return {
        isInCart: !!item,
        quantity: item?.quantity || 0,
        totalPrice: item?.totalPrice || 0,
        unitPrice: item?.unitPrice || 0,
      };
    },
    [getCartItem]
  );

  // Bulk operations
  const bulkUpdate = useCallback(
    async (updates) => {
      try {
        const results = [];

        for (const update of updates) {
          const result = await updateItem(update.productId, update.quantity);
          results.push(result);
        }

        const failed = results.filter((r) => !r.success);
        if (failed.length > 0) {
          return {
            success: false,
            message: `${failed.length} cập nhật thất bại`,
            errors: failed,
          };
        }

        return { success: true, message: "Cập nhật hàng loạt thành công" };
      } catch (error) {
        console.error("❌ Error in bulkUpdate:", error);
        return { success: false, message: error.message };
      }
    },
    [updateItem]
  );

  return {
    // State
    cart: {
      items: cartItems,
      itemCount: cartItemCount,
      total: cartTotal,
      totalAmount: totalAmount,
      totalItems: totalItems,
      coupon: coupon,
      isGuestCart: isGuestCart,
      isEmpty: cartItemCount === 0,
      hasItems: cartItemCount > 0,
    },
    loading,
    error,
    isCartOpen,

    // Actions
    actions: {
      addItem,
      updateItem,
      removeItem,
      clearAll,
      applyCouponCode,
      removeCouponCode,
      openCart,
      closeCart,
      refresh: loadCart,
      mergeGuestCart,
      bulkUpdate,
    },

    // Utilities
    utils: {
      isInCart,
      getCartItem,
      getCartSummary,
      getProductCartInfo,
    },
  };
};
