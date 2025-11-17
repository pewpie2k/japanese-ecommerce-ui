# 🔔 Admin Notification System

## 📋 Tổng quan

Hệ thống thông báo cho Admin Panel với 3 luồng chính:

1. **User đặt hàng** → Thông báo cho Admin
2. **Admin đổi trạng thái đơn** → Thông báo cho Customer
3. **User hủy đơn** → Thông báo cho Admin

## 🏗️ Kiến trúc

### Frontend Components

```
src/admin/
├── components/
│   ├── NotificationModal.jsx        # Admin notification modal
│   └── AdminLayout.jsx              # Tích hợp notification button & badge
├── contexts/
│   └── (Sử dụng NotificationContext từ customer)
└── hooks/
    └── (Sử dụng useNotifications từ customer)
```

### Backend Flow (ASP.NET Core)

```
Services/
├── OrderService.cs
│   ├── CreateOrderAsync()           # Gửi notification cho admin
│   ├── UpdateOrderStatusAsync()     # Gửi notification cho customer
│   └── CancelOrderAsync()           # Gửi notification cho admin
└── NotificationService.cs
    └── SendToGroupAsync()           # Gửi tới SignalR group "admins"
```

## 🔄 Luồng hoạt động

### 1️⃣ User Đặt Hàng

**Trigger:** `OrderService.CreateOrderAsync()`

**Actions:**

```csharp
// 1. Tạo order thành công
var order = await _orderRepository.CreateAsync(orderData);

// 2. Gửi notification cho customer
await _notificationService.CreateNotificationAsync(new CreateNotificationDto
{
    UserId = order.CustomerId,
    Type = NotificationType.Order,
    Title = "Đơn hàng đã được tạo",
    Message = $"Đơn hàng #{order.OrderNumber} đã được tạo thành công",
    Data = new { orderId = order.Id, orderNumber = order.OrderNumber }
});

// 3. Gửi notification cho admin group
await _notificationService.SendToGroupAsync("admins", new NotificationDto
{
    Type = NotificationType.NewOrder,
    Title = "Đơn hàng mới",
    Message = $"Khách hàng {order.CustomerName} vừa đặt đơn hàng #{order.OrderNumber}",
    Data = new { orderId = order.Id, customerId = order.CustomerId },
    IsUrgent = true
});
```

**Frontend (Customer):**

- ✅ Toast notification: "Đơn hàng đã được tạo"
- ✅ Badge +1 chưa đọc

**Frontend (Admin):**

- 🔔 SignalR realtime notification
- 🔴 Badge +1 chưa đọc
- 🎯 Click → Navigate to `/admin/orders/{orderId}`

---

### 2️⃣ Admin Đổi Trạng Thái Đơn

**Trigger:** `OrderService.UpdateOrderStatusAsync()`

**Actions:**

```csharp
// 1. Cập nhật status
order.Status = newStatus;
await _orderRepository.UpdateAsync(order);

// 2. Gửi notification cho customer
string message = newStatus switch
{
    OrderStatus.Confirmed => "Đơn hàng đã được xác nhận",
    OrderStatus.Processing => "Đơn hàng đang được xử lý",
    OrderStatus.Shipping => "Đơn hàng đang được giao",
    OrderStatus.Delivered => "Đơn hàng đã được giao thành công",
    OrderStatus.Cancelled => "Đơn hàng đã bị hủy",
    _ => "Trạng thái đơn hàng đã thay đổi"
};

await _notificationService.CreateNotificationAsync(new CreateNotificationDto
{
    UserId = order.CustomerId,
    Type = NotificationType.OrderStatus,
    Title = $"Cập nhật đơn hàng #{order.OrderNumber}",
    Message = message,
    Data = new { orderId = order.Id, status = newStatus },
    IsUrgent = newStatus == OrderStatus.Cancelled
});

// 3. (Tùy status) Gửi notification cho admin group
if (newStatus == OrderStatus.Delivered)
{
    await _notificationService.SendToGroupAsync("admins", new NotificationDto
    {
        Type = NotificationType.Success,
        Title = "Giao hàng thành công",
        Message = $"Đơn hàng #{order.OrderNumber} đã được giao",
        Data = new { orderId = order.Id }
    });
}
```

