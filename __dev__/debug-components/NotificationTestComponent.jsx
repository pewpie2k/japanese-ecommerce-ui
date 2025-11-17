import React from "react";
import { useNotifications } from "../../hooks/useNotifications";
import { Bell, Package, Gift, CreditCard, AlertCircle } from "lucide-react";

/**
 * ==========================================
 * NOTIFICATION TEST COMPONENT
 * ==========================================
 * Component để test hệ thống thông báo:
 * - Tạo thông báo test
 * - Kiểm tra badge
 * - Test modal
 * - Test real-time updates
 */

const NotificationTestComponent = () => {
  const {
    notifications,
    unreadCount,
    loading,
    isSignalRConnected,
    addNotification,
    fetchNotifications,
  } = useNotifications();

  // Tạo mock notifications cho testing
  const createMockNotification = (type) => {
    const mockData = {
      order: {
        title: "Đơn hàng đã được giao",
        message: "Đơn hàng #SKR-2024-001 đã được giao thành công",
        type: "order",
        isUrgent: false,
      },
      promotion: {
        title: "Khuyến mãi đặc biệt",
        message: "Giảm 20% cho tất cả sản phẩm gốm sứ",
        type: "promotion",
        isUrgent: false,
      },
      payment: {
        title: "Thanh toán thành công",
        message: "Đã thanh toán 2.850.000₫ cho đơn hàng SKR-2024-002",
        type: "payment",
        isUrgent: false,
      },
      warning: {
        title: "Cảnh báo hệ thống",
        message: "Hệ thống sẽ bảo trì vào 2h sáng ngày mai",
        type: "warning",
        isUrgent: true,
      },
      success: {
        title: "Cập nhật thành công",
        message: "Thông tin tài khoản đã được cập nhật",
        type: "success",
        isUrgent: false,
      },
    };

    const data = mockData[type] || mockData.order;

    // Tạo toast notification (hiển thị ngay)
    addNotification(data.type, data.title, data.message);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
          <Bell className="w-8 h-8 text-blue-600" />
          Notification System Test
        </h1>

        {/* Status */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Total</div>
            <div className="text-2xl font-bold text-blue-600">
              {notifications.length}
            </div>
          </div>
          <div className="bg-red-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Unread</div>
            <div className="text-2xl font-bold text-red-600">{unreadCount}</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">SignalR</div>
            <div className="text-sm font-semibold">
              {isSignalRConnected ? (
                <span className="text-green-600">✓ Connected</span>
              ) : (
                <span className="text-red-600">✗ Disconnected</span>
              )}
            </div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Status</div>
            <div className="text-sm font-semibold">
              {loading ? (
                <span className="text-purple-600">Loading...</span>
              ) : (
                <span className="text-green-600">Ready</span>
              )}
            </div>
          </div>
        </div>

        {/* Create Test Notifications */}
        <div className="border-t pt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Tạo Thông Báo Test
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <button
              onClick={() => createMockNotification("order")}
              className="flex items-center gap-2 px-4 py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg font-medium transition-colors"
            >
              <Package className="w-5 h-5" />
              Order
            </button>
            <button
              onClick={() => createMockNotification("promotion")}
              className="flex items-center gap-2 px-4 py-3 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-lg font-medium transition-colors"
            >
              <Gift className="w-5 h-5" />
              Promotion
            </button>
            <button
              onClick={() => createMockNotification("payment")}
              className="flex items-center gap-2 px-4 py-3 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg font-medium transition-colors"
            >
              <CreditCard className="w-5 h-5" />
              Payment
            </button>
            <button
              onClick={() => createMockNotification("warning")}
              className="flex items-center gap-2 px-4 py-3 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-lg font-medium transition-colors"
            >
              <AlertCircle className="w-5 h-5" />
              Warning
            </button>
            <button
              onClick={() => createMockNotification("success")}
              className="flex items-center gap-2 px-4 py-3 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg font-medium transition-colors"
            >
              <Bell className="w-5 h-5" />
              Success
            </button>
            <button
              onClick={() => fetchNotifications(true)}
              className="flex items-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
            >
              <Bell className="w-5 h-5" />
              Refresh
            </button>
          </div>
        </div>

        {/* Instructions */}
        <div className="border-t mt-6 pt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Hướng Dẫn Test
          </h2>
          <div className="space-y-2 text-sm text-gray-600">
            <p>
              <strong>1. Badge:</strong> Click các button trên để tạo toast
              notifications. Badge ở header sẽ tự động cập nhật.
            </p>
            <p>
              <strong>2. Modal:</strong> Click vào icon Bell ở header để mở
              modal xem tất cả thông báo.
            </p>
            <p>
              <strong>3. Filter:</strong> Trong modal, click các tab để filter
              thông báo (Tất cả / Chưa đọc / Đã đọc).
            </p>
            <p>
              <strong>4. Actions:</strong> Click vào thông báo để đánh dấu đã
              đọc, hoặc click nút Xóa để xóa.
            </p>
            <p>
              <strong>5. Real-time:</strong> Nếu SignalR connected, thông báo
              mới sẽ tự động hiển thị.
            </p>
          </div>
        </div>

        {/* Current Notifications List */}
        <div className="border-t mt-6 pt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Danh Sách Thông Báo ({notifications.length})
          </h2>
          {notifications.length === 0 ? (
            <p className="text-gray-500 text-sm">
              Chưa có thông báo nào. Click các button trên để tạo test
              notifications.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {notifications.slice(0, 5).map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3 rounded-lg border ${
                    notif.isRead
                      ? "bg-white border-gray-200"
                      : "bg-blue-50 border-blue-200"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-semibold text-sm text-gray-900">
                        {notif.title}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        {notif.message}
                      </div>
                    </div>
                    {!notif.isRead && (
                      <div className="w-2 h-2 bg-blue-600 rounded-full ml-2 mt-1"></div>
                    )}
                  </div>
                </div>
              ))}
              {notifications.length > 5 && (
                <p className="text-sm text-gray-500 text-center pt-2">
                  Và {notifications.length - 5} thông báo khác...
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationTestComponent;
