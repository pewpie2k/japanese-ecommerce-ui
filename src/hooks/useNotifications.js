import { useState, useCallback, useContext } from "react";
import { NotificationContext } from "../contexts/NotificationContext";

/**
 * Hook to use notification context (NEW VERSION)
 * Must be used within NotificationProvider for full functionality
 * Falls back to local state if provider not available
 */
export const useNotifications = () => {
  const context = useContext(NotificationContext);

  // OLD IMPLEMENTATION (FALLBACK - Always declare hooks)
  const [localNotifications, setLocalNotifications] = useState([]);

  const addNotification = useCallback((type, title, message) => {
    const newNotification = {
      id: Date.now() + Math.random(),
      type,
      title,
      message,
      timestamp: Date.now(),
    };

    setLocalNotifications((prev) => {
      // Remove duplicates (same message and type within 2 seconds)
      const filtered = prev.filter((n) => {
        const timeDiff = newNotification.timestamp - n.timestamp;
        return !(n.message === message && n.type === type && timeDiff < 2000);
      });

      // Keep only last 5 notifications
      const limited = [...filtered, newNotification].slice(-5);

      return limited;
    });

    // Auto remove after 5 seconds
    setTimeout(() => {
      setLocalNotifications((prev) =>
        prev.filter((n) => n.id !== newNotification.id)
      );
    }, 5000);
  }, []);

  const removeNotification = useCallback((id) => {
    setLocalNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setLocalNotifications([]);
  }, []);

  // If context exists, return it (new centralized system)
  if (context) {
    return context;
  }

  // Fallback to old local notification system if provider not available
  console.warn(
    "⚠️ NotificationProvider not found. Using local notification state."
  );

  return {
    notifications: localNotifications,
    addNotification,
    removeNotification,
    clearAllNotifications,
    // Stub methods for compatibility with new API
    toastNotifications: localNotifications,
    unreadCount: 0,
    loading: false,
    fetchNotifications: () => Promise.resolve(),
    fetchUnreadCount: () => Promise.resolve(0),
    markAsRead: () => Promise.resolve(),
    markAllAsRead: () => Promise.resolve(),
    deleteNotification: removeNotification,
    showToast: (notif) =>
      addNotification(notif.type, notif.title, notif.message),
    dismissToast: removeNotification,
  };
};

export default useNotifications;
