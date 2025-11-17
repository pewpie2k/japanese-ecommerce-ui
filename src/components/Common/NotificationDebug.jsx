import React, { useEffect } from "react";
import { useNotifications } from "../../hooks/useNotifications";
import { useAuth } from "../../contexts/AuthContext";

/**
 * Debug component to check notification system
 * Add this to App.jsx temporarily to debug
 */
const NotificationDebug = () => {
  const { isAuthenticated, user } = useAuth();
  const {
    notifications,
    unreadCount,
    loading,
    isSignalRConnected,
    fetchNotifications,
  } = useNotifications();

  useEffect(() => {
    console.log("🐛 NotificationDebug mounted");
    console.log("🐛 Auth status:", { isAuthenticated, user: user?.email });
    console.log("🐛 Notification status:", {
      notifications: notifications.length,
      unreadCount,
      loading,
      isSignalRConnected,
    });
  }, [
    isAuthenticated,
    user,
    notifications,
    unreadCount,
    loading,
    isSignalRConnected,
  ]);

  // Auto fetch on mount
  useEffect(() => {
    if (isAuthenticated) {
      console.log("🐛 Auto-fetching notifications...");
      fetchNotifications(true);
    }
  }, [isAuthenticated, fetchNotifications]);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
        right: 20,
        background: "rgba(0,0,0,0.8)",
        color: "white",
        padding: "15px",
        borderRadius: "8px",
        fontSize: "12px",
        zIndex: 99999,
        maxWidth: "300px",
      }}
    >
      <div style={{ fontWeight: "bold", marginBottom: "10px" }}>
        🐛 Notification Debug
      </div>
      <div>Auth: {isAuthenticated ? "✅ Yes" : "❌ No"}</div>
      <div>User: {user?.email || "Guest"}</div>
      <div>Notifications: {notifications.length}</div>
      <div>Unread: {unreadCount}</div>
      <div>Loading: {loading ? "Yes" : "No"}</div>
      <div>
        SignalR: {isSignalRConnected ? "✅ Connected" : "❌ Disconnected"}
      </div>
      <button
        onClick={() => fetchNotifications(true)}
        style={{
          marginTop: "10px",
          padding: "5px 10px",
          background: "#3b82f6",
          border: "none",
          borderRadius: "4px",
          color: "white",
          cursor: "pointer",
        }}
      >
        Refresh
      </button>
    </div>
  );
};

export default NotificationDebug;
