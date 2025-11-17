import React, { useEffect, useState } from "react";
import { useAdminSignalR } from "../hooks/useAdminSignalR";

/**
 * ==========================================
 * ADMIN ORDERS REALTIME DEMO
 * ==========================================
 * Demo component showing how to use SignalR in admin dashboard
 * to receive new orders and order updates in realtime
 */

export const AdminOrdersRealtimeDemo = () => {
  const { subscribe, isConnected } = useAdminSignalR();
  const [newOrders, setNewOrders] = useState([]);
  const [orderUpdates, setOrderUpdates] = useState([]);
  const [audio] = useState(() => {
    try {
      return new Audio("/notification.mp3");
    } catch {
      return null;
    }
  });

  // Subscribe to new orders
  useEffect(() => {
    if (!isConnected) {
      console.warn("⚠️ Admin SignalR not connected");
      return;
    }

    console.log("📡 Subscribing to ReceiveNewOrder event");

    const unsubscribe = subscribe("ReceiveNewOrder", (order) => {
      console.log("🆕 NEW ORDER RECEIVED:", order);

      // Add to list
      setNewOrders((prev) => [
        {
          ...order,
          receivedAt: new Date().toISOString(),
        },
        ...prev.slice(0, 9), // Keep last 10
      ]);

      // Play notification sound
      if (audio) {
        audio.play().catch((error) => {
          console.warn("⚠️ Could not play notification sound:", error);
        });
      }

      // Show browser notification (if permitted)
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Đơn hàng mới!", {
          body: `#${order.id} - ${
            order.customerName
          } - ${order.totalAmount.toLocaleString()}đ`,
          icon: "/favicon.ico",
          tag: `order-${order.id}`,
        });
      }
    });

    return () => {
      console.log("🔌 Unsubscribing from ReceiveNewOrder");
      unsubscribe();
    };
  }, [isConnected, subscribe, audio]);

  // Subscribe to order updates
  useEffect(() => {
    if (!isConnected) return;

    console.log("📡 Subscribing to ReceiveOrderUpdate event");

    const unsubscribe = subscribe("ReceiveOrderUpdate", (update) => {
      console.log("📦 ORDER UPDATE RECEIVED:", update);

      // Add to list
      setOrderUpdates((prev) => [
        {
          ...update,
          receivedAt: new Date().toISOString(),
        },
        ...prev.slice(0, 9), // Keep last 10
      ]);
    });

    return () => {
      console.log("🔌 Unsubscribing from ReceiveOrderUpdate");
      unsubscribe();
    };
  }, [isConnected, subscribe]);

  // Request notification permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">
            📊 Admin Realtime Dashboard
          </h2>
          <div className="flex items-center space-x-2">
            <div
              className={`w-3 h-3 rounded-full ${
                isConnected ? "bg-green-500 animate-pulse" : "bg-red-500"
              }`}
            />
            <span
              className={`font-semibold ${
                isConnected ? "text-green-600" : "text-red-600"
              }`}
            >
              {isConnected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </div>
        {!isConnected && (
          <p className="text-sm text-gray-500 mt-2">
            ⚠️ Realtime updates are not available. Using polling fallback.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* New Orders */}
        <div className="bg-white shadow rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800">🆕 New Orders</h3>
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
              {newOrders.length}
            </span>
          </div>

          {newOrders.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p className="text-lg">No new orders yet</p>
              <p className="text-sm mt-2">
                Waiting for realtime notifications...
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {newOrders.map((order, index) => (
                <div
                  key={`${order.id}-${index}`}
                  className="border border-blue-200 bg-blue-50 rounded-lg p-3 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-gray-800">
                          Order #{order.id}
                        </span>
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          NEW
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        👤 {order.customerName}
                      </p>
                      <p className="text-sm text-gray-600">
                        📦 {order.itemCount} items
                      </p>
                      <p className="text-sm font-semibold text-blue-600 mt-1">
                        💰 {order.totalAmount?.toLocaleString()}đ
                      </p>
                    </div>
                    <div className="text-right text-xs text-gray-500">
                      <p>{new Date(order.receivedAt).toLocaleTimeString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Updates */}
        <div className="bg-white shadow rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800">
              📦 Order Updates
            </h3>
            <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-semibold">
              {orderUpdates.length}
            </span>
          </div>

          {orderUpdates.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p className="text-lg">No updates yet</p>
              <p className="text-sm mt-2">
                Waiting for order status changes...
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {orderUpdates.map((update, index) => (
                <div
                  key={`${update.orderId}-${index}`}
                  className="border border-purple-200 bg-purple-50 rounded-lg p-3 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-gray-800">
                          Order #{update.orderId}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Status:{" "}
                        <span className="font-semibold">
                          {update.newStatus}
                        </span>
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        User ID: {update.userId}
                      </p>
                    </div>
                    <div className="text-right text-xs text-gray-500">
                      <p>{new Date(update.receivedAt).toLocaleTimeString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-bold text-yellow-800 mb-2">📖 How to Test:</h4>
        <ol className="list-decimal list-inside space-y-1 text-sm text-yellow-900">
          <li>Make sure backend SignalR is running</li>
          <li>Login as admin</li>
          <li>Create a new order from customer side</li>
          <li>Update order status from another admin panel</li>
          <li>Watch realtime updates appear here!</li>
        </ol>
      </div>

      {/* Debug Info */}
      {import.meta.env.DEV && (
        <div className="bg-gray-100 border border-gray-300 rounded-lg p-4">
          <h4 className="font-bold text-gray-800 mb-2">🔧 Debug Info:</h4>
          <pre className="text-xs text-gray-700 overflow-x-auto">
            {JSON.stringify(
              {
                isConnected,
                newOrdersCount: newOrders.length,
                orderUpdatesCount: orderUpdates.length,
                notificationPermission: Notification?.permission,
              },
              null,
              2
            )}
          </pre>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersRealtimeDemo;
