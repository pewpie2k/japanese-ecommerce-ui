import React from "react";
import { Loader2 } from "lucide-react";
import { formatPrice } from "../../utils/dataTransform";

const CheckoutNavigation = ({
  step,
  loading,
  orderSummary,
  onPrevStep,
  onNextStep,
  onCreateOrder,
}) => {
  if (step >= 4) return null; // Don't show navigation on success page

  return (
    <div className="flex justify-between mt-8">
      <button
        onClick={onPrevStep}
        disabled={step === 1}
        className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        Quay lại
      </button>

      {step < 3 ? (
        <button
          onClick={onNextStep}
          disabled={loading}
          className="px-8 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center"
        >
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Tiếp tục
        </button>
      ) : (
        <button
          onClick={onCreateOrder}
          disabled={loading}
          className="px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center text-lg font-semibold"
        >
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Đặt hàng ({formatPrice(orderSummary.total)})
        </button>
      )}
    </div>
  );
};

export default CheckoutNavigation;
