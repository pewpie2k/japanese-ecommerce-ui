# 🎯 HƯỚNG DẪN TÍCH HỢP HỆ THỐNG ĐƠN HÀNG & THÔNG BÁO

## 📋 Tổng quan

Hệ thống đã được cập nhật để đồng bộ với Backend API mới, bao gồm:

- ✅ Workflow đơn hàng đầy đủ (10 trạng thái)
- ✅ Hệ thống thông báo real-time
- ✅ API endpoints cho admin/staff và customer

---

## 🚀 Các file đã tạo/cập nhật

### 1. Constants & Enums

**File: `src/constants/orderEnums.js`**

- `OrderStatus` - Enum 10 trạng thái đơn hàng
- `PaymentStatus` - Enum trạng thái thanh toán
- `NotificationType` - Enum loại thông báo (Order, System, Promotion, Account)
- Utility functions: `canCancelOrder()`, `canConfirmOrder()`, `getAvailableStatusTransitions()`, etc.

### 2. Services

**File: `src/services/userNotificationService.js`** ✨ MỚI

```javascript
import { userNotificationService } from "../services/userNotificationService";

// Lấy danh sách thông báo
await userNotificationService.getNotifications({ page: 1, pageSize: 20 });

// Đánh dấu đã đọc
await userNotificationService.markAsRead(notificationId);
await userNotificationService.markAllAsRead();

// Xóa thông báo
await userNotificationService.deleteNotification(notificationId);

// Lấy số lượng chưa đọc
const count = await userNotificationService.getUnreadCount();
```

**File: `src/services/orderService.js`** ✅ CẬP NHẬT
Thêm các methods mới cho workflow:

```javascript
import { orderService } from "../services/orderService";

// ===== ADMIN/STAFF ACTIONS =====
// Step 2: Xác nhận đơn hàng
await orderService.confirmOrder(orderId);

// Step 3: Bắt đầu xử lý
await orderService.processOrder(orderId, "Đang chuẩn bị hàng");

// Step 4: Đóng gói
await orderService.packOrder(orderId, "Đã đóng gói xong");

// Step 5: Giao vận chuyển
await orderService.shipOrder(orderId, {
  trackingNumber: "GHN123456",
  shippingCarrier: "Giao Hàng Nhanh",
  estimatedDeliveryDate: "2024-12-20",
  shippingNotes: "Giao sau 6h",
});

// Step 6: Đang giao hàng
await orderService.outForDelivery(orderId, "Shipper đang giao");

// Step 7: Đã giao hàng
await orderService.deliverOrder(orderId);

// Giao thất bại (restore inventory)
await orderService.deliveryFailed(orderId, "Khách không có nhà");

// ===== CUSTOMER ACTIONS =====
// Step 8: Xác nhận nhận hàng
await orderService.confirmDelivery(orderId, {
  isReceived: true,
  notes: "Hàng đã nhận, rất tốt",
});

// Báo chưa nhận được hàng (URGENT notification to admin)
await orderService.confirmDelivery(orderId, {
  isReceived: false,
  notes: "Tôi chưa nhận được hàng",
});

// ===== INFO ENDPOINTS =====
// Lấy lịch sử trạng thái
await orderService.getOrderStatusHistory(orderId);

// Lấy danh sách notes
await orderService.getOrderNotes(orderId);

// Thống kê (Admin)
await orderService.getOrderStats({ fromDate, toDate });
await orderService.getRecentOrders(20);
```

### 3. Context & Hooks

**File: `src/contexts/NotificationContext.jsx`** ✨ MỚI
Context quản lý thông báo toàn app với:

- Polling notifications mỗi 30s
- Toast notifications tự động
- Unread count badge
- Mark as read/delete functionality

**File: `src/hooks/useNotifications.js`** ✅ CẬP NHẬT
Hook tích hợp NotificationContext:

```javascript
import { useNotifications } from "../hooks/useNotifications";

function MyComponent() {
  const {
    notifications, // Danh sách thông báo
    unreadCount, // Số lượng chưa đọc
    toastNotifications, // Toast notifications để hiển thị
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    showToast, // Hiển thị toast thủ công
    dismissToast,
  } = useNotifications();

  return (
    <div>
      <span>Unread: {unreadCount}</span>
    </div>
  );
}
```

