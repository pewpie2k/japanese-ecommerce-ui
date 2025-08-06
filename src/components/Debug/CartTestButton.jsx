import React from "react";
import { useCart } from "../../hooks";

const CartTestButton = () => {
  const { addToCart: addToCartContext } = useCart();

  const testProduct = {
    id: 1,
    name: "Test Product - Sake Premium",
    price: 250000,
    image:
      "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=300&h=300&fit=crop",
  };

  const handleTestAddToCart = async () => {
    try {
      console.log("🧪 Testing add to cart with product:", testProduct);
      const result = await addToCartContext(testProduct);
      console.log("🧪 Test add to cart result:", result);

      if (result && result.success) {
        alert("✅ Thêm sản phẩm thành công!");
      } else {
        alert("❌ Lỗi: " + (result?.message || "Không thể thêm sản phẩm"));
      }
    } catch (error) {
      console.error("🧪 Test add to cart error:", error);
      alert("❌ Lỗi: " + error.message);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <button
        onClick={handleTestAddToCart}
        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg"
      >
        🧪 Test Add to Cart
      </button>
    </div>
  );
};

export default CartTestButton;
