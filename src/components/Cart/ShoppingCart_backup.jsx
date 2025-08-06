import React, { useState } from "react";
import { X, Plus, Minus, ShoppingBag, Trash2, Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatPrice } from "../../utils/dataTransform";
import { useCartManagement } from "../../hooks/useCartManagement";
import { useAuth } from "../../hooks/useAuth";
import CartSummary from "./CartSummary";
import QuantitySelector from "./QuantitySelector";
import CouponInput from "./CouponInput";

const ShoppingCart = ({
  isOpen,
  onClose,
  className = "",
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, loading, error, actions } = useCartManagement();
  const [notifications, setNotifications] = useState([]);

  // Debug log cart items (console only)
  console.log("🛒 ShoppingCart component cart:", cart);
  console.log("🛒 Cart items length:", cart?.items?.length || 0);

  const addNotification = (type, message) => {
    const notification = {
      id: Date.now(),
      type,
      message,
    };
    setNotifications((prev) => [...prev, notification]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== notification.id));
    }, 3000);
  };

  const handleRemoveItem = async (item) => {
    try {
      const result = await actions.removeItem(item.productId, false);
      
      if (result.requiresConfirmation) {
        const confirmed = window.confirm(result.message);
        if (confirmed) {
          const finalResult = await actions.removeItem(item.productId, true);
          if (finalResult.success) {
            addNotification("success", finalResult.message);
          }
        }
      } else if (result.success) {
        addNotification("success", result.message);
      }
    } catch (error) {
      console.error("Error removing item:", error);
      addNotification("error", "Không thể xóa sản phẩm");
    }
  };

  const handleClearCart = async () => {
    try {
      const result = await actions.clearAll(false);
      
      if (result.requiresConfirmation) {
        const confirmed = window.confirm(result.message);
        if (confirmed) {
          const finalResult = await actions.clearAll(true);
          if (finalResult.success) {
            addNotification("success", finalResult.message);
          }
        }
      } else if (result.success) {
        addNotification("success", result.message);
      }
    } catch (error) {
      console.error("Error clearing cart:", error);
      addNotification("error", "Không thể xóa giỏ hàng");
    }
  };

  const handleAddToWishlist = async (item) => {
    // TODO: Implement wishlist functionality
    addNotification("info", "Chức năng yêu thích sẽ được cập nhật sớm");
  };

  const handleCheckout = () => {
    if (cart.isEmpty) {
      addNotification("warning", "Giỏ hàng trống");
      return;
    }

    if (cart.isGuestCart && !user) {
      // Redirect to login with cart preservation
      navigate("/auth?redirect=checkout");
    } else {
      navigate("/checkout");
    }
    
    onClose && onClose();
  };

  const handleContinueShopping = () => {
    navigate("/products");
    onClose && onClose();
  };

  if (!isOpen) return null;
      quantity: quantity,
      subtotal: unitPrice * quantity,
    });
    if (isNaN(unitPrice) || isNaN(quantity)) return sum;
    return sum + unitPrice * quantity;
  }, 0);
  const shipping = subtotal > 500000 ? 0 : 30000; // Free shipping over 500k
  const tax = subtotal * 0.1; // 10% VAT
  const total = subtotal + shipping + tax;

  const handleQuantityChange = async (itemId, change) => {
    const item = cartItems.find((item) => item.id === itemId);
    if (item) {
      const newQuantity = Math.max(1, item.quantity + change);
      const result = await updateQuantity(itemId, newQuantity);
      if (result && !result.success) {
        addNotification("error", result.message);
      }
    }
  };

  const handleRemoveFromCart = async (itemId) => {
    const result = await removeFromCart(itemId);
    if (result) {
      if (result.success) {
        addNotification("success", "Đã xóa khỏi giỏ hàng");
      } else {
        addNotification("error", result.message);
      }
    }
  };

  const handleMoveToWishlist = async (item) => {
    try {
      await addToWishlist(item.id);
      await handleRemoveFromCart(item.id);
      addNotification("success", "Đã chuyển vào danh sách yêu thích");
    } catch (error) {
      console.error("Error moving to wishlist:", error);
      addNotification("error", "Không thể chuyển vào danh sách yêu thích");
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      addNotification("error", "Vui lòng nhập mã giảm giá");
      return;
    }

    setCouponLoading(true);
    try {
      const result = await applyCoupon(couponCode.trim());
      if (result.success) {
        addNotification("success", result.message);
        setCouponCode("");
      } else {
        addNotification("error", result.message);
      }
    } catch (error) {
      console.error("Error applying coupon:", error);
      addNotification("error", "Không thể áp dụng mã giảm giá");
    } finally {
      setCouponLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 cart-overlay z-50 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Cart Sidebar */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 flex flex-col cart-slide-enter-active">
        {/* Notifications */}
        <div className="fixed top-4 right-4 z-[60] space-y-2">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-3 rounded-lg shadow-lg max-w-sm ${
                notification.type === "success" ? "bg-green-500" : "bg-red-500"
              } text-white text-sm`}
            >
              {notification.message}
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-red-500 to-pink-500 text-white">
          <div className="flex items-center space-x-3">
            <ShoppingBag className="w-6 h-6" />
            <h2 className="text-xl font-bold">Giỏ Hàng</h2>
            <span className="bg-white text-red-500 px-2 py-1 rounded-full text-sm font-semibold animate-pulse">
              {cartItems.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-600"></div>
            <span className="ml-2 text-gray-600">Đang tải...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 m-4">
            <div className="text-red-700 text-sm">{error}</div>
          </div>
        )}

        {cartItems.length === 0 && !loading ? (
          /* Empty Cart */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4 cart-empty-icon">
              <ShoppingBag className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Giỏ hàng trống
            </h3>
            <p className="text-gray-600 mb-6">
              Thêm sản phẩm vào giỏ hàng để bắt đầu mua sắm
            </p>
            <button
              onClick={onClose}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 hover:scale-105"
            >
              Tiếp Tục Mua Sắm
            </button>
          </div>
        ) : (
          !loading && (
            <>
              {/* Cart Items */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 cart-scrollbar">
                {cartItems.map((item, index) => (
                  <div
                    key={item.id}
                    className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 cart-item-enter"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex space-x-4">
                      {/* Product Image */}
                      <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={
                            item.product?.mainImage ||
                            item.productImage ||
                            item.image ||
                            "/images/placeholder.jpg"
                          }
                          alt={
                            item.product?.name || item.productName || item.name
                          }
                          className="w-full h-full object-cover transition-transform duration-200 hover:scale-110"
                        />
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate mb-1">
                          {item.product?.name || item.productName || item.name}
                        </h3>
                        <p className="text-sm text-gray-500 mb-2">
                          SKU:{" "}
                          {item.product?.sku ||
                            item.productSku ||
                            item.sku ||
                            "N/A"}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="text-lg font-bold text-[#8B4513]">
                            {formatPrice(item.unitPrice || item.price || 0)}
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex items-center border border-gray-300 rounded-lg">
                            <button
                              onClick={() => handleQuantityChange(item.id, -1)}
                              disabled={item.quantity <= 1 || loading}
                              className="p-2 hover:bg-gray-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-l-lg quantity-btn"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="px-4 py-2 font-medium min-w-[60px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => handleQuantityChange(item.id, 1)}
                              disabled={loading}
                              className="p-2 hover:bg-gray-100 transition-all duration-200 rounded-r-lg quantity-btn disabled:opacity-50"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleMoveToWishlist(item)}
                              disabled={loading}
                              className="p-2 text-gray-400 hover:text-pink-500 transition-all duration-200 hover:scale-110 disabled:opacity-50"
                              title="Chuyển vào yêu thích"
                            >
                              <Heart className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleRemoveFromCart(item.id)}
                              disabled={loading}
                              className="p-2 text-gray-400 hover:text-red-500 transition-all duration-200 hover:scale-110 disabled:opacity-50"
                              title="Xóa khỏi giỏ hàng"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        {/* Item Total */}
                        <div className="mt-2 text-right">
                          <span className="text-sm text-gray-600">Tổng: </span>
                          <span className="font-semibold text-gray-800">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Cart Summary */}
              <div className="border-t border-gray-200 p-6 bg-gray-50">
                {/* Promo Code */}
                <div className="mb-4">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="Mã giảm giá"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      disabled={loading}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:opacity-50"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={loading || couponLoading || !couponCode.trim()}
                      className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                      {couponLoading ? "..." : "Áp dụng"}
                    </button>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Tạm tính:</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Phí vận chuyển:</span>
                    <span>
                      {shipping === 0 ? (
                        <span className="text-green-600 font-medium">
                          Miễn phí
                        </span>
                      ) : (
                        formatPrice(shipping)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>VAT (10%):</span>
                    <span>{formatPrice(tax)}</span>
                  </div>
                  <div className="border-t border-gray-300 pt-2">
                    <div className="flex justify-between text-lg font-bold text-gray-800">
                      <span>Tổng cộng:</span>
                      <span className="text-red-500">{formatPrice(total)}</span>
                    </div>
                  </div>
                </div>

                {/* Free Shipping Notice */}
                {shipping > 0 && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                      💡 Mua thêm {formatPrice(500000 - subtotal)} để được{" "}
                      <span className="font-semibold">miễn phí vận chuyển</span>
                    </p>
                  </div>
                )}

                {/* Checkout Button */}
                <button
                  onClick={onCheckout}
                  disabled={loading || cartItems.length === 0}
                  className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 checkout-btn disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading
                    ? "Đang xử lý..."
                    : `Thanh Toán • ${formatPrice(total)}`}
                </button>

                {/* Continue Shopping */}
                <button
                  onClick={onClose}
                  className="w-full mt-3 text-gray-600 hover:text-gray-800 py-2 font-medium transition-colors duration-200"
                >
                  Tiếp tục mua sắm
                </button>
              </div>
            </>
          )
        )}
      </div>
    </>
  );
};

export default ShoppingCart;
