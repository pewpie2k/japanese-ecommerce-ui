// hooks/useSimpleCart.js - Simplified Cart Hook for Testing
import { useContext } from "react";
import CartContext from "../contexts/CartContext";

export const useSimpleCart = () => {
  const cartContext = useContext(CartContext);

  if (!cartContext) {
    console.error("❌ useSimpleCart: CartContext is null");
    return {
      cartItems: [],
      addToCart: () => console.log("❌ addToCart not available"),
      error: "CartContext not found",
    };
  }

  console.log("✅ useSimpleCart: CartContext found", cartContext);

  return {
    cartItems: cartContext.cartItems || [],
    addToCart:
      cartContext.addToCart ||
      (() => console.log("❌ addToCart function not found")),
    loading: cartContext.loading || false,
    error: cartContext.error || null,
  };
};
