import React, { createContext, useState, useEffect, useCallback } from "react";
import { userNotificationService } from "../services/userNotificationService";
import { useAuth } from "../hooks/useAuth";

const NotificationContext = createContext(null);

/**
 * ==========================================
 * NOTIFICATION CONTEXT PROVIDER
 * ==========================================
 * Quản lý thông báo toàn app:
 * - Polling notifications từ server
 * - Manage unread count badge
 * - Push toast notifications
 * - WebSocket integration (future)
 */

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();

  // State
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toastNotifications, setToastNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState(null);

  // Polling interval (30 seconds)
  const POLLING_INTERVAL = 30000;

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

        const response = await userNotificationService.getNotifications({
          page: 1,
          pageSize: 50,
          unreadOnly: false,
        });

        const notifData =
          response.data?.notifications || response.notifications || [];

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
        // Don't clear notifications on error - keep stale data
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [isAuthenticated]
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
      const count = await userNotificationService.getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error("❌ Error fetching unread count:", error);
    }
  }, [isAuthenticated]);

  /**
   * Mark notification as read
   */
  const markAsRead = useCallback(async (notificationId) => {
    try {
      await userNotificationService.markAsRead(notificationId);

      // Update local state
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));

      console.log("✅ Notification marked as read:", notificationId);
    } catch (error) {
      console.error("❌ Error marking notification as read:", error);
      throw error;
    }
  }, []);

  /**
   * Mark all notifications as read
   */
  const markAllAsRead = useCallback(async () => {
    try {
      await userNotificationService.markAllAsRead();

      // Update local state
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));

      setUnreadCount(0);

      console.log("✅ All notifications marked as read");
    } catch (error) {
      console.error("❌ Error marking all as read:", error);
      throw error;
    }
  }, []);

  /**
   * Delete notification
   */
  const deleteNotification = useCallback(
    async (notificationId) => {
      try {
        await userNotificationService.deleteNotification(notificationId);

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
    [notifications]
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
   * Check for new notifications and show toast
   */
  const checkNewNotifications = useCallback(async () => {
    if (!isAuthenticated || !lastFetchTime) return;

    try {
      const response = await userNotificationService.getNotifications({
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
  }, [isAuthenticated, lastFetchTime, showToast, fetchNotifications]);

  // Initial fetch when user logs in
  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications(true);
    } else {
      setNotifications([]);
      setUnreadCount(0);
      setToastNotifications([]);
    }
  }, [isAuthenticated, fetchNotifications]);

  // Polling: Check for new notifications periodically
  useEffect(() => {
    if (!isAuthenticated) return;

    const intervalId = setInterval(() => {
      checkNewNotifications();
    }, POLLING_INTERVAL);

    return () => clearInterval(intervalId);
  }, [isAuthenticated, checkNewNotifications]);

  const value = {
    notifications,
    unreadCount,
    toastNotifications,
    loading,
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
