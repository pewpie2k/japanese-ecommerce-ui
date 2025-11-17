# 🚀 Quick Start - Hệ Thống Thông Báo

## ✅ Đã Hoàn Thành

Hệ thống thông báo đã được triển khai hoàn chỉnh với:

- ✅ Badge số lượng chưa đọc (giống giỏ hàng)
- ✅ Modal hiển thị toàn bộ thông báo
- ✅ Filter, mark as read, delete
- ✅ Real-time qua SignalR
- ✅ Responsive design

---

## 🎯 Cách Sử Dụng Ngay

### 1. Xem Badge Thông Báo

Nhìn lên **header** ở góc phải, bạn sẽ thấy:

```
🔔 ← Icon Bell
╔═╗
║5║ ← Badge xanh với số thông báo chưa đọc
╚═╝
```

### 2. Mở Modal Thông Báo

**Click vào icon Bell** → Modal sẽ mở ra với:

- Tất cả thông báo
- Filter tabs
- Actions (đánh dấu đã đọc, xóa)

### 3. Test Ngay

Sử dụng test component:

```jsx
import NotificationTestComponent from "__dev__/debug-components/NotificationTestComponent";

// Add to your route or render directly
<NotificationTestComponent />;
```

**Hoặc truy cập URL:**

```
http://localhost:5173/test-notifications
```

---

## 📂 Files Chính

### Components

```
src/components/Common/NotificationModal.jsx  ← Modal hiển thị
src/components/Header/ActionButtons.jsx      ← Badge & Button
```

### Context & Hook

```
src/contexts/NotificationContext.jsx  ← State management
src/hooks/useNotifications.js         ← Custom hook
```

### Documentation

```
docs/NOTIFICATION_SYSTEM.md                  ← Full docs
docs/NOTIFICATION_IMPLEMENTATION_SUMMARY.md  ← Summary
docs/NOTIFICATION_VISUAL_DEMO.md             ← Visual demo
```

---

## 🎨 Badge Design

**Notification Badge** (Xanh):

- Background: Gradient blue (#3b82f6 → #2563eb)
- Animation: Pulse effect
- Size: 22x22px (18px mobile)
- Border: 2px white
- Shadow: Blue glow

**Giống Cart Badge** nhưng màu khác:

- Cart: Đỏ (#ef4444 → #dc2626)
- Notification: Xanh (#3b82f6 → #2563eb)

---

## 🔧 API Methods

```javascript
const {
  // Data
  notifications, // Tất cả thông báo
  unreadCount, // Số chưa đọc
  loading, // Loading state

  // Actions
  markAsRead, // Đánh dấu 1 cái đã đọc
  markAllAsRead, // Đánh dấu tất cả đã đọc
  deleteNotification, // Xóa thông báo
  fetchNotifications, // Refresh danh sách
} = useNotifications();
```

---

## 🎬 Demo Scenarios

### Scenario 1: Nhận Thông Báo Mới

1. Server gửi notification
2. Badge tự động cập nhật (+1)
3. Toast notification hiển thị
4. Click Bell → Xem trong modal

### Scenario 2: Đánh Dấu Đã Đọc

1. Click Bell → Mở modal
2. Click vào thông báo
3. Tự động mark as read
4. Badge giảm (-1)
5. Thông báo chuyển sang "đã đọc"

### Scenario 3: Filter Thông Báo

1. Mở modal
2. Click tab "Chưa đọc"
3. Chỉ hiển thị thông báo chưa đọc
4. Click tab "Đã đọc"
5. Chỉ hiển thị thông báo đã đọc

---

## 🐛 Troubleshooting

### Badge không hiển thị?

**Kiểm tra:**

1. User đã login chưa?
2. NotificationProvider đã wrap App chưa?
3. Console có lỗi không?

**Fix:**

```jsx
// App.jsx hoặc main.jsx
<NotificationProvider>
  <App />
</NotificationProvider>
```

### Modal không mở?

**Kiểm tra:**

1. Console có lỗi không?
2. Click event hoạt động không?
3. State `isOpen` được set chưa?

### Real-time không hoạt động?

**Kiểm tra:**

1. SignalR connection status
2. Backend SignalR hub có running không?
3. Polling fallback sẽ chạy sau 60s

---

## 📱 Responsive

### Desktop

- Badge: 22x22px
- Modal: 672px width
- Full features

### Mobile

- Badge: 18x18px
- Modal: Full width
- Touch-friendly buttons

---

## 🎯 Next Steps

### Bước 1: Test Cơ Bản

- [ ] Xem badge có hiển thị không
- [ ] Click Bell → Modal mở
- [ ] Test filter tabs
- [ ] Test mark as read
- [ ] Test delete

### Bước 2: Test Real-time

- [ ] Tạo notification từ backend
- [ ] Badge tự động cập nhật
- [ ] Toast hiển thị
- [ ] Modal refresh

### Bước 3: Test Responsive

- [ ] Desktop view
- [ ] Tablet view
- [ ] Mobile view
- [ ] Touch interactions

---

## 💡 Tips

### Tạo Toast Notification

```javascript
const { addNotification } = useNotifications();

// Instant feedback (không lưu DB)
addNotification("success", "Thành công", "Đã thêm vào giỏ hàng");
```

### Check SignalR Status

```javascript
const { isSignalRConnected } = useNotifications();

console.log("SignalR:", isSignalRConnected ? "✓" : "✗");
```

### Refresh Notifications

```javascript
const { fetchNotifications } = useNotifications();

// Manual refresh
await fetchNotifications(true); // with loading
```

---

## 📚 Full Documentation

Xem chi tiết:

- **Full docs**: `docs/NOTIFICATION_SYSTEM.md`
- **Implementation**: `docs/NOTIFICATION_IMPLEMENTATION_SUMMARY.md`
- **Visual demo**: `docs/NOTIFICATION_VISUAL_DEMO.md`

---

## 🎉 That's It!

Bạn đã có hệ thống thông báo hoàn chỉnh với:

- ✅ Badge đẹp mắt
- ✅ Modal đầy đủ tính năng
- ✅ Real-time updates
- ✅ Responsive design

**Enjoy your new notification system!** 🚀

---

## 📞 Need Help?

1. Check console log
2. Check NotificationProvider
3. Check SignalR connection
4. Read full docs in `docs/NOTIFICATION_SYSTEM.md`
