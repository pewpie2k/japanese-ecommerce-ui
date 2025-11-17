# 🚀 SignalR Quick Start Guide

## Bắt đầu nhanh trong 5 phút

### 1️⃣ Backend Setup (ASP.NET Core)

#### Program.cs

```csharp
// 1. Add services
builder.Services.AddSignalR();

// 2. Add CORS (quan trọng!)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials(); // MUST HAVE!
    });
});

var app = builder.Build();

// 3. Use CORS
app.UseCors("AllowFrontend");

// 4. Map hubs
app.MapHub<NotificationHub>("/notificationHub");
app.MapHub<AdminHub>("/adminHub");

app.Run();
```

#### NotificationHub.cs

```csharp
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;

[Authorize]
public class NotificationHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst("sub")?.Value;
        if (!string.IsNullOrEmpty(userId))
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
            Console.WriteLine($"User {userId} connected to NotificationHub");
        }
        await base.OnConnectedAsync();
    }
}
```

#### AdminHub.cs

```csharp
[Authorize(Roles = "Admin")]
public class AdminHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, "admins");
        Console.WriteLine($"Admin connected to AdminHub");
        await base.OnConnectedAsync();
    }
}
```

#### Gửi thông báo

```csharp
public class OrderService
{
    private readonly IHubContext<NotificationHub> _notificationHub;
    private readonly IHubContext<AdminHub> _adminHub;

    public async Task UpdateOrderStatus(int orderId, string newStatus, int userId)
    {
        // Update DB...

        // Gửi đến user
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

        // Gửi đến tất cả admin
        await _adminHub.Clients
            .Group("admins")
            .SendAsync("ReceiveOrderUpdate", new
            {
                OrderId = orderId,
                NewStatus = newStatus,
                UpdatedAt = DateTime.UtcNow
            });
    }
}
```

---

### 2️⃣ Frontend Setup (React)

#### ✅ Đã hoàn thành

Frontend đã được setup sẵn! Chỉ cần kiểm tra:

1. **App.jsx** - Đã wrap với `SignalRProvider`
2. **NotificationContext** - Đã tích hợp SignalR
3. **Services & Hooks** - Đã tạo sẵn

#### Test connection

Thêm vào `App.jsx` (development only):

```jsx
import SignalRTestComponent from "./__dev__/debug-components/SignalRTestComponent";

function AppContent() {
  // ... existing code

  return (
    <>
      {/* Existing components */}

      {/* TEST PANEL - Remove in production */}
      {import.meta.env.DEV && <SignalRTestComponent />}
    </>
  );
}
```

---

### 3️⃣ Sử dụng trong Component

#### User - Nhận thông báo đơn hàng

```jsx
import { useNotifications } from "../hooks/useNotifications";

function MyOrdersPage() {
  const { notifications, isSignalRConnected } = useNotifications();

  return (
    <div>
      <h1>My Orders</h1>
      <p>Realtime: {isSignalRConnected ? "✅" : "❌"}</p>

      {/* Notifications được tự động cập nhật qua SignalR */}
      {notifications.map((notif) => (
        <div key={notif.id}>
          <h3>{notif.title}</h3>
          <p>{notif.message}</p>
        </div>
      ))}
    </div>
  );
}
```

#### Admin - Nhận đơn hàng mới

**Bước 1:** Wrap AdminRouter với AdminSignalRProvider

```jsx
// admin/AdminRouter.jsx
import { AdminSignalRProvider } from "./contexts/AdminSignalRContext";

function AdminRouter() {
  const { getAccessToken, isAuthenticated } = useAdminAuth();

  return (
    <AdminSignalRProvider
      getAccessToken={getAccessToken}
      isAuthenticated={isAuthenticated}
    >
      <Routes>{/* Admin routes */}</Routes>
    </AdminSignalRProvider>
  );
}
```

**Bước 2:** Subscribe trong component

