import React, { useState, useEffect } from "react";
import {
  Bell,
  Mail,
  Smartphone,
  Volume2,
  Check,
  X,
  Package,
  CreditCard,
  Gift,
  Settings,
} from "lucide-react";

const NotificationsTab = ({ user }) => {
  const [notifications, setNotifications] = useState([]);
  const [settings, setSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock notifications data
    const mockNotifications = [
      {
        id: 1,
        type: "order",
        title: "Đơn hàng đã được giao thành công",
        message:
          "Đơn hàng SKR-2024-001 đã được giao đến địa chỉ của bạn lúc 16:45 ngày 18/01/2024.",
        timestamp: new Date("2024-01-18T16:45:00"),
        read: false,
        icon: Package,
        color: "text-green-600 bg-green-50",
      },
      {
        id: 2,
        type: "promotion",
        title: "Khuyến mãi đặc biệt - Giảm 20%",
        message:
          "Ưu đãi đặc biệt cho thành viên VIP! Giảm giá 20% toàn bộ sản phẩm gốm sứ.",
        timestamp: new Date("2024-01-17T10:00:00"),
        read: true,
        icon: Gift,
        color: "text-purple-600 bg-purple-50",
      },
    ];

    setNotifications(mockNotifications);

    if (user) {
      setSettings({
        emailNotifications: user.emailNotifications ?? true,
        smsNotifications: user.smsNotifications ?? false,
        pushNotifications: user.pushNotifications ?? true,
      });
    }

    setLoading(false);
  }, [user]);

  const handleMarkAsRead = (notificationId) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const handleDeleteNotification = (notificationId) => {
    if (window.confirm("Bạn có chắc muốn xóa thông báo này?")) {
      setNotifications((prev) =>
        prev.filter((notif) => notif.id !== notificationId)
      );
    }
  };

  const handleUpdateSettings = (newSettings) => {
    setSettings(newSettings);
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (hours > 24) {
      return `${Math.floor(hours / 24)} ngày trước`;
    } else if (hours > 0) {
      return `${hours} giờ trước`;
    } else {
      return "Vừa xong";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Notification Settings */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Cài đặt thông báo
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Mail className="w-5 h-5 text-gray-400" />
              <div>
                <div className="font-medium">Email</div>
                <div className="text-sm text-gray-600">
                  Nhận thông báo qua email
                </div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) =>
                  handleUpdateSettings({
                    ...settings,
                    emailNotifications: e.target.checked,
                  })
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Smartphone className="w-5 h-5 text-gray-400" />
              <div>
                <div className="font-medium">SMS</div>
                <div className="text-sm text-gray-600">
                  Nhận thông báo qua tin nhắn
                </div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.smsNotifications}
                onChange={(e) =>
                  handleUpdateSettings({
                    ...settings,
                    smsNotifications: e.target.checked,
                  })
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Volume2 className="w-5 h-5 text-gray-400" />
              <div>
                <div className="font-medium">Push Notifications</div>
                <div className="text-sm text-gray-600">
                  Thông báo đẩy trên trình duyệt
                </div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.pushNotifications}
                onChange={(e) =>
                  handleUpdateSettings({
                    ...settings,
                    pushNotifications: e.target.checked,
                  })
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Thông báo ({notifications.filter((n) => !n.read).length} chưa đọc)
        </h2>

        {notifications.length > 0 ? (
          <div className="space-y-4">
            {notifications.map((notification) => {
              const IconComponent = notification.icon;
              return (
                <div
                  key={notification.id}
                  className={`p-4 rounded-lg border transition-colors ${
                    notification.read
                      ? "border-gray-200 bg-white"
                      : "border-red-200 bg-red-50"
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`p-2 rounded-full ${notification.color}`}>
                      <IconComponent className="w-5 h-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3
                          className={`font-medium ${
                            notification.read
                              ? "text-gray-900"
                              : "text-gray-900 font-semibold"
                          }`}
                        >
                          {notification.title}
                        </h3>
                        <span className="text-sm text-gray-500">
                          {formatTimestamp(notification.timestamp)}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-3">
                        {notification.message}
                      </p>

                      <div className="flex items-center space-x-3">
                        {!notification.read && (
                          <button
                            onClick={() => handleMarkAsRead(notification.id)}
                            className="flex items-center space-x-1 text-red-600 hover:text-red-700 text-sm font-medium"
                          >
                            <Check className="w-4 h-4" />
                            <span>Đánh dấu đã đọc</span>
                          </button>
                        )}
                        <button
                          onClick={() =>
                            handleDeleteNotification(notification.id)
                          }
                          className="flex items-center space-x-1 text-gray-500 hover:text-red-600 text-sm"
                        >
                          <X className="w-4 h-4" />
                          <span>Xóa</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <Bell className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <div className="text-xl font-medium text-gray-900 mb-2">
              Không có thông báo nào
            </div>
            <div className="text-gray-600">
              Tất cả thông báo sẽ hiển thị tại đây
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsTab;
