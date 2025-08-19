import React, { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useCheckout } from "../hooks/useCheckout";
import { Package, AlertCircle, X } from "lucide-react";

// Import components
import CheckoutHeader from "../components/Checkout/CheckoutHeader";
import Step1DeliveryInfo from "../components/Checkout/CheckoutSteps/Step1DeliveryInfo";
import Step2OrderConfirmation from "../components/Checkout/CheckoutSteps/Step2OrderConfirmation";
import Step3OrderSuccess from "../components/Checkout/CheckoutSteps/Step3OrderSuccess";

const CheckoutPage = () => {
  const { user } = useAuth();
  const {
    // States
    step,
    loading,
    errors,
    orderResult,

    // Data
    addresses,
    selectedAddress,
    selectedShipping,
    appliedCoupon,
    orderNotes,
    useRewardPoints,
    rewardPointsAmount,
    orderSummary,
    couponCode,

    // Setters
    setSelectedAddress,
    setOrderNotes,
    setUseRewardPoints,
    setRewardPointsAmount,
    setAppliedCoupon,
    setErrors,
    setCouponCode,

    // Actions
    loadShippingMethods,
    applyCoupon,
    addAddress,
    createOrder,
    nextStep,
    prevStep,

    // Utils
    cart,
  } = useCheckout();

  // Navigation handlers
  const handleBackToProducts = () => {
    window.location.href = "/products";
  };

  const handleNextStep = () => {
    const success = nextStep();
    if (success) {
      // Scroll to top when moving to next step
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevStep = (targetStep) => {
    prevStep(targetStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCreateOrder = async () => {
    const result = await createOrder();
    if (result.success) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setErrors({ general: result.message });
    }
  };

  // Redirect if not logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Cần đăng nhập
          </h2>
          <p className="text-gray-600 mb-6">
            Vui lòng đăng nhập để tiếp tục thanh toán
          </p>
          <button
            onClick={() => (window.location.href = "/login?redirect=/checkout")}
            className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-lg hover:from-red-600 hover:to-red-700 transition-all"
          >
            Đăng nhập ngay
          </button>
        </div>
      </div>
    );
  }

  // Redirect if cart is empty
  if (cart.isEmpty) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Giỏ hàng trống
          </h2>
          <p className="text-gray-600 mb-6">
            Thêm sản phẩm vào giỏ hàng để tiếp tục thanh toán
          </p>
          <button
            onClick={handleBackToProducts}
            className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-lg hover:from-red-600 hover:to-red-700 transition-all"
          >
            Mua sắm ngay
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <CheckoutHeader
        step={step}
        onBackToProducts={handleBackToProducts}
        cart={cart}
        orderSummary={orderSummary}
      />

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Step 1: Delivery Information */}
        {step === 1 && (
          <>
            <Step1DeliveryInfo
              addresses={addresses}
              selectedAddress={selectedAddress}
              onSelectAddress={setSelectedAddress}
              selectedShipping={selectedShipping}
              onAddAddress={addAddress}
              onLoadShippingMethods={loadShippingMethods}
              // Coupon & Rewards props
              couponCode={couponCode}
              setCouponCode={setCouponCode}
              appliedCoupon={appliedCoupon}
              setAppliedCoupon={setAppliedCoupon}
              onApplyCoupon={applyCoupon}
              useRewardPoints={useRewardPoints}
              setUseRewardPoints={setUseRewardPoints}
              rewardPointsAmount={rewardPointsAmount}
              setRewardPointsAmount={setRewardPointsAmount}
              user={user}
              cart={cart}
              orderSummary={orderSummary}
              errors={errors}
              loading={loading}
            />

            {/* Navigation for Step 1 */}
            <div className="flex justify-center mt-8">
              <button
                onClick={handleNextStep}
                disabled={!selectedAddress || !selectedShipping || loading}
                className="px-8 py-4 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold text-lg flex items-center"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                )}
                Xác nhận đơn hàng →
              </button>
            </div>
          </>
        )}

        {/* Step 2: Order Confirmation */}
        {step === 2 && (
          <Step2OrderConfirmation
            selectedAddress={selectedAddress}
            selectedShipping={selectedShipping}
            appliedCoupon={appliedCoupon}
            orderNotes={orderNotes}
            setOrderNotes={setOrderNotes}
            cart={cart}
            orderSummary={orderSummary}
            useRewardPoints={useRewardPoints}
            rewardPointsAmount={rewardPointsAmount}
            onPrevStep={handlePrevStep}
            onCreateOrder={handleCreateOrder}
            errors={errors}
            loading={loading}
          />
        )}

        {/* Step 3: Order Success */}
        {step === 3 && orderResult && (
          <Step3OrderSuccess orderResult={orderResult} />
        )}
      </div>

      {/* Mobile Sticky Bottom Bar - Only for Step 1 */}
      {step === 1 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-50">
          <div className="flex space-x-3">
            <button
              onClick={() => {
                // Toggle cart details or show cart modal
                // You can implement this functionality
              }}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium transition-colors hover:bg-gray-50"
            >
              📦 Xem đơn hàng
            </button>
            <button
              onClick={handleNextStep}
              disabled={!selectedAddress || !selectedShipping || loading}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang xử lý...
                </div>
              ) : (
                "Tiếp tục →"
              )}
            </button>
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Bar - For Step 2 */}
      {step === 2 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-50">
          <div className="flex space-x-3">
            <button
              onClick={() => handlePrevStep(1)}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium transition-colors hover:bg-gray-50"
            >
              ← Quay lại
            </button>
            <button
              onClick={handleCreateOrder}
              disabled={loading}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang xử lý...
                </div>
              ) : (
                `ĐẶT HÀNG ${orderSummary.total?.toLocaleString("vi-VN")}đ`
              )}
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Padding */}
      {(step === 1 || step === 2) && <div className="lg:hidden h-20"></div>}

      {/* Global Error Toast */}
      {errors.general && (
        <div className="fixed top-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg z-50 max-w-md">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-medium">Có lỗi xảy ra</div>
              <div className="text-sm">{errors.general}</div>
            </div>
            <button
              onClick={() => setErrors({ ...errors, general: null })}
              className="ml-4 text-red-500 hover:text-red-700 flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-500"></div>
            <span className="text-gray-700">Đang xử lý...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;
