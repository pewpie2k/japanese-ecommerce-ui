import React, { useState } from "react";
import { X, Plus, Minus, ShoppingBag, Trash2, Heart } from "lucide-react";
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

  return (
    <div className={`shopping-cart-overlay ${className}`}>
      <div className="shopping-cart-container">
        {/* Header */}
        <div className="shopping-cart-header">
          <h2 className="shopping-cart-title">
            <ShoppingBag className="icon" />
            Giỏ hàng của bạn
          </h2>
          <button
            onClick={onClose}
            className="close-btn"
            aria-label="Đóng giỏ hàng"
          >
            <X className="icon" />
          </button>
        </div>

        {/* Notifications */}
        {notifications.length > 0 && (
          <div className="notifications">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification notification--${notification.type}`}
              >
                {notification.message}
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="error-state">
            <p>Có lỗi xảy ra: {error}</p>
            <button onClick={actions.refresh} className="retry-btn">
              Thử lại
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="loading-state">
            <div className="spinner">⟳</div>
            <p>Đang tải giỏ hàng...</p>
          </div>
        )}

        {/* Empty cart */}
        {!loading && cart.isEmpty && (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h3>Giỏ hàng của bạn đang trống</h3>
            <p>Hãy thêm một số sản phẩm tuyệt vời!</p>
            <button
              onClick={handleContinueShopping}
              className="continue-shopping-btn"
            >
              Tiếp tục mua sắm
            </button>
          </div>
        )}

        {/* Cart items */}
        {!loading && cart.hasItems && (
          <>
            <div className="shopping-cart-content">
              <div className="cart-items">
                {cart.items.map((item) => (
                  <div key={item.id} className="cart-item">
                    <div className="item-image">
                      <img
                        src={
                          item.product?.mainImage || "/api/placeholder/80/80"
                        }
                        alt={item.product?.name || "Product"}
                        onError={(e) => {
                          e.target.src = "/api/placeholder/80/80";
                        }}
                      />
                    </div>

                    <div className="item-details">
                      <h4 className="item-name">
                        {item.product?.name || "Unknown Product"}
                      </h4>

                      {item.product?.brand && (
                        <p className="item-brand">{item.product.brand.name}</p>
                      )}

                      <div className="item-price">
                        <span className="current-price">
                          {formatPrice(item.unitPrice)}
                        </span>
                        {item.product?.originalPrice &&
                          item.product.originalPrice > item.unitPrice && (
                            <span className="original-price">
                              {formatPrice(item.product.originalPrice)}
                            </span>
                          )}
                      </div>

                      {/* Custom options */}
                      {item.customOptions &&
                        Object.keys(item.customOptions).length > 0 && (
                          <div className="item-options">
                            {Object.entries(item.customOptions).map(
                              ([key, value]) => (
                                <span key={key} className="option">
                                  {key}: {value}
                                </span>
                              )
                            )}
                          </div>
                        )}
                    </div>

                    <div className="item-actions">
                      <QuantitySelector
                        item={item}
                        size="small"
                        onUpdate={() => {
                          // Quantity updated, no additional action needed
                        }}
                      />

                      <div className="item-total">
                        {formatPrice(item.totalPrice)}
                      </div>

                      <div className="action-buttons">
                        <button
                          onClick={() => handleAddToWishlist(item)}
                          className="wishlist-btn"
                          title="Thêm vào yêu thích"
                        >
                          <Heart className="icon" />
                        </button>

                        <button
                          onClick={() => handleRemoveItem(item)}
                          className="remove-btn"
                          title="Xóa khỏi giỏ hàng"
                        >
                          <Trash2 className="icon" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cart summary and actions */}
            <div className="shopping-cart-footer">
              {/* Coupon section */}
              <div className="coupon-section">
                <CouponInput
                  onApplied={() =>
                    addNotification("success", "Áp dụng mã giảm giá thành công")
                  }
                  onRemoved={() =>
                    addNotification("success", "Đã xóa mã giảm giá")
                  }
                />
              </div>

              {/* Cart summary */}
              <CartSummary
                showItemCount={true}
                showCoupon={false} // Already shown in coupon section
                showGuestNotice={true}
                className="cart-summary-footer"
              />

              {/* Action buttons */}
              <div className="cart-actions">
                <button
                  onClick={handleContinueShopping}
                  className="continue-shopping-btn secondary"
                >
                  Tiếp tục mua sắm
                </button>

                <button
                  onClick={handleCheckout}
                  className="checkout-btn primary"
                  disabled={cart.isEmpty}
                >
                  Thanh toán ({formatPrice(cart.totalAmount)})
                </button>
              </div>

              {/* Additional actions */}
              <div className="additional-actions">
                <button
                  onClick={handleClearCart}
                  className="clear-cart-btn"
                  disabled={cart.isEmpty}
                >
                  Xóa toàn bộ giỏ hàng
                </button>
              </div>

              {/* Guest cart notice */}
              {cart.isGuestCart && !user && (
                <div className="guest-notice">
                  <p>
                    💡 <strong>Đăng nhập</strong> để lưu giỏ hàng và nhận ưu đãi
                    độc quyền!
                  </p>
                  <button
                    onClick={() => navigate("/auth")}
                    className="login-btn"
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
  );
};

export default ShoppingCart;
