# 📋 SignalR Integration - Implementation Summary

## ✅ Hoàn thành

Đã tích hợp **SignalR** cho hệ thống thông báo realtime giữa Admin và User.

---

## 📦 Files Created

### Core Services

```
src/services/
└── signalrService.js                    # SignalR service chính

src/admin/services/
└── adminSignalRService.js               # Admin SignalR service
```

### Contexts

```
src/contexts/
├── SignalRContext.jsx                   # User SignalR context
└── NotificationContext.jsx              # Updated với SignalR

src/admin/contexts/
└── AdminSignalRContext.jsx              # Admin SignalR context
```

### Hooks

```
src/hooks/
└── useSignalR.js                        # User SignalR hook

src/admin/hooks/
└── useAdminSignalR.js                   # Admin SignalR hook
```

### Debug Components

```
__dev__/debug-components/
└── SignalRTestComponent.jsx             # Test panel
```

### Documentation

```
docs/
├── SIGNALR_INTEGRATION_GUIDE.md         # Hướng dẫn chi tiết
└── SIGNALR_QUICK_START.md               # Quick start guide
```

---

## 🏗️ Architecture Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    USER SIDE (Customer)                      │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  App.jsx                                                      │
│   └─ AuthProvider                                            │
│       └─ SignalRProvider ← Auto-connect when authenticated   │
│           └─ NotificationContext ← Tích hợp SignalR          │
│               └─ CartProvider                                │
│                   └─ Components                              │
│                       └─ useNotifications()                  │
│                           • notifications                     │
│                           • unreadCount                       │
│                           • isSignalRConnected ✨             │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                            ↓ SignalR Connection
┌─────────────────────────────────────────────────────────────┐
│                BACKEND (ASP.NET Core)                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  NotificationHub (/notificationHub)                          │
│   • OnConnectedAsync → Join group "user_{userId}"           │
│   • Events:                                                   │
│     - ReceiveNotification                                    │
│     - NotificationRead                                       │
│     - NotificationDeleted                                    │
│                                                               │
│  OrderService                                                │
│   • UpdateOrderStatus()                                      │
│   • CreateOrder()                                            │
│   → Send notifications via IHubContext                       │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                            ↓ SignalR Connection
┌─────────────────────────────────────────────────────────────┐
│                    ADMIN SIDE                                │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  AdminRouter.jsx                                             │
│   └─ AdminSignalRProvider ← Auto-connect for admin          │
│       └─ Admin Routes                                        │
│           └─ OrdersDashboard                                 │
│               └─ useAdminSignalR()                           │
│                   • subscribe("ReceiveNewOrder")             │
│                   • subscribe("ReceiveOrderUpdate")          │
│                   → Show toast, play sound, update UI        │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                            ↓ SignalR Connection
┌─────────────────────────────────────────────────────────────┐
│                BACKEND (ASP.NET Core)                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  AdminHub (/adminHub)                                        │
│   • OnConnectedAsync → Join group "admins"                  │
│   • Events:                                                   │
│     - ReceiveNewOrder                                        │
│     - ReceiveOrderUpdate                                     │
│     - ReceiveNotification                                    │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Use Cases

### Use Case 1: Cập nhật trạng thái đơn hàng

**Flow:**

1. Admin cập nhật trạng thái đơn hàng trên dashboard
2. Backend gọi `OrderService.UpdateOrderStatus()`
3. Backend gửi notification qua SignalR:
   - **User:** `NotificationHub.ReceiveNotification` → Customer nhận thông báo
   - **Admin:** `AdminHub.ReceiveOrderUpdate` → Admin khác nhận update
4. Frontend tự động:
   - Thêm notification vào list
   - Hiển thị toast
   - Cập nhật unread count
   - Play sound (admin)

**Code Example - Backend:**

