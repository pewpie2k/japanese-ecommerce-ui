// components/Debug/MergeCartTest.jsx
import React, { useState } from "react";
import { cartService } from "../../services/api";

const MergeCartTest = () => {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const simulateLogin = async () => {
    setLoading(true);
    setStatus("Simulating login...");

    try {
      // Simulate storing auth token and user data
      const mockAuthData = {
        token: "mock-jwt-token-12345",
        user: {
          id: 1,
          name: "Test User",
          email: "test@example.com",
        },
      };

      localStorage.setItem("accessToken", mockAuthData.token);
      localStorage.setItem("user", JSON.stringify(mockAuthData.user));

      setStatus("Login successful! Attempting to merge guest cart...");

      // Wait a bit for the storage event to trigger
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setStatus("Login and merge completed! Check console for details.");
    } catch (error) {
      console.error("Error simulating login:", error);
      setStatus(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const simulateLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
    setStatus("Logged out successfully");
  };

  const testMergeCart = async () => {
    setLoading(true);
    setStatus("Testing merge cart...");

    try {
      const result = await cartService.mergeGuestCart();
      setStatus(`Merge result: ${JSON.stringify(result, null, 2)}`);
    } catch (error) {
      console.error("Error testing merge cart:", error);
      setStatus(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const checkSessionInfo = () => {
    const guestSessionId = localStorage.getItem("guestSessionId");
    const authToken =
      localStorage.getItem("accessToken") || localStorage.getItem("auth_token");
    const user = localStorage.getItem("user");

    setStatus(`
Session Info:
- Guest Session ID: ${guestSessionId || "None"}
- Auth Token: ${authToken ? "Present" : "None"}
- User: ${user ? JSON.parse(user).name : "None"}
    `);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        🔀 Merge Cart Test
      </h3>

      <div className="space-y-3">
        <button
          onClick={checkSessionInfo}
          className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Check Session Info
        </button>

        <button
          onClick={simulateLogin}
          disabled={loading}
          className="w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          {loading ? "Processing..." : "Simulate Login & Merge"}
        </button>

        <button
          onClick={testMergeCart}
          disabled={loading}
          className="w-full px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 disabled:opacity-50"
        >
          {loading ? "Processing..." : "Manual Merge Test"}
        </button>

        <button
          onClick={simulateLogout}
          className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Simulate Logout
        </button>
      </div>

      {status && (
        <div className="mt-4 p-3 bg-gray-100 rounded">
          <h4 className="font-medium text-gray-700 mb-2">Status:</h4>
          <pre className="text-sm text-gray-600 whitespace-pre-wrap">
            {status}
          </pre>
        </div>
      )}

      <div className="mt-4 text-xs text-gray-500">
        <p>📝 Instructions:</p>
        <ol className="list-decimal ml-4 space-y-1">
          <li>First, add some items to cart as guest</li>
          <li>Click "Simulate Login & Merge" to test automatic merge</li>
          <li>Check console and network tab for API calls</li>
          <li>Use "Manual Merge Test" to test merge function directly</li>
        </ol>
      </div>
    </div>
  );
};

export default MergeCartTest;
