// components/Debug/CartTestImproved.jsx
import React, { useState } from "react";
import { useSimpleCart } from "../../hooks/useSimpleCart";
import { useAuth } from "../../hooks/useAuth";

const CartTestImproved = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const { cartItems, addToCart, loading, error } = useSimpleCart();

  const testProduct = {
    id: 1, // Use real product ID from backend
    name: "Pocky Chocolate Sticks",
    price: 299000,
    stock: 10,
    mainImage: "/images/default-product.svg",
  };

  const handleAddToCart = async () => {
    console.log("🧪 Testing add to cart...");
    try {
      const result = await addToCart(testProduct, 1);
      console.log("🧪 Add to cart result:", result);

      if (result.success) {
        alert("✅ Thêm vào giỏ hàng thành công!");
      } else {
        alert(`❌ Lỗi: ${result.message}`);
      }
    } catch (error) {
      console.error("🧪 Add to cart error:", error);
      alert(`❌ Lỗi: ${error.message}`);
    }
  };

  if (!isOpen) {
    return (
      <div
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          zIndex: 9999,
          backgroundColor: "#f0f0f0",
          padding: "10px",
          borderRadius: "5px",
          border: "2px solid #ccc",
        }}
      >
        <button
          onClick={() => setIsOpen(true)}
          style={{
            padding: "8px 16px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "3px",
            cursor: "pointer",
          }}
        >
          🧪 Cart Debug
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        zIndex: 9999,
        backgroundColor: "white",
        padding: "20px",
        borderRadius: "10px",
        border: "2px solid #ccc",
        minWidth: "300px",
        maxHeight: "400px",
        overflow: "auto",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "15px",
        }}
      >
        <h3 style={{ margin: 0 }}>🧪 Cart Debug Panel</h3>
        <button
          onClick={() => setIsOpen(false)}
          style={{
            background: "none",
            border: "none",
            fontSize: "18px",
            cursor: "pointer",
          }}
        >
          ✕
        </button>
      </div>

      <div style={{ marginBottom: "15px" }}>
        <strong>Auth Status:</strong>{" "}
        {user ? `✅ Logged in as ${user.name}` : "❌ Guest"}
      </div>

      <div style={{ marginBottom: "15px" }}>
        <strong>Cart Items:</strong> {cartItems?.length || 0}
        {loading && <span style={{ color: "orange" }}> (Loading...)</span>}
        {error && (
          <div style={{ color: "red", fontSize: "12px" }}>Error: {error}</div>
        )}
      </div>

      <div style={{ marginBottom: "15px" }}>
        <strong>Test Product:</strong>
        <div style={{ fontSize: "12px", marginTop: "5px" }}>
          {testProduct.name} - {(testProduct.price / 1000).toFixed(0)}k VND
        </div>
      </div>

      <div style={{ marginBottom: "15px" }}>
        <button
          onClick={handleAddToCart}
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px",
            backgroundColor: loading ? "#ccc" : "#28a745",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "⏳ Adding..." : "➕ Add Test Product to Cart"}
        </button>
      </div>

      <div style={{ fontSize: "11px", color: "#666" }}>
        <div>• Guest users should be able to add items</div>
        <div>• Items should persist across page reloads</div>
        <div>• After login, guest cart should merge</div>
      </div>
    </div>
  );
};

export default CartTestImproved;
