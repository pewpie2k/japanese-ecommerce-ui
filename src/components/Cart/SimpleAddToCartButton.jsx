import React, { useState, memo, useCallback } from "react";
import { useSimpleCart } from "../../hooks/useSimpleCart";

const SimpleAddToCartButton = memo(
  ({
    product,
    quantity = 1,
    customOptions = {},
    className = "",
    disabled = false,
    children,
    onSuccess = null,
    onError = null,
    ...props
  }) => {
    const [isAdding, setIsAdding] = useState(false);
    const { addToCart } = useSimpleCart();

    // Memoized click handler để tránh re-render
    const handleAddToCart = useCallback(
      async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!product || !product.id || disabled || isAdding) return;

        try {
          setIsAdding(true);

          console.log("🛒 SimpleAddToCartButton: Adding to cart", {
            product: product.name,
            quantity,
            customOptions,
          });

          const result = await addToCart(product, quantity, customOptions);

          console.log("✅ Add to cart result:", result);
          if (onSuccess) {
            onSuccess(result);
          }
        } catch (error) {
          console.error("❌ SimpleAddToCartButton error:", error);

          if (onError) {
            onError({ success: false, message: error.message });
          }
        } finally {
          setIsAdding(false);
        }
      },
      [
        product,
        quantity,
        customOptions,
        disabled,
        isAdding,
        addToCart,
        onSuccess,
        onError,
      ]
    );

    // Check if product is already in cart
    const isInCart = false; // Simplified for now

    // Determine button state
    const isOutOfStock = product?.stock !== undefined && product.stock <= 0;
    const isOverStock =
      product?.stock !== undefined && quantity > product.stock;
    const isButtonDisabled =
      disabled || isAdding || isOutOfStock || isOverStock;

    return (
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isButtonDisabled}
        className={`${className} ${isAdding ? "adding" : ""} ${
          isInCart ? "in-cart" : ""
        }`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

SimpleAddToCartButton.displayName = "SimpleAddToCartButton";

export default SimpleAddToCartButton;
