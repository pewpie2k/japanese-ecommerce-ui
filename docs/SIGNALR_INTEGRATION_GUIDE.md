# 🔔 SignalR Realtime Notification Integration Guide

## 📋 Tổng quan

Hệ thống tích hợp SignalR cho phép nhận thông báo **realtime** khi có thay đổi trạng thái đơn hàng, thay vì phải polling định kỳ.

### ✨ Tính năng

- ✅ **Realtime notifications** - Nhận thông báo ngay lập tức
- ✅ **Auto-reconnect** - Tự động kết nối lại khi mất kết nối
- ✅ **Fallback polling** - Dùng polling khi SignalR không khả dụng
- ✅ **Admin & User support** - Hỗ trợ cả admin và người dùng
- ✅ **Toast notifications** - Hiển thị toast tự động
- ✅ **State synchronization** - Đồng bộ state giữa tabs

---

## 🏗️ Kiến trúc

```
Frontend (React)                    Backend (ASP.NET Core)
│
├── SignalRService                  ├── NotificationHub (User)
│   └── Quản lý connection          │   └── ReceiveNotification
│                                   │   └── NotificationRead
├── SignalRContext                  │   └── NotificationDeleted
│   └── Auto-connect/disconnect     │
│                                   ├── AdminHub (Admin)
├── NotificationContext             │   └── ReceiveNewOrder
│   └── Tích hợp SignalR            │   └── ReceiveOrderUpdate
│   └── Fallback polling            │   └── ReceiveNotification
│
└── Components                      └── Services
    └── Subscribe to events             └── Send notifications
```

---

## 📦 Cài đặt

### 1. Cài đặt package

```bash
npm install @microsoft/signalr --legacy-peer-deps
```

### 2. Cấu trúc file đã tạo

```
src/
├── services/
│   └── signalrService.js           # Core SignalR service
│
├── contexts/
│   ├── SignalRContext.jsx          # User SignalR context
│   └── NotificationContext.jsx     # Updated với SignalR
│
├── hooks/
│   └── useSignalR.js              # Hook để dùng SignalR
│
└── admin/
    ├── services/
    │   └── adminSignalRService.js  # Admin SignalR service
    ├── contexts/
    │   └── AdminSignalRContext.jsx # Admin SignalR context
    └── hooks/
        └── useAdminSignalR.js      # Admin hook
```

---

## 🚀 Sử dụng - User Side

### Setup trong App.jsx

```jsx
import { SignalRProvider } from "./contexts/SignalRContext";
import { NotificationProvider } from "./contexts/NotificationContext";

function App() {
  return (
    <AuthProvider>
      <SignalRProvider>
        <NotificationProvider>
          <CartProvider>{/* Your app */}</CartProvider>
        </NotificationProvider>
      </SignalRProvider>
    </AuthProvider>
  );
}
```

**Quan trọng:** `SignalRProvider` phải wrap `NotificationProvider`!

### Sử dụng trong Component

#### 1. Nhận thông báo tự động (đã tích hợp)

`NotificationContext` đã tự động subscribe các events:

```jsx
import { useNotifications } from "../hooks/useNotifications";

function MyComponent() {
  const { notifications, unreadCount, isSignalRConnected } = useNotifications();

  return (
    <div>
      <p>Realtime: {isSignalRConnected ? "✅" : "❌"}</p>
      <p>Unread: {unreadCount}</p>
    </div>
  );
}
```

#### 2. Custom subscription (nếu cần)

```jsx
import { useSignalR } from "../hooks/useSignalR";
import { useEffect } from "react";

function CustomComponent() {
  const { subscribe, isConnected } = useSignalR();

  useEffect(() => {
    if (!isConnected) return;

    // Subscribe to custom event
    const unsubscribe = subscribe("CustomEvent", (data) => {
      console.log("Received:", data);
    });

    return unsubscribe; // Cleanup
  }, [isConnected, subscribe]);

  return <div>...</div>;
}
```

#### 3. Invoke server method

```jsx
import { useSignalR } from "../hooks/useSignalR";

function ActionComponent() {
  const { invoke, isConnected } = useSignalR();

  const handleAction = async () => {
    if (!isConnected) {
      alert("Not connected to realtime server");
      return;
    }

    try {
      const result = await invoke("JoinGroup", "room123");
      console.log("Result:", result);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  return <button onClick={handleAction}>Join Room</button>;
}
```

---

## 🎯 Sử dụng - Admin Side