```csharp
public async Task UpdateOrderStatus(int orderId, string newStatus, int userId)
{
    // Update database
    var order = await _context.Orders.FindAsync(orderId);
    order.Status = newStatus;
    await _context.SaveChangesAsync();

    // Send to user
    await _notificationHub.Clients
        .Group($"user_{userId}")
        .SendAsync("ReceiveNotification", new
        {
            Id = Guid.NewGuid(),
            Title = "Đơn hàng cập nhật",
            Message = $"Đơn #{orderId} → {newStatus}",
            Type = 1,
            IsUrgent = false,
            IsRead = false,
            CreatedAt = DateTime.UtcNow,
            RelatedOrderId = orderId
        });

    // Send to all admins
    await _adminHub.Clients
        .Group("admins")
        .SendAsync("ReceiveOrderUpdate", new
        {
            OrderId = orderId,
            NewStatus = newStatus,
            UserId = userId,
            UpdatedAt = DateTime.UtcNow
        });
}
```

**Code Example - Frontend (User):**

```jsx
// Automatically handled by NotificationContext
// No code needed - just use the hook!

function MyOrders() {
  const { notifications, isSignalRConnected } = useNotifications();

  return (
    <div>
      <p>Realtime: {isSignalRConnected ? "✅" : "❌"}</p>
      {notifications.map((notif) => (
        <NotificationCard key={notif.id} notification={notif} />
      ))}
    </div>
  );
}
```

**Code Example - Frontend (Admin):**

```jsx
function OrdersDashboard() {
  const { subscribe, isConnected } = useAdminSignalR();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribe = subscribe("ReceiveOrderUpdate", (update) => {
      // Update order in list
      setOrders((prev) =>
        prev.map((order) =>
          order.id === update.orderId
            ? { ...order, status: update.newStatus }
            : order
        )
      );

      // Show notification
      toast.success(`Order #${update.orderId} updated`);
    });

    return unsubscribe;
  }, [isConnected, subscribe]);

  return <OrdersTable orders={orders} />;
}
```

---

### Use Case 2: Đơn hàng mới

**Flow:**

1. Customer đặt hàng
2. Backend tạo order và gửi notification:
   - **Admin:** `AdminHub.ReceiveNewOrder` → Tất cả admin nhận thông báo
3. Admin dashboard:
   - Thêm order vào danh sách
   - Play notification sound
   - Show toast
   - Badge counter +1

**Code Example - Backend:**

```csharp
public async Task CreateOrder(Order order)
{
    // Save order
    await _context.Orders.AddAsync(order);
    await _context.SaveChangesAsync();

    // Notify all admins
    await _adminHub.Clients
        .Group("admins")
        .SendAsync("ReceiveNewOrder", new
        {
            Id = order.Id,
            CustomerName = order.CustomerName,
            TotalAmount = order.TotalAmount,
            ItemCount = order.Items.Count,
            CreatedAt = order.CreatedAt
        });
}
```

**Code Example - Frontend:**

```jsx
function AdminDashboard() {
  const { subscribe, isConnected } = useAdminSignalR();
  const [newOrders, setNewOrders] = useState([]);
  const [audio] = useState(new Audio("/notification.mp3"));

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribe = subscribe("ReceiveNewOrder", (order) => {
      // Add to list
      setNewOrders((prev) => [order, ...prev]);

      // Play sound
      audio.play();

      // Show toast
      toast.info(`New order #${order.id} from ${order.customerName}`);
    });

    return unsubscribe;
  }, [isConnected, subscribe, audio]);

  return (
    <div>
      <h2>New Orders ({newOrders.length})</h2>
      {newOrders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  );
}
```

---

## 🔧 Configuration

### Environment Variables

```env
# .env
VITE_API_BASE_URL=https://localhost:8080/api
```

SignalR hubs:

- User: `https://localhost:8080/notificationHub`
- Admin: `https://localhost:8080/adminHub`

### Connection Settings

