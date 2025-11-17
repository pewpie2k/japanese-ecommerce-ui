import React, { useState, useEffect } from "react";
import {
  X,
  Bell,
  Check,
  Trash2,
  Package,
  Gift,
  CreditCard,
  AlertCircle,
  Info,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { useNotifications } from "../../hooks/useNotifications";

/**
 * ==========================================
 * NOTIFICATION MODAL
 * ==========================================
 * Modal hiển thị toàn bộ thông báo với:
 * - Danh sách thông báo theo thời gian
 * - Trạng thái đã đọc/chưa đọc
 * - Actions: đánh dấu đã đọc, xóa
 * - Phân loại theo type với icon và màu sắc
 */

const NotificationModal = ({ isOpen, onClose }) => {
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [filter, setFilter] = useState("all"); // all, unread, read
  const [deletingIds, setDeletingIds] = useState(new Set());

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Filter notifications
  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "unread") return !notification.isRead;
    if (filter === "read") return notification.isRead;
    return true;
  });

  // Get icon based on notification type
  const getNotificationIcon = (type) => {
    // Convert to string if it's a number
    const typeStr = typeof type === "number" ? String(type) : type || "";
    const typeLower = typeStr.toLowerCase();

    // Map numeric enum values (if backend sends numbers)
    // 0=Info, 1=Success, 2=Warning, 3=Error, 4=Order, 5=Promotion, 6=Payment, 7=System
    switch (typeLower) {
      case "0":
      case "info":
        return Info;
      case "1":
      case "success":
        return CheckCircle2;
      case "2":
      case "warning":
        return AlertCircle;
      case "3":
      case "error":
        return AlertCircle;
      case "4":
      case "order":
      case "order_status":
        return Package;
      case "5":
      case "promotion":
      case "coupon":
        return Gift;
      case "6":
      case "payment":
        return CreditCard;
      case "7":
      case "system":
        return Bell;
      default:
        return Info;
    }
  };

  // Get color based on notification type
  const getNotificationColor = (type, isUrgent) => {
    if (isUrgent) return "text-red-600 bg-red-50";

    // Convert to string if it's a number
    const typeStr = typeof type === "number" ? String(type) : type || "";
    const typeLower = typeStr.toLowerCase();

    // Map numeric enum values
    switch (typeLower) {
      case "0":
      case "info":
        return "text-blue-600 bg-blue-50";
      case "1":
      case "success":
        return "text-green-600 bg-green-50";
      case "2":
      case "warning":
        return "text-orange-600 bg-orange-50";
      case "3":
      case "error":
        return "text-red-600 bg-red-50";
      case "4":
      case "order":
      case "order_status":
        return "text-blue-600 bg-blue-50";
      case "5":
      case "promotion":
      case "coupon":
        return "text-purple-600 bg-purple-50";
      case "6":
      case "payment":
        return "text-green-600 bg-green-50";
      case "7":
      case "system":
        return "text-gray-600 bg-gray-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days > 0) {
      return `${days} ngày trước`;
    } else if (hours > 0) {
      return `${hours} giờ trước`;
    } else if (minutes > 0) {
      return `${minutes} phút trước`;
    } else {
      return "Vừa xong";
    }
  };

  // Handle mark as read
  const handleMarkAsRead = async (notificationId) => {
    try {
      await markAsRead(notificationId);
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  // Handle delete
  const handleDelete = async (notificationId) => {
    setDeletingIds((prev) => new Set(prev).add(notificationId));

    try {
      await deleteNotification(notificationId);
    } catch (error) {
      console.error("Error deleting notification:", error);
      setDeletingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(notificationId);
        return newSet;
      });
    }
  };

  // Handle mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-[9998] transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-20 px-4 pb-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[calc(100vh-6rem)] flex flex-col pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Bell className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Thông báo</h2>
                <p className="text-sm text-gray-500">
                  {unreadCount > 0
                    ? `${unreadCount} thông báo chưa đọc`
                    : "Tất cả đã đọc"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                filter === "all"
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Tất cả ({notifications.length})
            </button>
            <button
              onClick={() => setFilter("unread")}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                filter === "unread"
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Chưa đọc ({unreadCount})
            </button>
            <button
              onClick={() => setFilter("read")}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                filter === "read"
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Đã đọc ({notifications.length - unreadCount})
            </button>

            {/* Mark all as read button */}
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="ml-auto text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Đánh dấu tất cả đã đọc
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-500">Đang tải thông báo...</p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Bell className="w-16 h-16 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {filter === "unread"
                    ? "Không có thông báo chưa đọc"
                    : filter === "read"
                    ? "Không có thông báo đã đọc"
                    : "Không có thông báo nào"}
                </h3>
                <p className="text-gray-500 text-sm">
                  {filter === "all"
                    ? "Tất cả thông báo sẽ hiển thị tại đây"
                    : "Thử chuyển sang tab khác"}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredNotifications.map((notification) => {
                  const IconComponent = getNotificationIcon(
                    notification.type || notification.notificationType
                  );
                  const colorClass = getNotificationColor(
                    notification.type || notification.notificationType,
                    notification.isUrgent
                  );
                  const isDeleting = deletingIds.has(notification.id);

                  return (
                    <div
                      key={notification.id}
                      className={`p-4 transition-all ${
                        !notification.isRead ? "bg-blue-50" : "bg-white"
                      } ${
                        isDeleting ? "opacity-50" : "hover:bg-gray-50"
                      } cursor-pointer`}
                      onClick={() => {
                        if (!notification.isRead && !isDeleting) {
                          handleMarkAsRead(notification.id);
                        }
                      }}
                    >
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div
                          className={`flex-shrink-0 p-2 rounded-lg ${colorClass}`}
                        >
                          <IconComponent className="w-5 h-5" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-1">
                            <h3
                              className={`font-semibold text-sm ${
                                notification.isRead
                                  ? "text-gray-700"
                                  : "text-gray-900"
                              }`}
                            >
                              {notification.title}
                            </h3>
                            <span className="text-xs text-gray-500 flex items-center gap-1 ml-2 flex-shrink-0">
                              <Clock className="w-3 h-3" />
                              {formatTimestamp(
                                notification.createdAt || notification.timestamp
                              )}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">
                            {notification.message}
                          </p>

                          {/* Actions */}
                          <div className="flex items-center gap-3">
                            {!notification.isRead && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMarkAsRead(notification.id);
                                }}
                                disabled={isDeleting}
                                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Đánh dấu đã đọc
                              </button>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(notification.id);
                              }}
                              disabled={isDeleting}
                              className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 font-medium disabled:opacity-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              {isDeleting ? "Đang xóa..." : "Xóa"}
                            </button>
                          </div>
                        </div>

                        {/* Unread indicator */}
                        {!notification.isRead && (
                          <div className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .pointer-events-auto {
          animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>
    </>
  );
};

export default NotificationModal;