---

## 🔧 CÁC BƯỚC TÍCH HỢP

### BƯỚC 1: Wrap App với NotificationProvider

**File: `src/App.jsx` hoặc `src/main.jsx`**

```jsx
import { NotificationProvider } from "./contexts/NotificationContext";

function App() {
  return (
    <NotificationProvider>{/* Your app components */}</NotificationProvider>
  );
}
```

### BƯỚC 2: Cập nhật NotificationBar để hiển thị toast

**File: `src/components/Common/NotificationBar.jsx`**

```jsx
import { useNotifications } from "../../hooks/useNotifications";

function NotificationBar() {
  const { toastNotifications, dismissToast } = useNotifications();

  return (
    <div className="fixed top-20 right-4 z-[100] space-y-3">
      {toastNotifications.map((notif) => (
        <div key={notif.id} className="...toast-styles">
          <span>{notif.message}</span>
          <button onClick={() => dismissToast(notif.id)}>×</button>
        </div>
      ))}
    </div>
  );
}
```

### BƯỚC 3: Cập nhật NotificationsTab với API thực

**File: `src/components/Profile/NotificationsTab.jsx`**

```jsx
import { useNotifications } from "../../hooks/useNotifications";
import { NotificationType } from "../../constants/orderEnums";

function NotificationsTab() {
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  // Không cần fetchNotifications() - context tự động polling

  return (
    <div>
      <h2>Thông báo ({unreadCount} chưa đọc)</h2>
      {notifications.map((notif) => (
        <div key={notif.id}>
          <h3>{notif.title}</h3>
          <p>{notif.message}</p>
          {!notif.isRead && (
            <button onClick={() => markAsRead(notif.id)}>
              Đánh dấu đã đọc
            </button>
          )}
          <button onClick={() => deleteNotification(notif.id)}>Xóa</button>
        </div>
      ))}
    </div>
  );
}
```

### BƯỚC 4: Cập nhật Header với unread badge

**File: `src/components/Header/Header.jsx`**

```jsx
import { useNotifications } from "../../hooks/useNotifications";

function Header() {
  const { unreadCount } = useNotifications();

  return (
    <nav>
      <Link to="/profile/notifications">
        <Bell />
        {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
      </Link>
    </nav>
  );
}
```

### BƯỚC 5: Thêm actions cho OrderHistory (Customer)

**File: `src/components/Profile/OrderHistory.jsx`**

Thêm các buttons dựa trên order status:

```jsx
import { orderService } from "../../services/orderService";
import {
  OrderStatus,
  canCustomerConfirmDelivery,
} from "../../constants/orderEnums";

function OrderHistoryItem({ order }) {
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleConfirmDelivery = async (isReceived, notes) => {
    try {
      await orderService.confirmDelivery(order.id, { isReceived, notes });
      alert(
        isReceived
          ? "Cảm ơn bạn đã xác nhận!"
          : "Chúng tôi sẽ liên hệ với bạn ngay"
      );
      // Refresh orders
    } catch (error) {
      alert(error.message);
    }
  };

  const handleCancelOrder = async () => {
    if (!window.confirm("Bạn có chắc muốn hủy đơn hàng?")) return;

    try {
      await orderService.cancelOrder(order.id, "Tôi đổi ý");
      alert("Đơn hàng đã được hủy");
      // Refresh orders
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div>
      {/* Order info */}

      {/* Action buttons */}
      <div className="actions">
        {order.status === OrderStatus.PENDING && (
          <button onClick={handleCancelOrder}>Hủy đơn hàng</button>
        )}

        {canCustomerConfirmDelivery(order.status) && (
          <>
            <button onClick={() => setShowConfirmModal(true)}>
              ✅ Xác nhận đã nhận hàng
            </button>
            <button
              onClick={() =>
                handleConfirmDelivery(false, "Chưa nhận được hàng")
              }
            >
              🚨 Báo chưa nhận được hàng
            </button>
          </>
        )}
      </div>

      {/* Confirm Modal */}
      {showConfirmModal && (
        <ConfirmDeliveryModal
          onConfirm={handleConfirmDelivery}
          onClose={() => setShowConfirmModal(false)}
        />
      )}
    </div>
  );
}
```