**Frontend (Customer):**

- 🔔 SignalR realtime notification
- 🔴 Badge +1 chưa đọc
- 🎯 Click → Navigate to `/profile/orders/{orderId}`

**Frontend (Admin):**

- ℹ️ (Tùy status) Toast notification cho admin

---

### 3️⃣ User Hủy Đơn

**Trigger:** `OrderService.CancelOrderAsync()`

**Actions:**

```csharp
// 1. Hủy order
order.Status = OrderStatus.Cancelled;
order.CancelledAt = DateTime.UtcNow;
order.CancellationReason = reason;
await _orderRepository.UpdateAsync(order);

// 2. Gửi notification cho customer
await _notificationService.CreateNotificationAsync(new CreateNotificationDto
{
    UserId = order.CustomerId,
    Type = NotificationType.Warning,
    Title = "Đơn hàng đã hủy",
    Message = $"Đơn hàng #{order.OrderNumber} đã được hủy",
    Data = new { orderId = order.Id, reason = reason }
});

// 3. Gửi notification cho admin group
await _notificationService.SendToGroupAsync("admins", new NotificationDto
{
    Type = NotificationType.Warning,
    Title = "Đơn hàng bị hủy",
    Message = $"Khách hàng {order.CustomerName} đã hủy đơn #{order.OrderNumber}",
    Data = new {
        orderId = order.Id,
        customerId = order.CustomerId,
        reason = reason
    },
    IsUrgent = true
});
```

**Frontend (Customer):**

- ⚠️ Toast notification: "Đơn hàng đã hủy"
- 🔴 Badge +1 chưa đọc

**Frontend (Admin):**

- 🔔 SignalR realtime notification
- 🔴 Badge +1 chưa đọc (urgent)
- 🎯 Click → Navigate to `/admin/orders/{orderId}`

---

## 🎨 UI/UX Features

### Admin Notification Modal

**Design:**

- 📱 Responsive modal (max-width: 2xl)
- 🎨 Gradient header (blue → purple)
- 🔍 Filter tabs: Tất cả | Chưa đọc | Đã đọc
- ✅ "Đánh dấu tất cả đã đọc" button

**Notification Types & Icons:**

```javascript
{
  NewOrder: ShoppingCart (purple),
  OrderStatus: Package (blue),
  Payment: CreditCard (green),
  User: UserCheck (indigo),
  Stats: TrendingUp (cyan),
  Warning: AlertCircle (orange),
  Success: CheckCircle2 (green),
  Info: Info (blue),
  System: Bell (gray)
}
```

**Features:**

- 🔴 Unread indicator (blue dot)
- ⏰ Smart timestamp (vừa xong, 5 phút trước, 2 giờ trước, 3 ngày trước)
- 🗑️ Delete notification
- ✅ Mark as read on click
- 🎯 Auto-navigate based on notification data

### Badge System

**Header Button:**

```jsx
<button onClick={() => setNotificationModalOpen(true)}>
  <Bell size={20} />
  {unreadCount > 0 && <div className="notification-badge">{unreadCount}</div>}
</button>
```

**CSS:**

```css
.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}
```

---

## 🔐 Backend Requirements

### NotificationService.cs

```csharp
public interface INotificationService
{
    // Gửi cho 1 user cụ thể
    Task CreateNotificationAsync(CreateNotificationDto dto);

    // Gửi cho admin group
    Task SendToGroupAsync(string groupName, NotificationDto dto);

    // Lấy danh sách notification (có phân trang)
    Task<PagedResult<NotificationResponseDto>> GetUserNotificationsAsync(
        Guid userId,
        int page,
        int pageSize,
        bool unreadOnly = false
    );

    // Đánh dấu đã đọc
    Task MarkAsReadAsync(Guid notificationId, Guid userId);
    Task MarkAllAsReadAsync(Guid userId);

    // Xóa notification
    Task DeleteNotificationAsync(Guid notificationId, Guid userId);
}
```

