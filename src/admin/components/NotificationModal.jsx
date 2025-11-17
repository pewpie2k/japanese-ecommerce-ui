// src/admin/components/NotificationModal.jsx
import React, { useState, useEffect } from "react";
import {
  X,
  Bell,
  Package,
  Gift,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  Info,
  Trash2,
  Check,
  Filter,
  ShoppingCart,
  UserCheck,
  TrendingUp,
} from "lucide-react";
import { useNotifications } from "../../hooks/useNotifications";

const AdminNotificationModal = ({ isOpen, onClose }) => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    loading,
  } = useNotifications();

  const [filter, setFilter] = useState("all"); // all, unread, read

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Filter notifications
  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "unread") return !notification.isRead;
    if (filter === "read") return notification.isRead;
    return true;
  });

  // Get icon based on notification type
  const getNotificationIcon = (type) => {
    const typeStr = typeof type === "number" ? String(type) : type || "";
    const typeLower = typeStr.toLowerCase();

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
      case "neworder":
        return ShoppingCart;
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
      case "8":
      case "user":
        return UserCheck;
      case "9":
      case "stats":
        return TrendingUp;
      default:
        return Package;
    }
  };

  // Get color based on notification type
  const getNotificationColor = (type, isUrgent) => {
    if (isUrgent) return "text-red-600 bg-red-50";

    const typeStr = typeof type === "number" ? String(type) : type || "";
    const typeLower = typeStr.toLowerCase();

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
      case "neworder":
        return "text-purple-600 bg-purple-50";
      case "5":
      case "promotion":
      case "coupon":
        return "text-pink-600 bg-pink-50";
      case "6":
      case "payment":
        return "text-green-600 bg-green-50";
      case "7":
      case "system":
        return "text-gray-600 bg-gray-50";
      case "8":
      case "user":
        return "text-indigo-600 bg-indigo-50";
      case "9":
      case "stats":
        return "text-cyan-600 bg-cyan-50";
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

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }

    // Navigate based on notification type/data
    if (notification.data?.orderId) {
      window.location.href = `/admin/orders/${notification.data.orderId}`;
    } else if (notification.data?.userId) {
      window.location.href = `/admin/users/${notification.data.userId}`;
    }
  };

  const handleDelete = async (e, notificationId) => {
    e.stopPropagation();
    if (window.confirm("Bạn có chắc muốn xóa thông báo này?")) {
      await deleteNotification(notificationId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Thông báo</h2>
              <p className="text-sm text-gray-500">
                {unreadCount > 0 ? `${unreadCount} chưa đọc` : "Tất cả đã đọc"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-gray-100 bg-gray-50">
          <Filter className="w-4 h-4 text-gray-400" />
          <div className="flex gap-2">
            {[
              { key: "all", label: "Tất cả" },
              { key: "unread", label: "Chưa đọc" },
              { key: "read", label: "Đã đọc" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                  filter === tab.key
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-white text-gray-600 hover:bg-gray-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="ml-auto flex items-center gap-2 px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
            >
              <Check className="w-4 h-4" />
              Đánh dấu tất cả đã đọc
            </button>
          )}
        </div>

        {/* Notifications list */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Bell className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Không có thông báo
              </h3>
              <p className="text-gray-500">
                {filter === "unread"
                  ? "Bạn đã đọc hết thông báo"
                  : "Chưa có thông báo nào"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredNotifications.map((notification) => {
                const Icon = getNotificationIcon(notification.type);
                const colorClass = getNotificationColor(
                  notification.type,
                  notification.isUrgent
                );

                return (
                  <div
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                      !notification.isRead ? "bg-blue-50/30" : ""
                    }`}
                  >
                    <div className="flex gap-4">
                      {/* Icon */}
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded-full ${colorClass} flex items-center justify-center`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4
                            className={`font-semibold ${
                              !notification.isRead
                                ? "text-gray-900"
                                : "text-gray-700"
                            }`}
                          >
                            {notification.title}
                          </h4>
                          {!notification.isRead && (
                            <div className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-1.5" />
                          )}
                        </div>

                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {notification.message}
                        </p>

                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            {formatTimestamp(notification.createdAt)}
                          </span>

                          <button
                            onClick={(e) => handleDelete(e, notification.id)}
                            className="p-1 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {filteredNotifications.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
            <p className="text-sm text-gray-500 text-center">
              Hiển thị {filteredNotifications.length} thông báo
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminNotificationModal;
