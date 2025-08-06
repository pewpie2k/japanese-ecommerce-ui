import React from "react";
import { useSimpleCart } from "../../hooks/useSimpleCart";

const CartTestSimple = () => {
  const { cartItems, addToCart, loading, error } = useSimpleCart();

  const testProduct = {
    id: 1,
    name: "Test Product",
    price: 100000,
    image: "/public/assets/sakura-home.svg",
  };

  const handleTestAdd = () => {
    console.log("🧪 Testing addToCart with:", testProduct);
    addToCart(testProduct, 1);
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        background: "white",
        border: "2px solid #ef4444",
        borderRadius: "8px",
        padding: "16px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        zIndex: 1000,
        fontSize: "14px",
        minWidth: "200px",
      }}
    >
      <h3 style={{ margin: "0 0 8px 0", color: "#ef4444" }}>🧪 Cart Debug</h3>

      <div style={{ marginBottom: "8px" }}>
        <strong>Cart Items:</strong> {cartItems.length}
      </div>

      <div style={{ marginBottom: "8px" }}>
        <strong>Loading:</strong> {loading ? "Yes" : "No"}
      </div>

      {error && (
        <div style={{ marginBottom: "8px", color: "red" }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      <button
        onClick={handleTestAdd}
        style={{
          background: "#ef4444",
          color: "white",
          border: "none",
          padding: "8px 12px",
          borderRadius: "4px",
          cursor: "pointer",
          fontSize: "12px",
        }}
      >
        🛒 Test Add to Cart
      </button>
    </div>
  );
};

export default CartTestSimple;
