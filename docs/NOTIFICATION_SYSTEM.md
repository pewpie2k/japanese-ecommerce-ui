# 🔔 Hệ Thống Thông Báo

## Tổng Quan

Hệ thống thông báo đã được nâng cấp hoàn chỉnh với các tính năng:

- ✅ **Badge số thông báo chưa đọc** trên icon Bell trong header
- ✅ **Modal hiển thị toàn bộ thông báo** khi click vào icon
- ✅ **Thiết kế badge giống giỏ hàng** (gradient, animation)
- ✅ **Filter thông báo** (tất cả, chưa đọc, đã đọc)
- ✅ **Actions** (đánh dấu đã đọc, xóa)
- ✅ **Real-time updates** qua SignalR
- ✅ **Toast notifications** cho thông báo mới

## Cấu Trúc

```
src/
├── components/
│   ├── Common/
│   │   ├── NotificationModal.jsx    # ✨ Modal hiển thị thông báo
│   │   └── NotificationBar.jsx      # Toast notifications
│   └── Header/
│       └── ActionButtons.jsx        # Button với badge
├── contexts/
│   └── NotificationContext.jsx      # State management
├── hooks/
│   └── useNotifications.js          # Custom hook
└── services/
    └── userNotificationService.js   # API calls
```

## Components

### 1. NotificationModal

Modal hiển thị danh sách thông báo đầy đủ.

**Props:**

- `isOpen` (boolean): Trạng thái mở/đóng modal
- `onClose` (function): Callback khi đóng modal

**Features:**

- Filter theo trạng thái (tất cả/chưa đọc/đã đọc)
- Hiển thị icon và màu sắc theo loại thông báo
- Actions: đánh dấu đã đọc, xóa
- Indicator chưa đọc (dấu chấm xanh)
- Responsive design
- Animation mượt mà

**Sử dụng:**

```jsx
import NotificationModal from "../Common/NotificationModal";

const [isOpen, setIsOpen] = useState(false);

<NotificationModal isOpen={isOpen} onClose={() => setIsOpen(false)} />;
```

### 2. ActionButtons (Updated)

Component button trong header với badge thông báo.

**Features:**

- Badge hiển thị số thông báo chưa đọc
- Màu xanh gradient cho badge thông báo
- Animation pulse để thu hút chú ý
- Click mở modal thay vì navigate

**Badge Design:**

```css
.notification-badge {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  box-shadow: 0 2px 6px rgba(59, 130, 246, 0.3);
  animation: pulse-notification 2s infinite;
}
```

### 3. useNotifications Hook

Hook truy cập notification context.

**Returns:**

```javascript
{
  // Data
  notifications: [],        // Tất cả thông báo
  unreadCount: 0,          // Số thông báo chưa đọc
  toastNotifications: [],  // Toast notifications
  loading: false,          // Trạng thái loading
  isSignalRConnected: false, // Trạng thái SignalR

  // Actions
  fetchNotifications: (showLoading) => Promise,
  fetchUnreadCount: () => Promise,
  markAsRead: (id) => Promise,
  markAllAsRead: () => Promise,
  deleteNotification: (id) => Promise,
  addNotification: (type, title, message) => void,
  showToast: (notification) => void,
  dismissToast: (id) => void,
}
```

## Loại Thông Báo

### Icons & Colors

| Type                     | Icon            | Color  |
| ------------------------ | --------------- | ------ |
| `order` / `order_status` | 📦 Package      | Blue   |
| `promotion` / `coupon`   | 🎁 Gift         | Purple |
| `payment`                | 💳 CreditCard   | Green  |
| `system`                 | 🔔 Bell         | Gray   |
| `warning`                | ⚠️ AlertCircle  | Orange |
| `success`                | ✅ CheckCircle2 | Green  |
| `info`                   | ℹ️ Info         | Blue   |

### Notification Object

```javascript
{
  id: "unique-id",
  title: "Tiêu đề thông báo",
  message: "Nội dung chi tiết",
  type: "order",              // hoặc notificationType
  isRead: false,
  isUrgent: false,
  createdAt: "2024-01-01T00:00:00Z",
  timestamp: Date
}
```

## Sử Dụng

### 1. Hiển thị Modal