### SignalR Hub

```csharp
public class NotificationHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst("nameid")?.Value;
        var userRole = Context.User?.FindFirst(ClaimTypes.Role)?.Value;

        // Nếu là Admin/SuperAdmin → Join admin group
        if (userRole == "Admin" || userRole == "SuperAdmin")
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, "admins");
        }

        await base.OnConnectedAsync();
    }

    // Client methods to receive notifications
    public async Task ReceiveNotification(NotificationDto notification)
    {
        await Clients.Caller.SendAsync("ReceiveNotification", notification);
    }
}
```

### API Endpoints

```
GET    /api/Notification                    # Get all notifications (paginated)
GET    /api/Notification/{id}               # Get single notification
PATCH  /api/Notification/{id}/read          # Mark as read
PATCH  /api/Notification/mark-all-read      # Mark all as read
DELETE /api/Notification/{id}               # Delete notification
```

---

## 📊 Database Schema

### Notifications Table

```sql
CREATE TABLE Notifications (
    Id UNIQUEIDENTIFIER PRIMARY KEY,
    UserId UNIQUEIDENTIFIER NULL,           -- NULL nếu gửi cho group
    Type INT NOT NULL,                      -- NotificationType enum
    Title NVARCHAR(200) NOT NULL,
    Message NVARCHAR(500) NOT NULL,
    Data NVARCHAR(MAX) NULL,                -- JSON data
    IsRead BIT DEFAULT 0,
    IsUrgent BIT DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL,
    ReadAt DATETIME2 NULL
);

-- Index for performance
CREATE INDEX IX_Notifications_UserId_CreatedAt
ON Notifications(UserId, CreatedAt DESC);

CREATE INDEX IX_Notifications_IsRead
ON Notifications(IsRead)
WHERE IsRead = 0;
```

### NotificationType Enum

```csharp
public enum NotificationType
{
    Info = 0,
    Success = 1,
    Warning = 2,
    Error = 3,
    Order = 4,
    Promotion = 5,
    Payment = 6,
    System = 7,
    User = 8,
    Stats = 9
}
```

---

## ✅ Testing Checklist

### Customer Flow

- [ ] Đặt hàng → Nhận notification "Đơn hàng đã tạo"
- [ ] Admin đổi status → Nhận notification realtime
- [ ] Hủy đơn → Nhận notification "Đơn hàng đã hủy"
- [ ] Badge hiển thị đúng số unread
- [ ] Click notification → Navigate đúng page
- [ ] Mark as read hoạt động
- [ ] Delete notification hoạt động

### Admin Flow

- [ ] User đặt hàng → Nhận notification realtime (urgent)
- [ ] User hủy đơn → Nhận notification realtime (urgent)
- [ ] Badge hiển thị đúng số unread
- [ ] Click notification → Navigate to order detail
- [ ] Filter tabs hoạt động (All/Unread/Read)
- [ ] Mark all as read hoạt động
- [ ] SignalR reconnection hoạt động

### SignalR

- [ ] Connection established on login
- [ ] Admin join "admins" group
- [ ] Realtime notification delivery
- [ ] Reconnect on disconnect
- [ ] Proper cleanup on logout

---

## 🎯 Next Steps

1. ✅ Frontend customer notification - DONE
2. ✅ Frontend admin notification - DONE
3. ⏳ Backend implementation:
   - [ ] `NotificationService` với group support
   - [ ] `OrderService` tích hợp notification
   - [ ] SignalR Hub với admin group
   - [ ] API endpoints
4. ⏳ Testing & refinement
5. ⏳ Documentation

---

## 📝 Notes

- **Notification Persistence:** Lưu vào database để không mất khi reload
- **Realtime:** SignalR cho instant delivery
- **Badge:** Sync với database unread count
- **Group Notifications:** Admin group nhận tất cả admin-related notifications
- **Cleanup:** Auto-delete notifications > 30 days (optional)