### Setup trong AdminRouter.jsx

```jsx
import { AdminSignalRProvider } from "./contexts/AdminSignalRContext";

function AdminRouter() {
  const { getAccessToken, isAuthenticated } = useAdminAuth();

  return (
    <AdminSignalRProvider
      getAccessToken={getAccessToken}
      isAuthenticated={isAuthenticated}
    >
      {/* Admin routes */}
    </AdminSignalRProvider>
  );
}
```

### Nhận thông báo đơn hàng mới

```jsx
import { useAdminSignalR } from "../hooks/useAdminSignalR";
import { useEffect, useState } from "react";

function AdminDashboard() {
  const { subscribe, isConnected } = useAdminSignalR();
  const [newOrders, setNewOrders] = useState([]);

  useEffect(() => {
    if (!isConnected) return;

    // Subscribe to new order notifications
    const unsubscribe = subscribe("ReceiveNewOrder", (order) => {
      console.log("🆕 New order received:", order);

      // Show notification
      showToast({
        title: "Đơn hàng mới!",
        message: `Đơn hàng #${order.id} từ ${order.customerName}`,
        type: "info",
      });

      // Add to list
      setNewOrders((prev) => [order, ...prev]);

      // Play sound
      playNotificationSound();
    });

    return unsubscribe;
  }, [isConnected, subscribe]);

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Realtime: {isConnected ? "✅ Connected" : "❌ Disconnected"}</p>
      <div>
        {newOrders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
}
```

### Nhận thông báo cập nhật đơn hàng

```jsx
useEffect(() => {
  if (!isConnected) return;

  const unsubscribe = subscribe("ReceiveOrderUpdate", (update) => {
    console.log("📦 Order updated:", update);

    // Update order in state
    setOrders((prev) =>
      prev.map((order) =>
        order.id === update.orderId
          ? { ...order, status: update.newStatus }
          : order
      )
    );

    // Show notification
    showToast({
      title: "Đơn hàng cập nhật",
      message: `Đơn #${update.orderId} → ${update.newStatus}`,
      type: "success",
    });
  });

  return unsubscribe;
}, [isConnected, subscribe]);
```

---

## 🔧 Backend Requirements

### 1. NotificationHub (User)

```csharp
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;

[Authorize] // Require authentication
public class NotificationHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst("sub")?.Value;
        if (!string.IsNullOrEmpty(userId))
        {
            // Join user-specific group
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
        }
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception exception)
    {
        var userId = Context.User?.FindFirst("sub")?.Value;
        if (!string.IsNullOrEmpty(userId))
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user_{userId}");
        }
        await base.OnDisconnectedAsync(exception);
    }
}
```

### 2. AdminHub (Admin)

```csharp
[Authorize(Roles = "Admin")]
public class AdminHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        // Join admin group
        await Groups.AddToGroupAsync(Context.ConnectionId, "admins");
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception exception)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, "admins");
        await base.OnDisconnectedAsync(exception);
    }
}
```

### 3. Gửi thông báo từ Service

```csharp
public class OrderService
{
    private readonly IHubContext<NotificationHub> _notificationHub;
    private readonly IHubContext<AdminHub> _adminHub;

    public OrderService(
        IHubContext<NotificationHub> notificationHub,
        IHubContext<AdminHub> adminHub)
    {
        _notificationHub = notificationHub;
        _adminHub = adminHub;
    }

    public async Task UpdateOrderStatus(int orderId, string newStatus, int userId)
    {
        // Update database...

        // Send to user
        await _notificationHub.Clients
            .Group($"user_{userId}")
            .SendAsync("ReceiveNotification", new
            {
                Id = Guid.NewGuid(),
                Title = "Đơn hàng cập nhật",
                Message = $"Đơn hàng #{orderId} đã chuyển sang trạng thái: {newStatus}",
                Type = 1, // Order notification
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

    public async Task CreateOrder(Order order)
    {
        // Save order...

        // Notify admins about new order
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
}
```

### 4. Program.cs Setup

```csharp
// Add SignalR
builder.Services.AddSignalR();

// Add CORS (important for frontend)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials(); // Important for SignalR!
    });
});

var app = builder.Build();

app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();

// Map hubs
app.MapHub<NotificationHub>("/notificationHub");
app.MapHub<AdminHub>("/adminHub");