```javascript
// signalrService.js
this.maxReconnectAttempts = 5; // Max retry attempts
this.reconnectDelay = 3000; // Initial delay (3s)
// Exponential backoff: 3s, 6s, 12s, 24s, 48s
```

---

## 📊 Events Reference

### User Events (NotificationHub)

| Event Name            | Direction       | Payload                                                                     | Description        |
| --------------------- | --------------- | --------------------------------------------------------------------------- | ------------------ |
| `ReceiveNotification` | Server → Client | `{ Id, Title, Message, Type, IsUrgent, IsRead, CreatedAt, RelatedOrderId }` | Nhận thông báo mới |
| `NotificationRead`    | Server → Client | `notificationId` (string)                                                   | Thông báo đã đọc   |
| `NotificationDeleted` | Server → Client | `notificationId` (string)                                                   | Thông báo đã xóa   |

### Admin Events (AdminHub)

| Event Name           | Direction       | Payload                                                   | Description       |
| -------------------- | --------------- | --------------------------------------------------------- | ----------------- |
| `ReceiveNewOrder`    | Server → Client | `{ Id, CustomerName, TotalAmount, ItemCount, CreatedAt }` | Đơn hàng mới      |
| `ReceiveOrderUpdate` | Server → Client | `{ OrderId, NewStatus, UserId, UpdatedAt }`               | Cập nhật đơn hàng |

---

## ✅ Features

### Realtime

- ✅ Auto-connect khi user/admin login
- ✅ Auto-disconnect khi logout
- ✅ Auto-reconnect khi mất kết nối (exponential backoff)
- ✅ Realtime notification delivery

### Fallback

- ✅ Polling fallback khi SignalR không available
- ✅ Adaptive polling interval (60s với SignalR, 30s không có)

### User Experience

- ✅ Toast notifications tự động
- ✅ Unread count badge
- ✅ Sound notifications (admin)
- ✅ Connection status indicator

### Developer Experience

- ✅ Easy-to-use hooks: `useSignalR()`, `useAdminSignalR()`
- ✅ Automatic subscription cleanup
- ✅ TypeScript-ready
- ✅ Debug panel (development)

---

## 🐛 Debugging

### 1. Enable verbose logging

```javascript
// signalrService.js
.configureLogging(signalR.LogLevel.Debug) // Change to Debug
```

### 2. Use debug panel

```jsx
// App.jsx (development only)
import SignalRTestComponent from "./__dev__/debug-components/SignalRTestComponent";

{
  import.meta.env.DEV && <SignalRTestComponent />;
}
```

### 3. Check connection

```jsx
const { isConnected, connectionState, error } = useSignalR();

console.log("State:", connectionState);
console.log("Connected:", isConnected);
console.log("Error:", error);
```

---

## 🚀 Next Steps

### Immediate

- [ ] Test với backend
- [ ] Verify CORS configuration
- [ ] Test reconnection logic
- [ ] Test với multiple admin users

### Short-term

- [ ] Add sound notification file
- [ ] Implement badge counter component
- [ ] Add connection status indicator UI
- [ ] Error boundary cho SignalR components

### Long-term

- [ ] Implement typing indicators (chat)
- [ ] Online/offline status
- [ ] Group chat functionality
- [ ] Message read receipts

---

## 📚 Documentation

- **Full Guide:** `docs/SIGNALR_INTEGRATION_GUIDE.md`
- **Quick Start:** `docs/SIGNALR_QUICK_START.md`

---

## 🎓 Learning Resources

- [Microsoft SignalR Docs](https://learn.microsoft.com/en-us/aspnet/core/signalr/)
- [SignalR JavaScript Client](https://learn.microsoft.com/en-us/aspnet/core/signalr/javascript-client)
- [SignalR Authentication](https://learn.microsoft.com/en-us/aspnet/core/signalr/authn-and-authz)

---

**Status:** ✅ Ready for Testing
**Created:** 16/11/2025
**Version:** 1.0.0
