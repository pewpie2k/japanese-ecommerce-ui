import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  CheckCircle,
  AlertCircle,
  Info,
  AlertTriangle,
  Bell,
} from "lucide-react";

/**
 * NotificationBar - Toast notifications display
 * Supports both local notifications and global NotificationContext
 */
const NotificationBar = ({ notifications, onClose }) => {
  const [visibleNotifications, setVisibleNotifications] = useState([]);

  // Use callback to prevent unnecessary re-renders
  const handleClose = useCallback(
    (id) => {
      setVisibleNotifications((prev) =>
        prev.filter((notification) => notification.id !== id)
      );
      if (onClose) {
        onClose(id);
      }
    },
    [onClose]
  );

  // Only update when notifications actually change
  useEffect(() => {
    setVisibleNotifications(notifications);
  }, [notifications]);

  const getIcon = useCallback((type) => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-5 h-5" />;
      case "error":
        return <AlertCircle className="w-5 h-5" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5" />;
      case "info":
      default:
        return <Info className="w-5 h-5" />;
    }
  }, []);

  const getStyles = useCallback((type, isUrgent = false) => {
    // URGENT notifications always red/warning style
    if (isUrgent) {
      return "bg-red-50 text-red-900 border-red-300 shadow-red-200";
    }

    switch (type) {
      case "success":
        return "bg-green-50 text-green-800 border-green-200";
      case "error":
        return "bg-red-50 text-red-800 border-red-200";
      case "warning":
        return "bg-yellow-50 text-yellow-800 border-yellow-200";
      case "info":
      default:
        return "bg-blue-50 text-blue-800 border-blue-200";
    }
  }, []);

  if (visibleNotifications.length === 0) return null;

  // Limit to 3 most recent notifications
  const displayedNotifications = visibleNotifications.slice(-3);

  return (
    <div className="fixed top-20 right-4 z-[100] space-y-3 max-w-sm">
      {displayedNotifications.map((notification) => {
        const isUrgent =
          notification.isUrgent || notification.title?.includes("🚨");

        return (
          <div
            key={notification.id}
            className={`flex items-start space-x-3 p-4 rounded-lg border shadow-xl backdrop-blur-sm transition-all duration-300 transform animate-slide-in ${getStyles(
              notification.type,
              isUrgent
            )}`}
            role="alert"
            aria-live={isUrgent ? "assertive" : "polite"}
          >
            {/* Icon */}
            <div className="flex-shrink-0">
              {isUrgent ? (
                <Bell className="w-5 h-5 animate-pulse" />
              ) : (
                getIcon(notification.type)
              )}
            </div>

            {/* Content */}
            <div className="flex-1">
              {notification.title && (
                <h4
                  className={`font-semibold mb-1 ${
                    isUrgent ? "text-red-900" : ""
                  }`}
                >
                  {notification.title}
                </h4>
              )}
              <p className="text-sm">{notification.message}</p>

              {/* Timestamp (if available) */}
              {notification.timestamp && (
                <p className="text-xs mt-1 opacity-70">
                  {new Date(notification.timestamp).toLocaleTimeString("vi-VN")}
                </p>
              )}
            </div>

            {/* Close button */}
            <button
              onClick={() => handleClose(notification.id)}
              className="flex-shrink-0 hover:opacity-70 transition-opacity"
              aria-label="Đóng thông báo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default NotificationBar;
