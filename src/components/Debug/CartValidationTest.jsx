// components/Debug/CartValidationTest.jsx
import React, { useState } from "react";
import { cartService } from "../../services/api";

const CartValidationTest = () => {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const testAddToCart = async (productData) => {
    setLoading(true);
    setStatus(`Testing with: ${JSON.stringify(productData, null, 2)}`);

    try {
      const result = await cartService.addToCart(productData);
      setStatus(`Success: ${JSON.stringify(result, null, 2)}`);
    } catch (error) {
      setStatus(
        `Error: ${error.message}\nFull error: ${JSON.stringify(error, null, 2)}`
      );
    } finally {
      setLoading(false);
    }
  };

  const tests = [
    {
      name: "Wrapped in request object",
      data: {
        request: {
          productId: 1,
          quantity: 1,
          customOptions: JSON.stringify({}),
        },
      },
    },
    {
      name: "Direct with string customOptions",
      data: {
        productId: 1,
        quantity: 1,
        customOptions: JSON.stringify({}),
      },
    },
    {
      name: "Request without customOptions",
      data: {
        request: {
          productId: 1,
          quantity: 1,
        },
      },
    },
    {
      name: "Original format (should fail)",
      data: { productId: 1, quantity: 1, customOptions: {} },
    },
  ];

  return (
    <div className="bg-white p-6 rounded-lg shadow-md max-w-2xl">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        🧪 Cart Validation Test
      </h3>

      <div className="space-y-3">
        {tests.map((test, index) => (
          <button
            key={index}
            onClick={() => testAddToCart(test.data)}
            disabled={loading}
            className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 text-left"
          >
            {loading ? "Testing..." : `Test ${test.name}`}
          </button>
        ))}
      </div>

      {status && (
        <div className="mt-4 p-3 bg-gray-100 rounded">
          <h4 className="font-medium text-gray-700 mb-2">Result:</h4>
          <pre className="text-sm text-gray-600 whitespace-pre-wrap overflow-auto max-h-64">
            {status}
          </pre>
        </div>
      )}

      <div className="mt-4 text-xs text-gray-500">
        <p>
          📝 This tests different payload formats to identify what backend
          expects
        </p>
      </div>
    </div>
  );
};

export default CartValidationTest;