```jsx
// admin/pages/OrdersDashboard.jsx
import { useAdminSignalR } from "../hooks/useAdminSignalR";
import { useEffect, useState } from "react";

function OrdersDashboard() {
  const { subscribe, isConnected } = useAdminSignalR();
  const [newOrders, setNewOrders] = useState([]);
  const [audio] = useState(new Audio("/notification.mp3"));

  useEffect(() => {
    if (!isConnected) return;

    // Subscribe to new orders
    const unsubscribe = subscribe("ReceiveNewOrder", (order) => {
      console.log("🆕 New order:", order);

      // Add to list
      setNewOrders((prev) => [order, ...prev]);

      // Play sound
      audio.play().catch((e) => console.log("Audio play failed:", e));

      // Show toast
      showNotification({
        title: "Đơn hàng mới!",
        message: `#${order.id} - ${order.customerName}`,
        type: "info",
      });
    });

    return unsubscribe;
  }, [isConnected, subscribe, audio]);

  return (
    <div>
      <h1>Orders Dashboard</h1>
      <p>Realtime: {isConnected ? "✅ Connected" : "❌ Disconnected"}</p>

      <div>
        <h2>New Orders ({newOrders.length})</h2>
        {newOrders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
}
```

**Bước 3:** Subscribe order updates

```jsx
useEffect(() => {
  if (!isConnected) return;

  const unsubscribe = subscribe("ReceiveOrderUpdate", (update) => {
    console.log("📦 Order updated:", update);

    // Update orders in state
    setOrders((prev) =>
      prev.map((order) =>
        order.id === update.orderId
          ? { ...order, status: update.newStatus }
          : order
      )
    );
  });

  return unsubscribe;
}, [isConnected, subscribe]);
```

---

### 4️⃣ Testing

#### Kiểm tra connection

1. Mở DevTools Console
2. Login vào app
3. Xem logs:

   ```
   🔌 Connecting to SignalR hub: https://localhost:8080/notificationHub
   ✅ SignalR connected successfully
   📡 Subscribing to SignalR notification events...
   ```

4. Check Network tab → Filter WS (WebSocket)

#### Test gửi notification từ Backend

```csharp
// In OrderController or OrderService
await _notificationHub.Clients
    .Group($"user_{userId}")
    .SendAsync("ReceiveNotification", new
    {
        Id = Guid.NewGuid(),
        Title = "Test Notification",
        Message = "This is a test from backend!",
        Type = 2,
        IsUrgent = true,
        IsRead = false,
        CreatedAt = DateTime.UtcNow
    });
```

Frontend sẽ tự động:

- ✅ Nhận notification
- ✅ Thêm vào list
- ✅ Hiển thị toast
- ✅ Update unread count

---

### 5️⃣ Troubleshooting

#### "SignalR not connected"

**Kiểm tra:**

1. Backend có chạy không?
2. CORS có đúng không?
3. User đã login chưa?
4. Access token có hợp lệ không?

**Fix:**

```jsx
const { isConnected, error } = useSignalR();

console.log("Connected:", isConnected);
console.log("Error:", error);
```

#### "CORS policy error"

**Fix backend:**

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials(); // ← MUST HAVE!
    });
});
```

#### Không nhận được notifications

**Kiểm tra event name:**

Backend:

```csharp
.SendAsync("ReceiveNotification", data) // ← Event name
```

Frontend:

```jsx
subscribe("ReceiveNotification", handler); // ← Phải khớp!
```

---

### 6️⃣ Production Checklist

- [ ] Remove `SignalRTestComponent` khỏi production build
- [ ] Set SignalR log level về `Warning`
- [ ] Configure proper CORS origins
- [ ] Enable SSL/TLS cho WebSocket
- [ ] Setup monitoring cho SignalR connections
- [ ] Test reconnection logic
- [ ] Add error boundaries cho SignalR components

---

## 📊 Events Summary

### User Events

| Event                 | Data             | Description     |
| --------------------- | ---------------- | --------------- |
| `ReceiveNotification` | `Notification`   | Thông báo mới   |
| `NotificationRead`    | `notificationId` | Đánh dấu đã đọc |
| `NotificationDeleted` | `notificationId` | Xóa thông báo   |

### Admin Events

| Event                | Data          | Description       |
| -------------------- | ------------- | ----------------- |
| `ReceiveNewOrder`    | `Order`       | Đơn hàng mới      |
| `ReceiveOrderUpdate` | `OrderUpdate` | Cập nhật đơn hàng |

---

## 🎯 Next Steps

1. ✅ Test realtime notifications
2. ✅ Implement sound for admin
3. ✅ Add badge counter
4. ✅ Implement typing indicators (optional)
5. ✅ Add online/offline status (optional)

---

**Chúc may mắn! 🚀**