app.Run();
```

---

## 📊 Events Reference

### User Events (NotificationHub)

| Event Name            | Direction       | Data             | Description        |
| --------------------- | --------------- | ---------------- | ------------------ |
| `ReceiveNotification` | Server → Client | `Notification`   | Nhận thông báo mới |
| `NotificationRead`    | Server → Client | `notificationId` | Thông báo đã đọc   |
| `NotificationDeleted` | Server → Client | `notificationId` | Thông báo đã xóa   |

### Admin Events (AdminHub)

| Event Name            | Direction       | Data           | Description       |
| --------------------- | --------------- | -------------- | ----------------- |
| `ReceiveNewOrder`     | Server → Client | `Order`        | Đơn hàng mới      |
| `ReceiveOrderUpdate`  | Server → Client | `OrderUpdate`  | Cập nhật đơn hàng |
| `ReceiveNotification` | Server → Client | `Notification` | Thông báo chung   |

---

## 🔍 Debugging

### 1. Check connection state

```jsx
const { connectionState, isConnected, error } = useSignalR();

console.log("State:", connectionState); // "Connected", "Connecting", "Reconnecting", "Disconnected"
console.log("Connected:", isConnected);
console.log("Error:", error);
```

### 2. Enable verbose logging

Trong `signalrService.js`:

```javascript
.configureLogging(signalR.LogLevel.Debug) // Change to Debug
```

### 3. Monitor in Network tab

- Mở DevTools → Network
- Filter: `WS` (WebSocket)
- Check connection status và messages

---

## ⚙️ Configuration

### Environment variables

```env
# .env
VITE_API_BASE_URL=https://localhost:8080/api
```

SignalR sẽ tự động connect đến: `https://localhost:8080/notificationHub`

### Timeouts & Retry

Chỉnh trong `signalrService.js`:

```javascript
this.maxReconnectAttempts = 5; // Max 5 lần retry
this.reconnectDelay = 3000; // Delay 3s giữa mỗi retry

// Exponential backoff: 3s, 6s, 12s, 24s, 48s
```

---

## 🎨 Best Practices

### ✅ DO

- ✅ Wrap SignalRProvider bên ngoài NotificationProvider
- ✅ Check `isConnected` trước khi invoke
- ✅ Cleanup subscriptions trong useEffect return
- ✅ Handle connection errors gracefully
- ✅ Fallback to polling khi SignalR fail

### ❌ DON'T

- ❌ Không invoke methods khi chưa connected
- ❌ Không forget cleanup subscriptions
- ❌ Không hard-code hub URLs
- ❌ Không subscribe cùng 1 event nhiều lần

---

## 🐛 Troubleshooting

### Lỗi: "SignalR not connected"

**Nguyên nhân:** Chưa kết nối hoặc đã disconnect

**Giải pháp:**

```jsx
const { isConnected } = useSignalR();

if (!isConnected) {
  console.warn("SignalR not ready");
  return;
}
```

### Lỗi: CORS policy error

**Nguyên nhân:** Backend chưa cấu hình CORS cho SignalR

**Giải pháp:** Thêm `AllowCredentials()` trong CORS policy (xem Backend Setup)

### Không nhận được notifications

**Kiểm tra:**

1. ✅ Backend có gửi đúng event name không?
2. ✅ Frontend có subscribe đúng event không?
3. ✅ Connection đã active chưa?
4. ✅ User đã authenticate chưa?

---

## 📈 Performance

### Connection pooling

- SignalR tự động quản lý connection pooling
- Chỉ tạo 1 connection cho mỗi hub
- Tự động reconnect khi bị disconnect

### Fallback strategy

```jsx
// Trong NotificationContext
const interval = isSignalRConnected ? 60000 : 30000;

// Nếu SignalR hoạt động: polling mỗi 60s (backup)
// Nếu SignalR không hoạt động: polling mỗi 30s (primary)
```

---

## 🚀 Next Steps

1. ✅ Test realtime notifications
2. ✅ Implement admin dashboard với SignalR
3. ✅ Add sound notifications cho admin
4. ✅ Thêm badge counter cho new orders
5. ✅ Implement group chat (optional)

---

## 📚 Resources

- [SignalR JavaScript Client](https://learn.microsoft.com/en-us/aspnet/core/signalr/javascript-client)
- [SignalR Hubs](https://learn.microsoft.com/en-us/aspnet/core/signalr/hubs)
- [SignalR Authentication](https://learn.microsoft.com/en-us/aspnet/core/signalr/authn-and-authz)

---

**Tạo bởi:** Copilot
**Ngày:** 16/11/2025
**Phiên bản:** 1.0.0
