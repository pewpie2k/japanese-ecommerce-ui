// components/Cart/CartSummary.jsx
import React from "react";
import { useCartManagement } from "../../hooks/useCartManagement";
import { useAuth } from "../../hooks/useAuth";

const CartSummary = ({
  showItemCount = true,
  showCoupon = true,
  showGuestNotice = true,
  className = "",
  compact = false,
}) => {
  const { cart, loading } = useCartManagement();
  const { user } = useAuth();

  if (loading) {
    return (
      <div className={`cart-summary ${className} loading`}>
        <div className="cart-summary__skeleton">
          <div className="skeleton-line"></div>
          <div className="skeleton-line"></div>
          <div className="skeleton-line"></div>
        </div>
      </div>
    );
  }

  if (cart.isEmpty) {
    return (
      <div className={`cart-summary ${className} empty`}>
        <div className="cart-summary__empty">
          <span className="cart-icon">🛒</span>
          <span>Giỏ hàng trống</span>
        </div>
      </div>
    );
  }

  const formatPrice = (price) => {
    return price?.toLocaleString("vi-VN") + "đ";
  };

  return (
    <div className={`cart-summary ${className} ${compact ? "compact" : ""}`}>
      {/* Item count */}
      {showItemCount && (
        <div className="cart-summary__item-count">
          <span className="cart-icon">🛒</span>
          <span>
            {cart.itemCount} sản phẩm ({cart.totalItems} món)
          </span>
        </div>
      )}

      {/* Price breakdown */}
      <div className="cart-summary__prices">
        {!compact && (
          <div className="cart-summary__line">
            <span>Tạm tính:</span>
            <span>{formatPrice(cart.total)}</span>
          </div>
        )}

        {/* Coupon discount */}
        {showCoupon && cart.coupon && (
          <div className="cart-summary__line cart-summary__discount">
            <span>Giảm giá ({cart.coupon.code}):</span>
            <span className="discount-amount">
              -{formatPrice(cart.coupon.discountAmount)}
            </span>
          </div>
        )}

        {/* Total */}
        <div className="cart-summary__line cart-summary__total">
          <span>Tổng cộng:</span>
          <span className="total-amount">{formatPrice(cart.totalAmount)}</span>
        </div>
      </div>

      {/* Guest cart notice */}
      {showGuestNotice && cart.isGuestCart && !user && (
        <div className="cart-summary__guest-notice">
          <span className="guest-icon">👤</span>
          <span>Đăng nhập để lưu giỏ hàng</span>
        </div>
      )}

      {/* Coupon info */}
      {showCoupon && cart.coupon && !compact && (
        <div className="cart-summary__coupon-info">
          <div className="coupon-badge">
            <span className="coupon-icon">🎫</span>
            <span>Mã: {cart.coupon.code}</span>
            <span className="coupon-discount">
              {cart.coupon.discountType === "Percentage"
                ? `${cart.coupon.discountValue}%`
                : formatPrice(cart.coupon.discountValue)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartSummary;
