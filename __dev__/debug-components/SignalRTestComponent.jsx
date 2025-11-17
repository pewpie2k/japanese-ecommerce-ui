import React, { useEffect, useState } from "react";
import { useSignalR } from "../hooks/useSignalR";
import { useNotifications } from "../hooks/useNotifications";

/**
 * ==========================================
 * SIGNALR TEST COMPONENT
 * ==========================================
 * Component để test SignalR connection và notifications
 * Hiển thị trạng thái connection và logs
 */

export const SignalRTestComponent = () => {
  const { isConnected, connectionState, error, subscribe } = useSignalR();
  const { notifications, unreadCount, isSignalRConnected } = useNotifications();
  const [logs, setLogs] = useState([]);

  const addLog = (message, type = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [
      { timestamp, message, type },
      ...prev.slice(0, 49), // Keep last 50 logs
    ]);
  };

  useEffect(() => {
    if (isConnected) {
      addLog("✅ SignalR connected successfully", "success");
    } else if (error) {
      addLog(`❌ SignalR error: ${error}`, "error");
    }
  }, [isConnected, error]);

  // Subscribe to all notification events for testing
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeReceive = subscribe(
      "ReceiveNotification",
      (notification) => {
        addLog(`🔔 ReceiveNotification: ${notification.title}`, "notification");
        console.log("ReceiveNotification:", notification);
      }
    );

    const unsubscribeRead = subscribe("NotificationRead", (notificationId) => {
      addLog(`✅ NotificationRead: ${notificationId}`, "info");
      console.log("NotificationRead:", notificationId);
    });

    const unsubscribeDeleted = subscribe(
      "NotificationDeleted",
      (notificationId) => {
        addLog(`🗑️ NotificationDeleted: ${notificationId}`, "info");
        console.log("NotificationDeleted:", notificationId);
      }
    );

    addLog("📡 Subscribed to SignalR events", "info");

    return () => {
      unsubscribeReceive();
      unsubscribeRead();
      unsubscribeDeleted();
      addLog("🔌 Unsubscribed from SignalR events", "info");
    };
  }, [isConnected, subscribe]);

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-white shadow-2xl rounded-lg p-4 max-h-96 overflow-hidden flex flex-col z-50">
      {/* Header */}
      <div className="mb-4 border-b pb-2">
        <h3 className="font-bold text-lg text-gray-800">
          🔌 SignalR Test Panel
        </h3>
        <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
          <div>
            <span className="text-gray-600">Connection:</span>
            <span
              className={`ml-2 font-semibold ${
                isConnected ? "text-green-600" : "text-red-600"
              }`}
            >
              {connectionState}
            </span>
          </div>
          <div>
            <span className="text-gray-600">Notifications:</span>
            <span
              className={`ml-2 font-semibold ${
                isSignalRConnected ? "text-green-600" : "text-orange-600"
              }`}
            >
              {isSignalRConnected ? "Active" : "Polling"}
            </span>
          </div>
          <div>
            <span className="text-gray-600">Total:</span>
            <span className="ml-2 font-semibold text-blue-600">
              {notifications.length}
            </span>
          </div>
          <div>
            <span className="text-gray-600">Unread:</span>
            <span className="ml-2 font-semibold text-purple-600">
              {unreadCount}
            </span>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-2 p-2 bg-red-100 text-red-700 text-sm rounded">
          ❌ {error}
        </div>
      )}

      {/* Logs */}
      <div className="flex-1 overflow-y-auto space-y-1">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">
          📋 Event Logs ({logs.length})
        </h4>
        {logs.length === 0 ? (
          <p className="text-gray-400 text-sm italic">No logs yet...</p>
        ) : (
          logs.map((log, index) => (
            <div
              key={index}
              className={`text-xs p-2 rounded ${
                log.type === "success"
                  ? "bg-green-50 text-green-700"
                  : log.type === "error"
                  ? "bg-red-50 text-red-700"
                  : log.type === "notification"
                  ? "bg-blue-50 text-blue-700"
                  : "bg-gray-50 text-gray-700"
              }`}
            >
              <span className="text-gray-500 mr-2">{log.timestamp}</span>
              {log.message}
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="mt-2 pt-2 border-t text-xs text-gray-500 text-center">
        For development only - Remove in production
      </div>
    </div>
  );
};

export default SignalRTestComponent;
