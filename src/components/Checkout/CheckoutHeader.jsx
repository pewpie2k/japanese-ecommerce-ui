import React from "react";
import { ArrowLeft, Shield, MapPin, CheckCircle } from "lucide-react";
import { formatPrice } from "../../utils/dataTransform";

const CheckoutHeader = ({ step, onBackToProducts, cart, orderSummary }) => {
  const steps = [
    { num: 1, title: "Thông tin giao hàng", icon: MapPin },
    { num: 2, title: "Xác nhận đơn hàng", icon: CheckCircle },
  ];

  return (
    <div>
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBackToProducts}
                className="flex items-center text-gray-600 hover:text-red-500 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Tiếp tục mua sắm
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-2xl font-bold text-gray-800">Checkout</h1>
            </div>

            {/* Cart Summary + Security badge */}
            <div className="flex items-center space-x-6">
              {/* Mobile/Desktop Cart Summary */}
              <div className="hidden md:flex items-center text-gray-700">
                <span className="text-sm">
                  🛒 {cart?.itemCount || 0} sản phẩm
                </span>
                <span className="mx-2">•</span>
                <span className="font-semibold">
                  {formatPrice(orderSummary?.total || 0)}
                </span>
              </div>

              {/* Security badge */}
              <div className="flex items-center text-green-600 text-sm">
                <Shield className="w-4 h-4 mr-1" />
                <span>Bảo mật SSL</span>
              </div>
            </div>
          </div>

          {/* Mobile Cart Summary - Below header */}
          <div className="md:hidden mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">
                🛒 {cart?.itemCount || 0} sản phẩm
              </span>
              <span className="font-semibold text-lg">
                {formatPrice(orderSummary?.total || 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      {step < 3 && (
        <div className="bg-white border-b">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-center space-x-8">
              {steps.map(({ num, title, icon: Icon }, index) => (
                <div key={num} className="flex items-center">
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                      step >= num
                        ? "bg-red-500 border-red-500 text-white"
                        : "border-gray-300 text-gray-400"
                    }`}
                  >
                    {step > num ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  <span
                    className={`ml-3 font-medium hidden md:block ${
                      step >= num ? "text-red-500" : "text-gray-400"
                    }`}
                  >
                    {title}
                  </span>
                  <span
                    className={`ml-2 font-medium md:hidden text-sm ${
                      step >= num ? "text-red-500" : "text-gray-400"
                    }`}
                  >
                    {num === 1 ? "Thông tin" : "Xác nhận"}
                  </span>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-16 md:w-20 h-px mx-4 ${
                        step > num ? "bg-red-500" : "bg-gray-300"
                      }`}
                    ></div>
                  )}
                </div>
              ))}
            </div>

            {/* Progress Text for Mobile */}
            <div className="md:hidden text-center mt-4">
              <span className="text-sm text-gray-600">
                Progress: {step === 1 ? "●────○" : "●────●"}{" "}
                {step === 1 ? "Thông tin" : "Hoàn tất"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutHeader;
