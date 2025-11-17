import React, { createContext, useState, useEffect, useCallback } from "react";
import { createNotificationService } from "../services/userNotificationService";
import { useSignalR } from "../hooks/useSignalR";
import customerApiClient from "../services/api";
import adminApiClient from "../admin/services/api/AdminApiClient";

const NotificationContext = createContext(null);

/**
 * ==========================================
 * NOTIFICATION CONTEXT PROVIDER
 * ==========================================
 * Quản lý thông báo toàn app (Customer & Admin):
 * - SignalR realtime notifications
 * - Fallback polling khi SignalR không available
 * - Manage unread count badge
 * - Push toast notifications
 *
 * 🔥 IMPORTANT: Accepts userType prop to determine which token to use
 * - userType="customer" → use accessToken
 * - userType="admin" → use adminAccessToken
 */

export const NotificationProvider = ({ children, userType = "customer" }) => {
  const { isConnected: isSignalRConnected, subscribe } = useSignalR();

  // 🔥 Create notification service with appropriate API client
  const notificationService = React.useMemo(() => {
    const apiClient = userType === "admin" ? adminApiClient : customerApiClient;
    return createNotificationService(apiClient);
  }, [userType]);

  // 🔥 Determine token keys based on userType
  const TOKEN_KEYS = React.useMemo(() => {
    if (userType === "admin") {
      return {
        localStorage: "adminAccessToken",
        sessionStorage: "adminAccessToken",
      };
    }
    return {
      localStorage: "accessToken",
      sessionStorage: "accessToken",
    };
  }, [userType]);

  // 🔥 Track actual token value (not just boolean) to detect login/logout
  const [currentToken, setCurrentToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if user is authenticated by looking for token
  useEffect(() => {
    const checkAuth = () => {
      const token =
        localStorage.getItem(TOKEN_KEYS.localStorage) ||
        sessionStorage.getItem(TOKEN_KEYS.sessionStorage);

      console.log(`🔔 [${userType.toUpperCase()}] Token check:`, {
        hasToken: !!token,
      });
      setCurrentToken(token);
      setIsAuthenticated(!!token);
    };

    // Check on mount
    checkAuth();

    // Listen for storage changes (logout/login in another tab)
    window.addEventListener("storage", checkAuth);

    // Check periodically (in case token expires)
    const interval = setInterval(checkAuth, 5000); // Check every 5s

    return () => {
      window.removeEventListener("storage", checkAuth);
      clearInterval(interval);
    };
  }, [TOKEN_KEYS, userType]);

  console.log("🔔 NotificationProvider rendered:", {
    isAuthenticated,
    isSignalRConnected,
  });

  // State
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toastNotifications, setToastNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState(null);

  // Polling interval (60 seconds - longer than before because we have SignalR)
  const POLLING_INTERVAL = 60000;

  /**
   * Fetch notifications from server
   */
  const fetchNotifications = useCallback(
    async (showLoading = false) => {
      if (!isAuthenticated) {
        setNotifications([]);
        setUnreadCount(0);
        return;
      }

      try {
        if (showLoading) setLoading(true);

        const response = await notificationService.getNotifications({
          page: 1,
          pageSize: 50,
          unreadOnly: false,
        });

        console.log("📥 Raw API response:", response);

        // Backend trả về: { success: true, data: [...], message: "" }
        // hoặc response.data có thể là wrapper: { data: { data: [...] } }
        let notifData = [];

        if (response.data) {
          // Nếu có response.data (axios wrapper)
          notifData = Array.isArray(response.data)
            ? response.data
            : response.data.data || response.data.notifications || [];
        } else {
          // Nếu response trực tiếp là data
          notifData = Array.isArray(response)
            ? response
            : response.notifications || [];
        }

        console.log("📋 Parsed notifications:", notifData);

        setNotifications(notifData);
        setLastFetchTime(new Date());

        // Update unread count
        const unread = notifData.filter((n) => !n.isRead).length;
        setUnreadCount(unread);

        console.log(
          "✅ Notifications fetched:",
          notifData.length,
          "Unread:",
          unread
        );
      } catch (error) {
        console.error("❌ Error fetching notifications:", error);
        console.error("❌ Error response:", error.response?.data);
        // Don't clear notifications on error - keep stale data
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [isAuthenticated, notificationService]
  );

  /**
   * Fetch unread count only (lightweight)
   */
  const fetchUnreadCount = useCallback(async () => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }

    try {
      const count = await notificationService.getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error("❌ Error fetching unread count:", error);
    }
  }, [isAuthenticated, notificationService]);

  /**
   * Mark notification as read
   */
  const markAsRead = useCallback(
    async (notificationId) => {
      try {
        await notificationService.markAsRead(notificationId);

        // Update local state
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notificationId ? { ...n, isRead: true } : n
          )
        );

        setUnreadCount((prev) => Math.max(0, prev - 1));

        console.log("✅ Notification marked as read:", notificationId);
      } catch (error) {
        console.error("❌ Error marking notification as read:", error);
        throw error;
      }
    },
    [notificationService]
  );

  /**
   * Mark all notifications as read
   */
  const markAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead();

      // Update local state
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));

      setUnreadCount(0);

      console.log("✅ All notifications marked as read");
    } catch (error) {
      console.error("❌ Error marking all as read:", error);
      throw error;
    }
  }, [notificationService]);

  /**
   * Delete notification
   */
  const deleteNotification = useCallback(
    async (notificationId) => {
      try {
        await notificationService.deleteNotification(notificationId);

        // Update local state
        const deletedNotif = notifications.find((n) => n.id === notificationId);
        setNotifications((prev) => prev.filter((n) => n.id !== notificationId));

        if (deletedNotif && !deletedNotif.isRead) {
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }

        console.log("✅ Notification deleted:", notificationId);
      } catch (error) {
        console.error("❌ Error deleting notification:", error);
        throw error;
      }
    },
    [notifications, notificationService]
  );

  /**
   * Dismiss toast notification
   */
  const dismissToast = useCallback((toastId) => {
    setToastNotifications((prev) => prev.filter((t) => t.id !== toastId));
  }, []);

  /**
   * Add notification (for manual toast creation - NOT saved to DB)
   * This is used by components to show instant feedback
   */
  const addNotification = useCallback(
    (type, title, message) => {
      const toastId = Date.now() + Math.random();
      const toast = {
        id: toastId,
        type, // "success", "error", "warning", "info"
        title,
        message,
        timestamp: new Date(),
      };

      setToastNotifications((prev) => {
        // Remove duplicates (same message and type within 2 seconds)
        const filtered = prev.filter((n) => {
          const timeDiff = toast.timestamp - n.timestamp;
          return !(n.message === message && n.type === type && timeDiff < 2000);
        });

        // Keep only last 3 toasts
        return [...filtered, toast].slice(-3);
      });

      // Auto dismiss after 5 seconds
      setTimeout(() => {
        dismissToast(toastId);
      }, 5000);
    },
    [dismissToast]
  );

  /**
   * Show toast notification (from server-side notification)
   */
  const showToast = useCallback(
    (notification) => {
      const toastId = Date.now();
      const toast = {
        id: toastId,
        ...notification,
        timestamp: new Date(),
      };

      setToastNotifications((prev) => [...prev, toast]);

      // Auto dismiss after 5 seconds
      setTimeout(() => {
        dismissToast(toastId);
      }, 5000);
    },
    [dismissToast]
  );

  /**
   * Handle new notification from SignalR
   */
  const handleRealtimeNotification = useCallback(
    (notification) => {
      console.log("🔔 Received realtime notification:", notification);

      // Add to notifications list
      setNotifications((prev) => [notification, ...prev]);

      // Update unread count
      if (!notification.isRead) {
        setUnreadCount((prev) => prev + 1);
      }

      // Show toast
      showToast({
        title: notification.title,
        message: notification.message,
        type: notification.isUrgent ? "warning" : "info",
        notificationId: notification.id,
      });

      setLastFetchTime(new Date());
    },
    [showToast]
  );

  /**
   * Handle notification marked as read from SignalR
   */
  const handleNotificationRead = useCallback((notificationId) => {
    console.log("✅ Notification marked as read (realtime):", notificationId);

    // Update local state
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
    );

    setUnreadCount((prev) => Math.max(0, prev - 1));
  }, []);

  /**
   * Handle notification deleted from SignalR
   */
  const handleNotificationDeleted = useCallback(
    (notificationId) => {
      console.log("🗑️ Notification deleted (realtime):", notificationId);

      // Update local state
      const deletedNotif = notifications.find((n) => n.id === notificationId);
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));

      if (deletedNotif && !deletedNotif.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    },
    [notifications]
  );

  /**
   * Subscribe to SignalR events
   */
  useEffect(() => {
    if (!isAuthenticated || !isSignalRConnected) {
      return;
    }

    console.log("📡 Subscribing to SignalR notification events...");

    // Subscribe to notification events
    const unsubscribeReceive = subscribe(
      "ReceiveNotification",
      handleRealtimeNotification
    );
    const unsubscribeRead = subscribe(
      "NotificationRead",
      handleNotificationRead
    );
    const unsubscribeDeleted = subscribe(
      "NotificationDeleted",
      handleNotificationDeleted
    );

    console.log("✅ Subscribed to SignalR notification events");

    // Cleanup subscriptions
    return () => {
      console.log("🔌 Unsubscribing from SignalR notification events");
      unsubscribeReceive();
      unsubscribeRead();
      unsubscribeDeleted();
    };
  }, [
    isAuthenticated,
    isSignalRConnected,
    subscribe,
    handleRealtimeNotification,
    handleNotificationRead,
    handleNotificationDeleted,
  ]);

  /**
   * Check for new notifications and show toast
   */
  const checkNewNotifications = useCallback(async () => {
    if (!isAuthenticated || !lastFetchTime) return;

    try {
      const response = await notificationService.getNotifications({
        page: 1,
        pageSize: 10,
        unreadOnly: true,
      });

      const newNotifs =
        response.data?.notifications || response.notifications || [];

      // Find truly new notifications (created after last fetch)
      const trulyNewNotifs = newNotifs.filter((n) => {
        const createdAt = new Date(n.createdAt);
        return createdAt > lastFetchTime;
      });

      // Show toast for new notifications
      trulyNewNotifs.forEach((notif) => {
        showToast({
          title: notif.title,
          message: notif.message,
          type: notif.isUrgent ? "warning" : "info",
          notificationId: notif.id,
        });
      });

      if (trulyNewNotifs.length > 0) {
        console.log("🔔 New notifications detected:", trulyNewNotifs.length);
        // Refresh full notification list
        await fetchNotifications(false);
      }
    } catch (error) {
      console.error("❌ Error checking new notifications:", error);
    }
  }, [
    isAuthenticated,
    lastFetchTime,
    showToast,
    fetchNotifications,
    notificationService,
  ]);

  // Initial fetch when user logs in OR token changes (customer <-> admin switch)
  useEffect(() => {
    console.log("🔔 NotificationProvider useEffect triggered:", {
      isAuthenticated,
      currentToken: currentToken ? currentToken.substring(0, 20) + "..." : null,
      willFetch: isAuthenticated,
    });

    if (isAuthenticated === true && currentToken) {
      console.log("🔔 Fetching notifications because user is authenticated");
      fetchNotifications(true);
    } else if (isAuthenticated === false) {
      // Chỉ clear khi user logout (false), không clear khi undefined (đang khởi tạo)
      console.log("🔔 Clearing notifications because user logged out");
      setNotifications([]);
      setUnreadCount(0);
      setToastNotifications([]);
    } else {
      console.log("🔔 Waiting for authentication status to be determined...");
    }
  }, [isAuthenticated, currentToken, fetchNotifications]); // 🔥 Added currentToken to deps

  // Polling: Check for new notifications periodically (fallback when SignalR not connected)
  useEffect(() => {
    if (!isAuthenticated) return;

    // Nếu SignalR đã kết nối, chỉ polling với interval dài hơn (làm backup)
    // Nếu SignalR chưa kết nối, polling thường xuyên hơn
    const interval = isSignalRConnected ? POLLING_INTERVAL : 30000; // 60s vs 30s

    const intervalId = setInterval(() => {
      if (!isSignalRConnected) {
        // Chỉ check new notifications khi SignalR không hoạt động
        console.log("📊 Polling notifications (SignalR disconnected)...");
        checkNewNotifications();
      } else {
        // Nếu SignalR hoạt động, chỉ refresh count để đảm bảo sync
        console.log("📊 Refreshing notification count (backup check)...");
        fetchUnreadCount();
      }
    }, interval);

    return () => clearInterval(intervalId);
  }, [
    isAuthenticated,
    isSignalRConnected,
    checkNewNotifications,
    fetchUnreadCount,
  ]);

  const value = {
    notifications,
    unreadCount,
    toastNotifications,
    loading,
    isSignalRConnected, // Thêm trạng thái SignalR
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    addNotification, // Manual toast creation (instant feedback)
    showToast, // Server-side notification display
    dismissToast,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export { NotificationContext };
