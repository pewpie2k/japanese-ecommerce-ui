import React, { useState } from "react";
import {
  MapPin,
  Truck,
  CreditCard,
  Package,
  Edit3,
  CheckCircle,
  Shield,
} from "lucide-react";
import { formatPrice } from "../../../utils/dataTransform";

const Step2OrderConfirmation = ({
  selectedAddress,
  selectedShipping,
  appliedCoupon,
  orderNotes,
  setOrderNotes,
  cart,
  orderSummary,
  useRewardPoints,
  rewardPointsAmount,
  onPrevStep,
  onCreateOrder,
  errors,
  loading,
}) => {
  const [agreeTerms, setAgreeTerms] = useState(true);

  // COD payment method info
  const codPaymentMethod = {
    id: "cod",
    name: "COD - Thanh toán khi nhận",
    description: "Thanh toán bằng tiền mặt khi nhận hàng",
    icon: "💵",
  };

  // Generate order number for display
  const orderNumber = `DH${Date.now().toString().slice(-6)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Main Content - Left Side */}
      <div className="lg:col-span-2 space-y-8">
        {/* Progress Indicator */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
              ●
            </div>
            <div className="w-12 h-px bg-red-500 mx-2"></div>
            <div className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
              ●
            </div>
          </div>
          <span className="text-lg font-semibold text-gray-800">
            Xác nhận đơn hàng
          </span>
        </div>

        {/* ✅ THÔNG TIN ĐÃ XÁC NHẬN */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">
            ✅ THÔNG TIN ĐÃ XÁC NHẬN
          </h2>

          {/* Shipping Summary */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800 flex items-center">
                📍 Giao đến:
              </h3>
              <button
                onClick={() => onPrevStep(1)}
                className="text-red-500 hover:text-red-600 text-sm flex items-center transition-colors"
              >
                <Edit3 className="w-3 h-3 mr-1" />
                [Sửa]
              </button>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-1">
                <p className="font-medium text-gray-800">
                  👤 {selectedAddress?.fullName}
                </p>
                <p className="text-gray-600">
                  📱 {selectedAddress?.phoneNumber}
                </p>
                <p className="text-gray-600 text-sm">
                  📍 {selectedAddress?.addressLine1}
                  {selectedAddress?.addressLine2 &&
                    `, ${selectedAddress.addressLine2}`}
                </p>
                <p className="text-gray-600 text-sm">
                  {selectedAddress?.ward}, {selectedAddress?.district},{" "}
                  {selectedAddress?.city}
                </p>
              </div>
            </div>
          </div>

          {/* Method Summary */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800">
                🚚 Vận chuyển & Thanh toán:
              </h3>
              <button
                onClick={() => onPrevStep(1)}
                className="text-red-500 hover:text-red-600 text-sm flex items-center transition-colors"
              >
                <Edit3 className="w-3 h-3 mr-1" />
                [Sửa]
              </button>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-800">
                      📦 COD - Thanh toán khi nhận
                    </p>
                    <p className="text-sm text-gray-600">
                      🕒 3-5 ngày làm việc
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">💰 Phí vận chuyển:</p>
                    <p className="font-semibold text-gray-800">30,000đ</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 📦 SẢN PHẨM TRONG ĐƠN HÀNG */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <Package className="w-5 h-5 mr-2 text-red-500" />
            📦 SẢN PHẨM TRONG ĐƠN HÀNG
          </h2>

          <div className="space-y-4">
            {cart.items.map((item) => (
              <div key={item.productId} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-start space-x-4">
                  <img
                    src={item.product?.mainImage || "/placeholder-image.jpg"}
                    alt={item.product?.name}
                    className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800 mb-1">
                      🖼️ {item.product?.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-1">
                      {item.product?.description || "Sản phẩm chất lượng cao"}
                    </p>
                    <div className="flex justify-between items-center">
                      <div className="space-y-1">
                        <p className="text-sm text-gray-600">
                          x{item.quantity} • {formatPrice(item.unitPrice)}
                        </p>
                        {item.product?.sku && (
                          <p className="text-xs text-gray-500">
                            SKU: {item.product.sku}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-800">
                          {formatPrice(item.totalPrice)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary in Items Section */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">
                  Tạm tính ({cart.itemCount} sản phẩm)
                </span>
                <span className="font-medium">
                  {formatPrice(orderSummary.subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Phí vận chuyển</span>
                <span className="font-medium">
                  {orderSummary.shippingFee === 0
                    ? "Miễn phí"
                    : formatPrice(orderSummary.shippingFee)}
                </span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Giảm giá ({appliedCoupon.code})</span>
                  <span className="font-medium">
                    -{formatPrice(orderSummary.discount)}
                  </span>
                </div>
              )}

              {useRewardPoints && rewardPointsAmount > 0 && (
                <div className="flex justify-between text-sm text-blue-600">
                  <span>Điểm thưởng</span>
                  <span className="font-medium">
                    -{formatPrice(rewardPointsAmount)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-3">
                <span>Tổng cộng</span>
                <span className="text-red-600">
                  {formatPrice(orderSummary.total)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 📝 GHI CHÚ ĐƠN HÀNG */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            📝 GHI CHÚ ĐƠN HÀNG
          </h2>
          <textarea
            placeholder="Gọi điện trước khi giao, để hàng tại bảo vệ nếu không có người nhận..."
            value={orderNotes}
            onChange={(e) => setOrderNotes(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none transition-colors"
          />
          <p className="text-xs text-gray-500 mt-2">
            Ví dụ: Gọi điện trước khi giao, giao vào buổi chiều, để hàng tại bảo
            vệ...
          </p>
        </div>

        {/* ⚖️ ĐIỀU KHOẢN */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            ⚖️ ĐIỀU KHOẢN
          </h2>
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="agreeTerms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500 focus:ring-2 mt-0.5"
            />
            <label htmlFor="agreeTerms" className="text-sm text-gray-700">
              ☑️ Tôi đã đọc và đồng ý với{" "}
              <a
                href="/terms"
                className="text-red-500 hover:text-red-600 underline"
              >
                [Điều khoản sử dụng]
              </a>{" "}
              và{" "}
              <a
                href="/privacy"
                className="text-red-500 hover:text-red-600 underline"
              >
                [Chính sách bảo mật]
              </a>
            </label>
          </div>

          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700">
              💡 Lưu ý: Đơn hàng sẽ được xử lý trong 1-2 giờ làm việc
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between">
          <button
            onClick={() => onPrevStep(1)}
            className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all"
          >
            [← Quay lại]
          </button>
          <button
            onClick={onCreateOrder}
            disabled={!agreeTerms || loading}
            className="px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold text-lg"
          >
            {loading
              ? "Đang xử lý..."
              : `[🛒 ĐẶT HÀNG] [${formatPrice(orderSummary.total)}]`}
          </button>
        </div>

        {/* Error Display */}
        {errors.general && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-red-700">
              <span className="font-medium">⚠️ Có lỗi xảy ra:</span>
              <span>{errors.general}</span>
            </div>
          </div>
        )}
      </div>

      {/* Sidebar - Order Summary */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-6">
          {/* 📦 TỔNG KẾT ĐƠN HÀNG */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              📦 TỔNG KẾT ĐƠN HÀNG
            </h3>
            <div className="space-y-2 text-sm border-b border-gray-200 pb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">📊 Order #{orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">
                  📦 {cart.itemCount} sản phẩm
                </span>
              </div>
              <div className="flex justify-between font-medium">
                <span className="text-gray-600">
                  💰 {formatPrice(orderSummary.total)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">🚚 COD - 3-5 ngày</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">
                  📍 {selectedAddress?.city}
                </span>
              </div>
            </div>
          </div>

          {/* 💳 THANH TOÁN */}
          <div>
            <h4 className="font-semibold text-gray-800 mb-4">💳 THANH TOÁN</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Tạm tính:</span>
                <span className="font-medium">
                  {formatPrice(orderSummary.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Vận chuyển:</span>
                <span className="font-medium">
                  {formatPrice(orderSummary.shippingFee)}
                </span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-green-600">
                  <span>Giảm giá:</span>
                  <span className="font-medium">
                    -{formatPrice(orderSummary.discount)}
                  </span>
                </div>
              )}
              {useRewardPoints && rewardPointsAmount > 0 && (
                <div className="flex justify-between text-blue-600">
                  <span>Điểm thưởng:</span>
                  <span className="font-medium">
                    -{formatPrice(rewardPointsAmount)}
                  </span>
                </div>
              )}
              <div className="border-t border-gray-200 pt-2 mt-2">
                <div className="flex justify-between font-bold text-lg">
                  <span>THÀNH TIỀN:</span>
                  <span className="text-red-600">
                    {formatPrice(orderSummary.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Security Badge */}
          <div className="mt-6 p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center space-x-2 text-green-700">
              <Shield className="w-4 h-4" />
              <span className="text-sm font-medium">Thanh toán an toàn</span>
            </div>
            <p className="text-xs text-green-600 mt-1">
              Thông tin của bạn được bảo vệ bằng mã hóa SSL 256-bit
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Step2OrderConfirmation;