### BƯỚC 6: Thêm workflow actions cho AdminOrders (Admin/Staff)

**File: `src/admin/pages/AdminOrders.jsx`**

```jsx
import { orderService } from "../../services/orderService";
import { getAvailableStatusTransitions } from "../../constants/orderEnums";

function AdminOrderRow({ order, onRefresh }) {
  const [showActionModal, setShowActionModal] = useState(null);

  const availableActions = getAvailableStatusTransitions(order.status);

  const handleAction = async (action, data = {}) => {
    try {
      switch (action) {
        case "confirm":
          await orderService.confirmOrder(order.id);
          break;
        case "process":
          await orderService.processOrder(order.id, data.notes);
          break;
        case "pack":
          await orderService.packOrder(order.id, data.notes);
          break;
        case "ship":
          await orderService.shipOrder(order.id, data);
          break;
        case "outForDelivery":
          await orderService.outForDelivery(order.id, data.notes);
          break;
        case "deliver":
          await orderService.deliverOrder(order.id);
          break;
        case "deliveryFailed":
          await orderService.deliveryFailed(order.id, data.reason);
          break;
      }

      alert("Cập nhật thành công!");
      onRefresh();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <tr>
      {/* Order data */}
      <td>
        <select
          value={order.status}
          onChange={(e) => {
            const action = availableActions.find(
              (a) => a.status === Number(e.target.value)
            );
            if (action) setShowActionModal(action.action);
          }}
        >
          {availableActions.map((action) => (
            <option key={action.status} value={action.status}>
              {action.text}
            </option>
          ))}
        </select>
      </td>

      {/* Action Modals */}
      {showActionModal === "ship" && (
        <ShipOrderModal
          onSubmit={(data) => handleAction("ship", data)}
          onClose={() => setShowActionModal(null)}
        />
      )}
    </tr>
  );
}
```

---

## 📊 BACKEND API REFERENCE

### Order Workflow Endpoints

| Endpoint                            | Method | Role        | Description               |
| ----------------------------------- | ------ | ----------- | ------------------------- |
| `/api/orders`                       | POST   | Customer    | Tạo đơn hàng mới          |
| `/api/orders/{id}`                  | GET    | All         | Xem chi tiết đơn hàng     |
| `/api/orders/{id}`                  | DELETE | Customer    | Hủy đơn (chỉ khi Pending) |
| `/api/orders/{id}/confirm`          | PATCH  | Admin/Staff | Xác nhận đơn hàng         |
| `/api/orders/{id}/process`          | PATCH  | Admin/Staff | Bắt đầu xử lý             |
| `/api/orders/{id}/pack`             | PATCH  | Admin/Staff | Đóng gói                  |
| `/api/orders/{id}/ship`             | PATCH  | Admin/Staff | Giao vận chuyển           |
| `/api/orders/{id}/out-for-delivery` | PATCH  | Admin/Staff | Đang giao hàng            |
| `/api/orders/{id}/deliver`          | PATCH  | Admin/Staff | Đã giao hàng              |
| `/api/orders/{id}/confirm-delivery` | POST   | Customer    | Xác nhận nhận hàng        |
| `/api/orders/{id}/delivery-failed`  | PATCH  | Admin/Staff | Giao thất bại             |
| `/api/orders/{id}/status-history`   | GET    | All         | Lịch sử trạng thái        |
| `/api/orders/{id}/notes`            | GET    | All         | Danh sách notes           |

### Notification Endpoints

| Endpoint                               | Method | Description             |
| -------------------------------------- | ------ | ----------------------- |
| `/api/user-notifications`              | GET    | Lấy danh sách thông báo |
| `/api/user-notifications/unread-count` | GET    | Số lượng chưa đọc       |
| `/api/user-notifications/{id}/read`    | PUT    | Đánh dấu đã đọc         |
| `/api/user-notifications/read-all`     | PUT    | Đánh dấu tất cả đã đọc  |
| `/api/user-notifications/{id}`         | DELETE | Xóa thông báo           |

