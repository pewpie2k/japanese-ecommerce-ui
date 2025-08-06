import React, { useState } from "react";
import "./cart-styles.css";
import { X, Plus, Minus, ShoppingBag, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatPrice } from "../../utils/dataTransform";
import { useCartManagement } from "../../hooks/useCartManagement";
import { useAuth } from "../../hooks/useAuth";
import CartSummary from "./CartSummary";
import QuantitySelector from "./QuantitySelector";
import CouponInput from "./CouponInput";

const ShoppingCart = ({ isOpen, onClose, className = "" }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, loading, error, actions } = useCartManagement();
  const [notifications, setNotifications] = useState([]);
  const [pendingRemoval, setPendingRemoval] = useState(null); // For confirmation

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

    // Don't auto-remove confirm notifications
    if (type !== "confirm") {
      setTimeout(() => {
        setNotifications((prev) =>
          prev.filter((n) => n.id !== notification.id)
        );
      }, 3000);
    }
  };

  const handleRemoveItem = async (item) => {
    const productName =
      item.productName || item.product?.name || "sản phẩm này";

    // Set pending removal for confirmation notification
    setPendingRemoval(item);

    // Add confirmation notification
    addNotification(
      "confirm",
      `Bạn có chắc muốn xóa "${productName}" khỏi giỏ hàng?`
    );
  };

  const confirmRemoveItem = async (item) => {
    try {
      // Clear confirmation notification first
      setNotifications((prev) => prev.filter((n) => n.type !== "confirm"));
      setPendingRemoval(null);

      const result = await actions.removeItem(item.productId, true);

      if (result.success) {
        addNotification(
          "success",
          result.message || "Đã xóa sản phẩm khỏi giỏ hàng"
        );
      } else {
        addNotification("error", result.message || "Không thể xóa sản phẩm");
      }
    } catch (error) {
      console.error("Error removing item:", error);
      addNotification("error", "Không thể xóa sản phẩm");
    }
  };

  const cancelRemoval = () => {
    setPendingRemoval(null);
    // Remove any confirmation notifications
    setNotifications((prev) => prev.filter((n) => n.type !== "confirm"));
  };

  const handleQuantityUpdate = async (
    productId,
    newQuantity,
    currentQuantity
  ) => {
    if (newQuantity < 1 || newQuantity === currentQuantity) return;

    try {
      // Optimistic update - no loading state to prevent flashing
      await actions.updateItem(productId, newQuantity);
    } catch (error) {
      console.error("Error updating quantity:", error);
      addNotification("error", "Không thể cập nhật số lượng");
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

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Sidebar Cart */}
      <div
        className={`fixed top-0 right-0 h-full w-96 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center">
            <ShoppingBag className="w-5 h-5 mr-2" />
            Giỏ hàng
            {cart.hasItems && (
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {cart.itemCount}
              </span>
            )}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-200 rounded-full transition-colors"
            aria-label="Đóng giỏ hàng"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Notifications */}
        {notifications.length > 0 && (
          <div className="p-4 space-y-2">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-3 rounded-lg text-sm ${
                  notification.type === "success"
                    ? "bg-green-100 text-green-800"
                    : notification.type === "error"
                    ? "bg-red-100 text-red-800"
                    : notification.type === "warning"
                    ? "bg-yellow-100 text-yellow-800"
                    : notification.type === "confirm"
                    ? "bg-orange-100 text-orange-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex-1">{notification.message}</span>
                  {notification.type === "confirm" && pendingRemoval && (
                    <div className="flex space-x-2 ml-3">
                      <button
                        onClick={() => confirmRemoveItem(pendingRemoval)}
                        className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition-colors"
                      >
                        Xóa
                      </button>
                      <button
                        onClick={cancelRemoval}
                        className="px-3 py-1 bg-gray-500 text-white text-xs rounded hover:bg-gray-600 transition-colors"
                      >
                        Hủy
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="flex flex-col h-full">
          {/* Loading State */}
          {loading && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mx-auto mb-3"></div>
                <p className="text-gray-600">Đang cập nhật giỏ hàng...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="flex-1 flex items-center justify-center p-4">
              <div className="text-center">
                <p className="text-red-600 mb-3">Có lỗi xảy ra: {error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                >
                  Thử lại
                </button>
              </div>
            </div>
          )}

          {/* Empty Cart */}
          {!loading && cart.isEmpty && (
            <div className="flex-1 flex items-center justify-center p-4">
              <div className="text-center">
                <div className="text-6xl mb-4">🛒</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Giỏ hàng trống
                </h3>
                <p className="text-gray-600 mb-4">
                  Hãy thêm một số sản phẩm tuyệt vời!
                </p>
                <button
                  onClick={handleContinueShopping}
                  className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  Tiếp tục mua sắm
                </button>
              </div>
            </div>
          )}

          {/* Cart Items */}
          {!loading && cart.hasItems && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {cart.items.map((item) => {
                  // Debug: Log item data to console
                  console.log("Cart item data:", item);

                  // Handle different data structures from API
                  // Backend returns: productName, productImage, etc. directly on item
                  const productName =
                    item.productName || item.product?.name || "Unknown Product";
                  const productImage =
                    item.productImage ||
                    item.product?.mainImage ||
                    "/images/default-product.svg";
                  const unitPrice = item.unitPrice || 0;
                  const quantity = item.quantity || 0;
                  const totalPrice = item.totalPrice || unitPrice * quantity;

                  return (
                    <div
                      key={item.id || item.productId}
                      className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
                    >
                      {/* Product Image */}
                      <div className="flex-shrink-0">
                        <img
                          src={productImage}
                          alt={productName}
                          className="w-16 h-16 object-cover rounded-md"
                          onError={(e) => {
                            e.target.src = "/images/default-product.svg";
                          }}
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {productName}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {formatPrice(unitPrice)}
                        </p>

                        {item.product?.brand && (
                          <p className="text-xs text-gray-500">
                            {item.product.brand.name || item.product.brand}
                          </p>
                        )}

                        {/* Custom options */}
                        {item.customOptions &&
                          typeof item.customOptions === "object" &&
                          Object.keys(item.customOptions).length > 0 && (
                            <div className="mt-1 space-x-2">
                              {Object.entries(item.customOptions).map(
                                ([key, value]) => {
                                  // Only render if value is not an object or array
                                  if (
                                    typeof value === "object" ||
                                    value === null ||
                                    value === undefined
                                  ) {
                                    return null;
                                  }
                                  return (
                                    <span
                                      key={key}
                                      className="text-xs bg-gray-200 px-2 py-1 rounded"
                                    >
                                      {key}: {String(value)}
                                    </span>
                                  );
                                }
                              )}
                            </div>
                          )}

                        {/* Quantity Controls */}
                        <div className="flex items-center mt-2 space-x-2">
                          <button
                            onClick={() =>
                              handleQuantityUpdate(
                                item.productId,
                                quantity - 1,
                                quantity
                              )
                            }
                            disabled={quantity <= 1}
                            className="w-6 h-6 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50 transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-medium px-2 min-w-[24px] text-center">
                            {quantity}
                          </span>
                          <button
                            onClick={() =>
                              handleQuantityUpdate(
                                item.productId,
                                quantity + 1,
                                quantity
                              )
                            }
                            className="w-6 h-6 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>

                          <button
                            onClick={() => handleRemoveItem(item)}
                            className="p-1 text-gray-400 hover:text-red-500 transition-colors ml-2"
                            title="Xóa khỏi giỏ hàng"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">
                          {formatPrice(totalPrice)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Cart Footer */}
              <div className="border-t border-gray-200 p-4 space-y-4">
                {/* Coupon Section */}
                <CouponInput
                  onApplied={() =>
                    addNotification("success", "Áp dụng mã giảm giá thành công")
                  }
                  onRemoved={() =>
                    addNotification("success", "Đã xóa mã giảm giá")
                  }
                />

                {/* Price Summary */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Tạm tính:</span>
                    <span>
                      {formatPrice(
                        cart.total ||
                          cart.items.reduce(
                            (total, item) =>
                              total +
                              (item.totalPrice ||
                                item.unitPrice * item.quantity),
                            0
                          )
                      )}
                    </span>
                  </div>

                  {cart.coupon && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Giảm giá ({cart.coupon.code}):</span>
                      <span>
                        -{formatPrice(cart.coupon.discountAmount || 0)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-lg font-semibold border-t pt-2">
                    <span>Tổng cộng:</span>
                    <span className="text-red-600">
                      {formatPrice(
                        cart.totalAmount ||
                          cart.items.reduce(
                            (total, item) =>
                              total +
                              (item.totalPrice ||
                                item.unitPrice * item.quantity),
                            0
                          )
                      )}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <button
                    onClick={handleCheckout}
                    className="w-full bg-red-500 text-white py-3 px-4 rounded-lg hover:bg-red-600 transition-colors font-medium"
                    disabled={cart.isEmpty}
                  >
                    Thanh toán
                  </button>

                  <div className="flex space-x-2">
                    <button
                      onClick={handleContinueShopping}
                      className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                    >
                      Tiếp tục mua sắm
                    </button>

                    <button
                      onClick={handleClearCart}
                      className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                      disabled={cart.isEmpty}
                    >
                      Xóa toàn bộ
                    </button>
                  </div>
                </div>

                {/* Guest cart notice */}
                {cart.isGuestCart && !user && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      💡 <strong>Đăng nhập</strong> để lưu giỏ hàng và nhận ưu
                      đãi độc quyền!
                    </p>
                    <button
                      onClick={() => navigate("/auth")}
                      className="mt-2 text-sm bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition-colors"
                    >
                      Đăng nhập ngay
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default ShoppingCart;
