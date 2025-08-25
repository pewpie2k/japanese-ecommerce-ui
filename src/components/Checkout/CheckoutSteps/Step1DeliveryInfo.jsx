import React, { useState, useEffect } from "react";
import { X, Plus, Edit, AlertCircle } from "lucide-react";
import AddressForm from "../AddressForm";
import { formatPrice } from "../../../utils/dataTransform";
import checkoutService from "../../../services/checkoutService";
import { addressService } from "../../../services/addressService";
import { shippingService } from "../../../services/shippingService";
import { couponService } from "../../../services/couponService";
// ✅ Fix: Import cartService from api.js (since checkoutApi doesn't exist)
import { cartService } from "../../../services/api";

const Step1DeliveryInfo = ({
  cart,
  orderSummary,
  onOrderSummaryUpdate,
  onNextStep,
  user,
  errors = {},
}) => {
  // State management
  const [loading, setLoading] = useState({
    addresses: false,
    shipping: false,
    coupon: false,
    points: false,
  });

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [shippingMethods, setShippingMethods] = useState([]);
  const [selectedShipping, setSelectedShipping] = useState(null);

  // Coupon & rewards
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [useRewardPoints, setUseRewardPoints] = useState(false);
  const [rewardPointsAmount, setRewardPointsAmount] = useState(0);

  // UI states
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [showCartDetails, setShowCartDetails] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  // Load user addresses on mount
  useEffect(() => {
    loadUserAddresses();
  }, []);

  // Load shipping methods when address changes
  useEffect(() => {
    if (selectedAddress) {
      loadShippingMethods(selectedAddress.id);
    }
  }, [selectedAddress]);

  // Recalculate order summary when changes occur
  useEffect(() => {
    calculateOrderSummary();
  }, [
    cart,
    selectedShipping,
    appliedCoupon,
    useRewardPoints,
    rewardPointsAmount,
  ]);

  // ✅ Fix: Use addressService instead of checkoutApi
  const loadUserAddresses = async () => {
    setLoading((prev) => ({ ...prev, addresses: true }));
    try {
      const response = await addressService.getAddresses();

      if (response.success) {
        setAddresses(response.data || []);

        // Auto-select default address
        const defaultAddress = response.data?.find((addr) => addr.isDefault);
        if (defaultAddress) {
          setSelectedAddress(defaultAddress);
        }
      } else {
        setValidationErrors((prev) => ({
          ...prev,
          addresses: response.message || "Không thể tải danh sách địa chỉ",
        }));
      }
    } catch (error) {
      console.error("Failed to load addresses:", error);
      setValidationErrors((prev) => ({
        ...prev,
        addresses: "Không thể tải danh sách địa chỉ",
      }));
    } finally {
      setLoading((prev) => ({ ...prev, addresses: false }));
    }
  };

  // ✅ Fix: Use shippingService instead of checkoutApi
  const loadShippingMethods = async (addressId) => {
    setLoading((prev) => ({ ...prev, shipping: true }));
    try {
      const response = await shippingService.getMethods(addressId);

      if (response.success) {
        setShippingMethods(response.data || []);

        // Auto-select first available method
        if (response.data?.length > 0) {
          setSelectedShipping(response.data[0]);
        }
      } else {
        setValidationErrors((prev) => ({
          ...prev,
          shipping: response.message || "Không thể tải phương thức vận chuyển",
        }));
      }
    } catch (error) {
      console.error("Failed to load shipping methods:", error);
      setValidationErrors((prev) => ({
        ...prev,
        shipping: "Không thể tải phương thức vận chuyển",
      }));
    } finally {
      setLoading((prev) => ({ ...prev, shipping: false }));
    }
  };

  // ✅ Fix: Simplified order summary calculation (remove checkoutApi dependency)
  const calculateOrderSummary = async () => {
    if (!cart?.items?.length) return;

    try {
      // Calculate subtotal
      const subtotal = cart.items.reduce(
        (total, item) =>
          total + (item.price || item.unitPrice || 0) * (item.quantity || 0),
        0
      );

      // Calculate shipping fee
      const shippingFee = selectedShipping?.price || 0;

      // Calculate discount
      let discount = 0;
      if (appliedCoupon) {
        if (appliedCoupon.type === "percentage") {
          discount = (subtotal * (appliedCoupon.discountAmount || 0)) / 100;
        } else {
          discount = appliedCoupon.discountAmount || 0;
        }
      }

      // Apply reward points discount
      const rewardPointsDiscount = useRewardPoints ? rewardPointsAmount : 0;

      // Calculate total
      const total = Math.max(
        0,
        subtotal + shippingFee - discount - rewardPointsDiscount
      );

      const summary = {
        subtotal,
        shippingFee,
        discount,
        rewardPointsDiscount,
        total,
      };

      onOrderSummaryUpdate(summary);
    } catch (error) {
      console.error("Failed to calculate order summary:", error);
    }
  };

  // ✅ Fix: Use addressService instead of checkoutApi
  const handleAddAddress = async (addressData) => {
    setLoading((prev) => ({ ...prev, addresses: true }));
    try {
      const response = await addressService.addAddress(addressData);

      if (response.success) {
        setAddresses((prev) => [...prev, response.data]);
        setSelectedAddress(response.data);
        setShowAddressForm(false);
        return { success: true, address: response.data };
      }
      return {
        success: false,
        error: response.message || "Không thể thêm địa chỉ",
      };
    } catch (error) {
      console.error("Failed to add address:", error);
      return { success: false, error: "Không thể thêm địa chỉ" };
    } finally {
      setLoading((prev) => ({ ...prev, addresses: false }));
    }
  };

  // ✅ Fix: Use couponService instead of checkoutApi
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;

    setLoading((prev) => ({ ...prev, coupon: true }));
    try {
      const response = await couponService.validate(
        couponCode,
        cart?.items || []
      );

      if (response.success) {
        setAppliedCoupon({
          code: couponCode,
          discountAmount: response.data?.discountAmount || 0,
          type: response.data?.discountType || "fixed",
          description: response.data?.description || "",
        });
        setCouponCode("");
        setValidationErrors((prev) => ({ ...prev, coupon: null }));
      } else {
        setValidationErrors((prev) => ({
          ...prev,
          coupon: response.message || "Mã giảm giá không hợp lệ",
        }));
      }
    } catch (error) {
      console.error("Failed to apply coupon:", error);
      setValidationErrors((prev) => ({
        ...prev,
        coupon: "Không thể áp dụng mã giảm giá",
      }));
    } finally {
      setLoading((prev) => ({ ...prev, coupon: false }));
    }
  };

  const handleRewardPointsChange = (checked) => {
    setUseRewardPoints(checked);
    if (checked && user?.points > 0) {
      const maxUsable = Math.min(user.points, orderSummary?.subtotal || 0);
      setRewardPointsAmount(maxUsable);
    } else {
      setRewardPointsAmount(0);
    }
  };

  const validateAndProceed = () => {
    const errors = {};

    if (!selectedAddress) {
      errors.address = "Vui lòng chọn địa chỉ giao hàng";
    }

    if (!selectedShipping) {
      errors.shipping = "Vui lòng chọn phương thức vận chuyển";
    }

    setValidationErrors(errors);

    if (Object.keys(errors).length === 0) {
      onNextStep({
        selectedAddress,
        selectedShipping,
        appliedCoupon,
        useRewardPoints,
        rewardPointsAmount,
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Main Content - Order Details */}
      <div className="lg:col-span-2 space-y-6">
        {/* Order Items */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-800">
              Chi tiết đơn hàng
            </h2>
            <button
              onClick={() => setShowCartDetails(!showCartDetails)}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              {showCartDetails ? "Thu gọn" : "Xem chi tiết"}
            </button>
          </div>

          {/* Cart Items - Fixed */}
          <div className="space-y-4 mb-6">
            {cart?.items?.map((item) => (
              <div
                key={item.id || item.productId}
                className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg"
              >
                <img
                  src={item.productImage || "/placeholder-image.jpg"}
                  alt={item.productName}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h3 className="font-medium text-gray-800 mb-1">
                    {item.productName}
                  </h3>
                  <div className="text-xs text-gray-500 mb-1">
                    SKU: {item.productSku}
                  </div>
                  {showCartDetails && (
                    <p className="text-sm text-gray-600 mb-2">
                      {item.productDescription || item.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Số lượng: {item.quantity} × {formatPrice(item.unitPrice)}
                    </div>
                    <div className="font-semibold text-gray-800">
                      {formatPrice(
                        (item.unitPrice || 0) * (item.quantity || 0)
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Coupon Section */}
          <div className="border-t pt-6">
            <h3 className="font-medium text-gray-800 mb-4">Mã giảm giá</h3>

            {appliedCoupon ? (
              <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                <div>
                  <div className="font-medium text-green-800">
                    {appliedCoupon.code}
                  </div>
                  <div className="text-sm text-green-600">
                    Giảm {formatPrice(appliedCoupon.discountAmount)}
                  </div>
                </div>
                <button
                  onClick={() => setAppliedCoupon(null)}
                  className="text-green-600 hover:text-green-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex space-x-3">
                  <input
                    type="text"
                    placeholder="Nhập mã giảm giá"
                    value={couponCode}
                    onChange={(e) =>
                      setCouponCode(e.target.value.toUpperCase())
                    }
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={!couponCode.trim() || loading.coupon}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading.coupon ? "Đang kiểm tra..." : "Áp dụng"}
                  </button>
                </div>

                {validationErrors.coupon && (
                  <div className="flex items-center space-x-2 text-red-600 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    <span>{validationErrors.coupon}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Reward Points */}
          {user?.points > 0 && (
            <div className="border-t pt-6 mt-6">
              <h3 className="font-medium text-gray-800 mb-4">Điểm thưởng</h3>
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="useRewardPoints"
                  checked={useRewardPoints}
                  onChange={(e) => handleRewardPointsChange(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label
                  htmlFor="useRewardPoints"
                  className="text-sm text-gray-700"
                >
                  Sử dụng điểm thưởng (Có:{" "}
                  {user.points?.toLocaleString("vi-VN")} điểm)
                </label>
              </div>

              {useRewardPoints && (
                <div className="mt-3">
                  <input
                    type="number"
                    min="0"
                    max={Math.min(user.points, orderSummary?.subtotal || 0)}
                    value={rewardPointsAmount}
                    onChange={(e) =>
                      setRewardPointsAmount(parseInt(e.target.value) || 0)
                    }
                    className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    placeholder="Số điểm"
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    = {formatPrice(rewardPointsAmount)} giảm giá
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Order Summary */}
          <div className="border-t pt-6 mt-6">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Tạm tính</span>
                <span className="font-medium">
                  {formatPrice(orderSummary?.subtotal || 0)}
                </span>
              </div>

              {selectedShipping && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Phí vận chuyển</span>
                  <span className="font-medium">
                    {orderSummary?.shippingFee === 0
                      ? "Miễn phí"
                      : formatPrice(orderSummary?.shippingFee || 0)}
                  </span>
                </div>
              )}

              {appliedCoupon && (
                <div className="flex justify-between text-green-600">
                  <span>Giảm giá ({appliedCoupon.code})</span>
                  <span>-{formatPrice(orderSummary?.discount || 0)}</span>
                </div>
              )}

              {useRewardPoints && rewardPointsAmount > 0 && (
                <div className="flex justify-between text-blue-600">
                  <span>Điểm thưởng</span>
                  <span>-{formatPrice(rewardPointsAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-lg font-semibold border-t pt-3">
                <span>Tổng cộng</span>
                <span className="text-red-600">
                  {formatPrice(orderSummary?.total || 0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar - Address & Shipping */}
      <div className="lg:col-span-1 space-y-6">
        {/* Delivery Address */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Địa chỉ giao hàng</h3>
            <button
              onClick={() => setShowAddressForm(true)}
              className="text-blue-600 hover:text-blue-700 text-sm flex items-center"
            >
              <Plus className="w-4 h-4 mr-1" />
              Thêm mới
            </button>
          </div>

          {loading.addresses ? (
            <div className="text-center py-4 text-gray-500">
              Đang tải địa chỉ...
            </div>
          ) : addresses.length === 0 ? (
            <div className="text-center py-6">
              <div className="text-gray-400 mb-2">
                Chưa có địa chỉ giao hàng
              </div>
              <button
                onClick={() => setShowAddressForm(true)}
                className="text-blue-600 hover:text-blue-700 text-sm"
              >
                Thêm địa chỉ đầu tiên
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {addresses.map((address) => (
                <div
                  key={address.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    selectedAddress?.id === address.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedAddress(address)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-gray-800">
                          {address.fullName}
                        </span>
                        {address.isDefault && (
                          <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded">
                            Mặc định
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div>{address.phoneNumber}</div>
                        <div>{address.addressLine1}</div>
                        <div>
                          {address.ward}, {address.district}, {address.city}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle edit address
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {validationErrors.address && (
            <div className="mt-3 flex items-center space-x-2 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4" />
              <span>{validationErrors.address}</span>
            </div>
          )}
        </div>

        {/* Shipping Methods */}
        {selectedAddress && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-gray-800 mb-4">
              Phương thức vận chuyển
            </h3>

            {loading.shipping ? (
              <div className="text-center py-4 text-gray-500">
                Đang tải phương thức...
              </div>
            ) : shippingMethods.length === 0 ? (
              <div className="text-center py-4 text-gray-400">
                Không có phương thức vận chuyển
              </div>
            ) : (
              <div className="space-y-3">
                {shippingMethods.map((method) => (
                  <div
                    key={method.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedShipping?.id === method.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSelectedShipping(method)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-800">
                          {method.name}
                        </div>
                        <div className="text-sm text-gray-600">
                          {method.description}
                        </div>
                        {method.estimatedDays && (
                          <div className="text-xs text-gray-500 mt-1">
                            Dự kiến: {method.estimatedDays} ngày
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-800">
                          {method.price === 0
                            ? "Miễn phí"
                            : formatPrice(method.price)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {validationErrors.shipping && (
              <div className="mt-3 flex items-center space-x-2 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>{validationErrors.shipping}</span>
              </div>
            )}
          </div>
        )}

        {/* Continue Button */}
        <div className="flex justify-end">
          <button
            onClick={validateAndProceed}
            disabled={!selectedAddress || !selectedShipping}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            Tiếp tục xác nhận
          </button>
        </div>
      </div>

      {/* Address Form Modal */}
      <AddressForm
        isOpen={showAddressForm}
        onClose={() => setShowAddressForm(false)}
        onSubmit={handleAddAddress}
        loading={loading.addresses}
        user={user}
      />
    </div>
  );
};

export default Step1DeliveryInfo;