---

## 🎨 NOTIFICATION TYPES & STYLES

```javascript
import { NotificationType } from '../constants/orderEnums';

// Type 1: Order notifications (blue)
{
  type: NotificationType.ORDER,
  title: "Đơn hàng đã được xác nhận",
  message: "Đơn hàng #SKR-001 đang được chuẩn bị",
  isUrgent: false
}

// Type 2: System notifications (gray)
{
  type: NotificationType.SYSTEM,
  title: "Bảo trì hệ thống",
  message: "Hệ thống sẽ bảo trì từ 2h-4h sáng",
  isUrgent: false
}

// Type 3: Promotion notifications (purple)
{
  type: NotificationType.PROMOTION,
  title: "🎉 Giảm 20% toàn bộ sản phẩm",
  message: "Áp dụng đến 31/12",
  isUrgent: false
}

// Type 4: Account notifications (green)
{
  type: NotificationType.ACCOUNT,
  title: "Cập nhật thông tin thành công",
  message: "Thông tin tài khoản đã được cập nhật",
  isUrgent: false
}

// URGENT notification (red/warning)
{
  type: NotificationType.ORDER,
  title: "🚨 KHẨN CẤP: Khách hàng CHƯA nhận được hàng",
  message: "Đơn #SKR-001 - Khách báo chưa nhận hàng",
  isUrgent: true  // Hiển thị màu đỏ, ưu tiên cao
}
```

---

## ✅ CHECKLIST TESTING

### Customer Flow

- [ ] Tạo đơn hàng mới → Nhận thông báo "Đơn hàng đã được tạo"
- [ ] Hủy đơn (Pending) → Thành công, nhận thông báo
- [ ] Thử hủy đơn (Confirmed+) → Lỗi "Không thể hủy"
- [ ] Xem chi tiết đơn hàng → Hiển thị đầy đủ thông tin
- [ ] Xem status history → Timeline đầy đủ
- [ ] Xác nhận đã nhận hàng (Delivered) → Nhận thông báo cảm ơn
- [ ] Báo chưa nhận được hàng → Admin nhận URGENT notification

### Admin/Staff Flow

- [ ] Xác nhận đơn hàng → Customer nhận thông báo
- [ ] Xử lý đơn hàng → Customer nhận thông báo
- [ ] Đóng gói → Customer nhận thông báo
- [ ] Giao vận chuyển (với tracking) → Customer nhận tracking number
- [ ] Đang giao hàng → Customer nhận thông báo
- [ ] Đã giao hàng → Customer nhận thông báo yêu cầu xác nhận
- [ ] Giao thất bại → Inventory restored, customer nhận thông báo

### Notification System

- [ ] Polling hoạt động (kiểm tra console log mỗi 30s)
- [ ] Toast hiển thị khi có thông báo mới
- [ ] Unread count badge cập nhật real-time
- [ ] Đánh dấu đã đọc hoạt động
- [ ] Xóa thông báo hoạt động
- [ ] URGENT notifications hiển thị nổi bật

---

## 🚧 CẦN LÀM TIẾP (OPTIONAL)

1. **OrderDetailModal.jsx** - Modal chi tiết đơn hàng đầy đủ
2. **OrderStatusTimeline.jsx** - Timeline visual đẹp mắt
3. **Confirm/Action Modals** - Ship modal, Process modal, etc.
4. **WebSocket Integration** - Real-time notifications (thay vì polling)
5. **Push Notifications** - Browser push notifications
6. **Email Notifications** - Gửi email khi order status thay đổi

---

## 📞 HỖ TRỢ

Nếu gặp lỗi, kiểm tra:

1. ✅ NotificationProvider đã wrap App chưa?
2. ✅ Token authentication còn hạn không?
3. ✅ Backend API đã chạy chưa?
4. ✅ Console log có lỗi CORS không?

---

**Tạo bởi:** GitHub Copilot  
**Ngày:** 15/11/2025  
**Version:** 1.0
