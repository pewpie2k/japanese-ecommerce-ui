// Yêu cầu cài đặt (nếu chưa có):
// npm install clsx lucide-react prop-types

// components/Cart/CouponInput.jsx
import React, { useState } from "react";
import PropTypes from "prop-types"; // 1. Import PropTypes
import { useCartManagement } from "../../hooks/useCartManagement";
import { Loader2, AlertCircle, Ticket, X } from "lucide-react";
import clsx from "clsx";

const CouponInput = ({
  onApplied = null,
  onRemoved = null,
  className = "",
  placeholder = "Nhập mã giảm giá",
  disabled = false,
}) => {
  const [couponCode, setCouponCode] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  // 2. State quản lý lỗi nội tuyến (Cải tiến UX)
  const [error, setError] = useState(null);

  const { cart, actions } = useCartManagement();

  // 3. Tách biệt logic xử lý
  const handleInputChange = (e) => {
    // Xóa lỗi ngay khi người dùng bắt đầu nhập lại
    if (error) setError(null);
    setCouponCode(e.target.value.toUpperCase());
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!couponCode.trim() || isApplying || disabled) return;

    setIsApplying(true);
    setError(null); // Xóa lỗi cũ

    try {
      console.log("🎫 CouponInput: Applying coupon", couponCode.trim());
      const result = await actions.applyCouponCode(couponCode.trim());

      if (result.success) {
        setCouponCode("");
        if (window.showNotification) {
          window.showNotification(
            result.message || "Áp dụng mã giảm giá thành công",
            "success"
          );
        }
        if (onApplied) onApplied(result);
      } else {
        // 4. Set lỗi nội tuyến khi API thất bại
        const errorMessage = result.message || "Mã giảm giá không hợp lệ";
        setError(errorMessage);
        if (window.showNotification) {
          window.showNotification(errorMessage, "error");
        }
      }
    } catch (err) {
      console.error("❌ CouponInput apply error:", err);
      const errorMessage = "Có lỗi xảy ra khi áp dụng mã giảm giá";
      setError(errorMessage); // 4. Set lỗi nội tuyến khi có exception
      if (window.showNotification) {
        window.showNotification(errorMessage, "error");
      }
    } finally {
      setIsApplying(false);
    }
  };

  const handleRemove = async () => {
    if (isRemoving || disabled) return;

    setIsRemoving(true);
    try {
      console.log("🗑️ CouponInput: Removing coupon", cart.coupon?.code);
      const result = await actions.removeCouponCode();

      if (result.success) {
        if (window.showNotification) {
          window.showNotification(
            result.message || "Đã xóa mã giảm giá",
            "success"
          );
        }
        if (onRemoved) onRemoved(result);
      } else {
        if (window.showNotification) {
          window.showNotification(
            result.message || "Không thể xóa mã giảm giá",
            "error"
          );
        }
      }
    } catch (error) {
      console.error("❌ CouponInput remove error:", error);
      if (window.showNotification) {
        window.showNotification("Có lỗi xảy ra khi xóa mã giảm giá", "error");
      }
    } finally {
      setIsRemoving(false);
    }
  };

  const hasError = !!error;

  // 5. Render: Tái cấu trúc với TailwindCSS và Icon
  return (
    <div className={clsx("w-full", className)}>
      {cart.coupon ? (
        // ----- TRẠNG THÁI ĐÃ ÁP DỤNG (APPLIED VIEW) -----
        <div
          className={clsx(
            "flex items-center justify-between",
            "p-3 rounded-lg border",
            "bg-green-50 border-green-200 text-green-800"
          )}
        >
          <div className="flex items-center space-x-2">
            <Ticket className="w-5 h-5 flex-shrink-0" />
            <div className="flex flex-col">
              <span className="text-sm font-semibold">{cart.coupon.code}</span>
              <span className="text-xs font-medium">
                Giảm {cart.coupon.discountAmount?.toLocaleString("vi-VN")}đ
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            disabled={isRemoving || disabled}
            aria-label="Xóa mã giảm giá"
            className={clsx(
              "p-1 rounded-full",
              "text-green-600 hover:text-red-500 hover:bg-red-100",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "transition-colors"
            )}
          >
            {isRemoving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <X className="w-5 h-5" />
            )}
          </button>
        </div>
      ) : (
        // ----- TRẠNG THÁI FORM NHẬP LIỆU (FORM VIEW) -----
        <form onSubmit={handleApply} className="space-y-2">
          {/* 6. Thêm Label ẩn cho Accessibility */}
          <label htmlFor="coupon-input" className="sr-only">
            {placeholder}
          </label>
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <input
                id="coupon-input"
                type="text"
                placeholder={placeholder}
                value={couponCode}
                onChange={handleInputChange}
                disabled={isApplying || disabled}
                maxLength={20}
                autoComplete="off"
                aria-invalid={hasError}
                aria-describedby={hasError ? "coupon-error-message" : undefined}
                className={clsx(
                  "w-full px-4 py-3 text-sm font-medium",
                  "border rounded-lg shadow-sm",
                  "placeholder-gray-400 text-gray-900",
                  "transition-all duration-200 ease-in-out",
                  "focus:outline-none focus:ring-2",
                  {
                    "border-red-500 focus:ring-red-500 focus:border-red-500":
                      hasError,
                    "border-gray-300 focus:ring-blue-500 focus:border-blue-500":
                      !hasError,
                    "bg-gray-50 cursor-not-allowed opacity-70":
                      isApplying || disabled,
                  }
                )}
              />
            </div>
            <button
              type="submit"
              disabled={!couponCode.trim() || isApplying || disabled}
              className={clsx(
                "flex-shrink-0 px-5 py-3 text-sm font-semibold text-white",
                "rounded-lg shadow-sm",
                "flex items-center justify-center space-x-2",
                "transition-all duration-200 ease-in-out",
                "bg-blue-600 hover:bg-blue-700",
                "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-blue-500"
              )}
            >
              {isApplying && (
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              )}
              <span>{isApplying ? "Đang kiểm tra..." : "Áp dụng"}</span>
            </button>
          </div>

          {/* 7. Hiển thị Lỗi Nội tuyến (Inline Error) */}
          {hasError && (
            <div
              id="coupon-error-message"
              role="alert"
              className="flex items-center space-x-1.5 text-sm font-medium text-red-600"
            >
              <AlertCircle
                className="h-4 w-4 flex-shrink-0"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {/* 8. Hiển thị Gợi ý (Tip) */}
          {cart.isEmpty && (
            <p className="text-xs text-center text-gray-500 pt-1">
              Thêm sản phẩm vào giỏ để sử dụng mã giảm giá
            </p>
          )}
        </form>
      )}
    </div>
  );
};

// 9. Khai báo PropTypes
CouponInput.propTypes = {
  /** Callback được gọi khi áp dụng coupon thành công */
  onApplied: PropTypes.func,
  /** Callback được gọi khi gỡ coupon thành công */
  onRemoved: PropTypes.func,
  /** Class CSS tùy chỉnh cho thẻ div ngoài cùng */
  className: PropTypes.string,
  /** Chữ placeholder cho ô input */
  placeholder: PropTypes.string,
  /** Vô hiệu hóa toàn bộ component (input và buttons) */
  disabled: PropTypes.bool,
};

export default CouponInput;