```jsx
// Trong ActionButtons component
const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);

<button onClick={() => setIsNotificationModalOpen(true)}>
  <Bell />
  {unreadCount > 0 && (
    <span className="badge notification-badge">
      {unreadCount > 99 ? "99+" : unreadCount}
    </span>
  )}
</button>

<NotificationModal
  isOpen={isNotificationModalOpen}
  onClose={() => setIsNotificationModalOpen(false)}
/>
```

### 2. Đánh Dấu Đã Đọc

```jsx
const { markAsRead } = useNotifications();

const handleMarkAsRead = async (notificationId) => {
  try {
    await markAsRead(notificationId);
  } catch (error) {
    console.error("Error:", error);
  }
};
```

### 3. Xóa Thông Báo

```jsx
const { deleteNotification } = useNotifications();

const handleDelete = async (notificationId) => {
  try {
    await deleteNotification(notificationId);
  } catch (error) {
    console.error("Error:", error);
  }
};
```

### 4. Tạo Toast Notification

```jsx
const { addNotification } = useNotifications();

// Tạo toast notification (không lưu vào DB)
addNotification("success", "Thành công", "Đã thêm vào giỏ hàng");
```

## Badge Design

Badge thông báo được thiết kế giống với badge giỏ hàng:

```css
.badge {
  position: absolute;
  top: -3px;
  right: -3px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid white;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Badge thông báo - màu xanh */
.notification-badge {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  box-shadow: 0 2px 6px rgba(59, 130, 246, 0.3);
  animation: pulse-notification 2s infinite;
}

/* Badge giỏ hàng - màu đỏ */
.badge {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  box-shadow: 0 2px 6px rgba(239, 68, 68, 0.3);
}
```

## Real-time Updates

Hệ thống tự động cập nhật qua SignalR:

1. **Nhận thông báo mới**: `ReceiveNotification`
2. **Đã đọc**: `NotificationRead`
3. **Đã xóa**: `NotificationDeleted`

**Fallback:** Polling 60 giây khi SignalR disconnect.

## Responsive Design

### Desktop

- Badge: 22x22px
- Font: 12px
- Full modal với filters

### Tablet (< 768px)

- Badge: 18x18px
- Font: 10px
- Modal điều chỉnh padding

### Mobile (< 480px)

- Badge: 18x18px
- Font: 10px
- Modal full height với scroll

## Animation

### Pulse Animation (Badge)

```css
@keyframes pulse-notification {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
}
```

### Slide In (Modal)

```css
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
```

## Best Practices

### 1. Luôn kiểm tra context

```jsx
const { unreadCount } = useNotifications();

if (unreadCount === undefined) {
  console.error("NotificationProvider not found!");
  return null;
}
```

### 2. Handle loading state

```jsx
if (loading && notifications.length === 0) {
  return <LoadingSpinner />;
}
```

### 3. Error handling

```jsx
try {
  await markAsRead(id);
} catch (error) {
  console.error("Error:", error);
  // Show error notification
  addNotification("error", "Lỗi", error.message);
}
```

### 4. Prevent body scroll

```jsx
useEffect(() => {
  if (isOpen) {
    document.body.style.overflow = "hidden";
  }
  return () => {
    document.body.style.overflow = "unset";
  };
}, [isOpen]);
```

## Testing

### Test Badge Display

1. Login với user có thông báo
2. Kiểm tra badge hiển thị số đúng
3. Kiểm tra màu sắc và animation

### Test Modal

1. Click vào bell icon
2. Modal hiển thị với filters
3. Filter hoạt động đúng
4. Actions (đánh dấu đã đọc, xóa) hoạt động

### Test Real-time

1. Tạo thông báo mới từ backend
2. Badge tự động cập nhật
3. Toast notification hiển thị
4. Modal tự động refresh

## Troubleshooting

### Badge không hiển thị

- Kiểm tra `NotificationProvider` đã wrap App chưa
- Kiểm tra `unreadCount` có giá trị không
- Kiểm tra CSS z-index

### Modal không mở

- Kiểm tra state `isOpen`
- Kiểm tra event handler `onClick`
- Kiểm tra console có error không

### Real-time không hoạt động

- Kiểm tra SignalR connection
- Kiểm tra subscription events
- Fallback polling sẽ chạy sau 60s

## Next Steps

- [ ] Thêm sound notification
- [ ] Push notification (browser)
- [ ] Group notifications by date
- [ ] Search/filter notifications
- [ ] Notification preferences
- [ ] Mark read on scroll
