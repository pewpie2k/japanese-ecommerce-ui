import React, { useState } from "react";
import {
  MapPin,
  Plus,
  CheckCircle,
  Truck,
  Percent,
  Star,
  X,
  Loader2,
} from "lucide-react";
import AddressForm from "../AddressForm";
import { formatPrice } from "../../../utils/dataTransform";

const Step1DeliveryInfo = ({
  addresses,
  selectedAddress,
  onSelectAddress,
  selectedShipping,
  onAddAddress,
  onLoadShippingMethods,
  // Coupon & Rewards props
  couponCode,
  setCouponCode,
  appliedCoupon,
  setAppliedCoupon,
  onApplyCoupon,
  useRewardPoints,
  setUseRewardPoints,
  rewardPointsAmount,
  setRewardPointsAmount,
  user,
  cart,
  orderSummary,
  errors,
  loading,
}) => {
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);
  const [showCartDetails, setShowCartDetails] = useState(false);

  const handleAddAddress = async (addressData) => {
    const result = await onAddAddress(addressData);
    if (result.success) {
      setShowAddressForm(false);
      onSelectAddress(result.address);
      onLoadShippingMethods(result.address.id);
    }
    return result;
  };

  const handleSelectAddress = (address) => {
    onSelectAddress(address);
    onLoadShippingMethods(address.id);
  };

  // COD method - hiện tại chỉ hỗ trợ COD
  const codShippingMethod = {
    id: "cod",
    name: "COD - Thanh toán khi nhận",
    description: "3-5 ngày làm việc",
    price: 30000,
    icon: "📦",
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;

    setCouponLoading(true);
    try {
      const result = await onApplyCoupon(couponCode);
      if (result.success) {
        setCouponCode("");
      }
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
  };

  const handleRewardPointsChange = (checked) => {
    setUseRewardPoints(checked);
    if (checked && user?.points > 0) {
      // Mặc định sử dụng tối đa 50k điểm
      const maxPoints = Math.min(user.points, 50000);
      setRewardPointsAmount(maxPoints);
    } else {
      setRewardPointsAmount(0);
    }
  };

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
            <div className="w-12 h-px bg-gray-300 mx-2"></div>
            <div className="w-8 h-8 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center text-sm">
              ○
            </div>
          </div>
          <span className="text-lg font-semibold text-gray-800">
            Thông tin giao hàng
          </span>
        </div>

        {/* 📍 ĐỊA CHỈ GIAO HÀNG */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-red-500" />
              📍 ĐỊA CHỈ GIAO HÀNG
            </h2>
            <button
              onClick={() => setShowAddressForm(true)}
              className="flex items-center text-red-500 hover:text-red-600 font-medium transition-colors"
            >
              <Plus className="w-4 h-4 mr-1" />
              Thêm địa chỉ mới
            </button>
          </div>

          {/* Address Error */}
          {errors.address && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {errors.address}
            </div>
          )}

          {/* Address List */}
          <div className="grid gap-4">
            {addresses.map((address) => (
              <div
                key={address.id}
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  selectedAddress?.id === address.id
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                }`}
              >
                <div className="flex items-start justify-between">
                  <label className="flex items-start space-x-3 flex-1 cursor-pointer">
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddress?.id === address.id}
                      onChange={() => handleSelectAddress(address)}
                      className="w-4 h-4 text-red-600 mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="font-semibold text-gray-800">
                          📍 {address.fullName}
                        </span>
                        {address.isDefault && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            Mặc định
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 mb-1">
                        📱 {address.phoneNumber}
                      </p>
                      <p className="text-gray-600 text-sm">
                        📍 {address.addressLine1}
                        {address.addressLine2 && `, ${address.addressLine2}`}
                      </p>
                      <p className="text-gray-600 text-sm">
                        {address.ward}, {address.district}, {address.city}
                      </p>
                    </div>
                  </label>
                  <button className="text-gray-400 hover:text-gray-600 text-sm transition-colors">
                    [Sửa]
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {addresses.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="mb-2">Chưa có địa chỉ giao hàng</p>
              <button
                onClick={() => setShowAddressForm(true)}
                className="text-red-500 hover:text-red-600 font-medium transition-colors"
              >
                + Thêm địa chỉ đầu tiên
              </button>
            </div>
          )}
        </div>

        {/* 🚚 PHƯƠNG THỨC VẬN CHUYỂN */}
        {selectedAddress && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center mb-6">
              <Truck className="w-5 h-5 mr-2 text-red-500" />
              🚚 PHƯƠNG THỨC VẬN CHUYỂN
            </h2>

            {/* COD Method - Pre-selected */}
            <div className="p-4 border-2 border-red-500 bg-red-50 rounded-xl mb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">📦</div>
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      ● 📦 COD - Thanh toán khi nhận
                    </h3>
                    <p className="text-sm text-gray-600">
                      🕒 3-5 ngày làm việc
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      ✅ Hiện đang được chọn
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">💰 Phí ship:</div>
                  <div className="font-semibold text-gray-800">30,000đ</div>
                </div>
              </div>
            </div>

            {/* Coming Soon Options */}
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                🚀 Sắp có: VNPay, MoMo...
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { name: "VNPay", icon: "💳" },
                  { name: "MoMo", icon: "📱" },
                  { name: "ZaloPay", icon: "🔵" },
                  { name: "Chuyển khoản", icon: "🏦" },
                ].map((method) => (
                  <div
                    key={method.name}
                    className="text-center p-3 bg-white rounded-lg border border-gray-200 opacity-60"
                  >
                    <div className="text-xl mb-1">{method.icon}</div>
                    <div className="text-xs font-medium text-gray-700">
                      {method.name}
                    </div>
                    <div className="text-xs text-gray-500">(Coming soon)</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 🎫 MÃ GIẢM GIÁ & ƯU ĐÃI */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-800 flex items-center mb-6">
            <Percent className="w-5 h-5 mr-2 text-red-500" />
            🎫 MÃ GIẢM GIÁ & ƯU ĐÃI
          </h2>

          {/* Coupon Section */}
          <div className="mb-6">
            <div className="flex items-center mb-2">
              <span className="text-sm font-medium text-gray-700">
                📝 Mã giảm giá:
              </span>
            </div>

            {appliedCoupon ? (
              <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <h3 className="font-semibold text-green-800">SAVE20 ✅</h3>
                    <p className="text-sm text-green-600">
                      Giảm {formatPrice(appliedCoupon.discountAmount)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleRemoveCoupon}
                  className="text-green-600 hover:text-green-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex space-x-3">
                  <input
                    type="text"
                    placeholder="SAVE20"
                    value={couponCode}
                    onChange={(e) =>
                      setCouponCode(e.target.value.toUpperCase())
                    }
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={!couponCode.trim() || couponLoading}
                    className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center"
                  >
                    {couponLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "[Áp dụng]"
                    )}
                  </button>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-2">
                    💡 Có sẵn: WELCOME10, NEWUSER
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {["WELCOME10", "SAVE20", "NEWUSER"].map((code) => (
                      <button
                        key={code}
                        onClick={() => setCouponCode(code)}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs hover:bg-gray-200 transition-colors"
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Reward Points Section */}
          {user?.points > 0 && (
            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center mb-2">
                    <Star className="w-4 h-4 mr-1 text-yellow-500" />
                    <span className="text-sm font-medium text-gray-700">
                      ⭐ Điểm thưởng ({user.points?.toLocaleString("vi-VN")}{" "}
                      điểm):
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="useRewardPoints"
                      checked={useRewardPoints}
                      onChange={(e) =>
                        handleRewardPointsChange(e.target.checked)
                      }
                      className="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500 focus:ring-2"
                    />
                    <label
                      htmlFor="useRewardPoints"
                      className="text-sm text-gray-700"
                    >
                      ☑️ Sử dụng [
                      <input
                        type="number"
                        min="0"
                        max={Math.min(user.points, 100000)}
                        value={rewardPointsAmount}
                        onChange={(e) =>
                          setRewardPointsAmount(parseInt(e.target.value) || 0)
                        }
                        className="w-16 px-1 py-0 border border-gray-300 rounded text-center text-sm"
                        disabled={!useRewardPoints}
                      />
                      ] điểm
                    </label>
                  </div>
                  {useRewardPoints && (
                    <p className="text-xs text-blue-600 mt-1">
                      = {formatPrice(rewardPointsAmount)} giảm giá
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Error Display */}
          {errors.coupon && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {errors.coupon}
            </div>
          )}
        </div>

        {/* Continue Button */}
        <div className="flex justify-center">
          <button className="px-8 py-4 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all font-semibold text-lg">
            [Xác nhận đơn hàng →]
          </button>
        </div>
      </div>

      {/* Sidebar - Order Summary */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800">📦 ĐƠN HÀNG</h3>
            <button
              onClick={() => setShowCartDetails(!showCartDetails)}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              🛒 {cart.itemCount} sản phẩm [▼ Xem]
            </button>
          </div>

          {/* Cart Items - Collapsible */}
          {showCartDetails && (
            <div className="border-b border-gray-200 pb-4 mb-4">
              <div className="space-y-3">
                {cart.items.slice(0, 3).map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center space-x-3"
                  >
                    <img
                      src={item.product?.mainImage || "/placeholder-image.jpg"}
                      alt={item.product?.name}
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-800 truncate">
                        [img] {item.product?.name}
                      </h4>
                      <p className="text-xs text-gray-600">
                        x{item.quantity} • {formatPrice(item.unitPrice)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <button className="text-xs text-blue-600 hover:text-blue-700 mt-2">
                [Sửa giỏ hàng]
              </button>
            </div>
          )}

          {/* 💰 CHI TIẾT THANH TOÁN */}
          <div>
            <h4 className="font-semibold text-gray-800 mb-4">
              💰 CHI TIẾT THANH TOÁN
            </h4>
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
                  <span>TỔNG:</span>
                  <span className="text-red-600">
                    {formatPrice(orderSummary.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <button className="w-full mt-6 text-sm text-blue-600 hover:text-blue-700 border border-blue-300 rounded-lg py-2">
            [Xem chi tiết đơn hàng]
          </button>
        </div>
      </div>

      {/* Address Form Modal */}
      <AddressForm
        isOpen={showAddressForm}
        onClose={() => setShowAddressForm(false)}
        onSubmit={handleAddAddress}
        loading={loading}
        user={user}
      />
    </div>
  );
};

export default Step1DeliveryInfo;
