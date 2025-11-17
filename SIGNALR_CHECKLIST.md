# ✅ SignalR Integration Checklist

## 📋 Frontend Setup (DONE ✅)

- [x] Install `@microsoft/signalr` package
- [x] Create `signalrService.js`
- [x] Create `SignalRContext.jsx`
- [x] Create `useSignalR.js` hook
- [x] Update `NotificationContext.jsx` with SignalR
- [x] Update `App.jsx` with SignalRProvider
- [x] Create admin `adminSignalRService.js`
- [x] Create admin `AdminSignalRContext.jsx`
- [x] Create admin `useAdminSignalR.js` hook
- [x] Create debug components
- [x] Create documentation

---

## 🔧 Backend Setup (TODO)

### 1. Install Packages

- [ ] Install `Microsoft.AspNetCore.SignalR` (usually included)

### 2. Create Hubs

- [ ] Create `NotificationHub.cs`

  ```csharp
  [Authorize]
  public class NotificationHub : Hub
  {
      public override async Task OnConnectedAsync()
      {
          var userId = Context.User?.FindFirst("sub")?.Value;
          if (!string.IsNullOrEmpty(userId))
          {
              await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
          }
          await base.OnConnectedAsync();
      }
  }
  ```

- [ ] Create `AdminHub.cs`
  ```csharp
  [Authorize(Roles = "Admin")]
  public class AdminHub : Hub
  {
      public override async Task OnConnectedAsync()
      {
          await Groups.AddToGroupAsync(Context.ConnectionId, "admins");
          await base.OnConnectedAsync();
      }
  }
  ```

### 3. Configure Program.cs

- [ ] Add SignalR service

  ```csharp
  builder.Services.AddSignalR();
  ```

- [ ] Configure CORS with credentials

  ```csharp
  builder.Services.AddCors(options =>
  {
      options.AddPolicy("AllowFrontend", policy =>
      {
          policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
                .AllowAnyHeader()
                .AllowAnyMethod()
                .AllowCredentials(); // ← IMPORTANT!
      });
  });
  ```

- [ ] Use CORS

  ```csharp
  app.UseCors("AllowFrontend");
  ```

- [ ] Map hubs
  ```csharp
  app.MapHub<NotificationHub>("/notificationHub");
  app.MapHub<AdminHub>("/adminHub");
  ```

### 4. Update Services

- [ ] Inject `IHubContext<NotificationHub>` into services
- [ ] Inject `IHubContext<AdminHub>` into services
- [ ] Add notification sending logic in `OrderService`

#### Example: Send notification when order status changes

```csharp
private readonly IHubContext<NotificationHub> _notificationHub;
private readonly IHubContext<AdminHub> _adminHub;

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
```

#### Example: Send notification when new order created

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

---

## 🎨 Frontend Integration (TODO)

### User Side (Already Integrated ✅)

User side đã tích hợp sẵn trong `NotificationContext`, không cần làm thêm!

### Admin Side

- [ ] Update `AdminRouter.jsx` to wrap with `AdminSignalRProvider`

  ```jsx
  import { AdminSignalRProvider } from "./contexts/AdminSignalRContext";

  function AdminRouter() {
    const { getAccessToken, isAuthenticated } = useAdminAuth();

    return (
      <AdminSignalRProvider
        getAccessToken={getAccessToken}
        isAuthenticated={isAuthenticated}
      >
        {/* Routes */}
      </AdminSignalRProvider>
    );
  }
  ```

- [ ] Subscribe to events in admin components

  ```jsx
  import { useAdminSignalR } from "../hooks/useAdminSignalR";

  function OrdersDashboard() {
    const { subscribe, isConnected } = useAdminSignalR();

    useEffect(() => {
      if (!isConnected) return;

      const unsubscribe = subscribe("ReceiveNewOrder", (order) => {
        // Handle new order...
      });

      return unsubscribe;
    }, [isConnected, subscribe]);
  }
  ```

---

## 🧪 Testing

### Development Testing

- [ ] Add `SignalRTestComponent` to `App.jsx`

  ```jsx
  import SignalRTestComponent from "./__dev__/debug-components/SignalRTestComponent";

  {
    import.meta.env.DEV && <SignalRTestComponent />;
  }
  ```

- [ ] Add `AdminOrdersRealtimeDemo` to admin dashboard

  ```jsx
  import AdminOrdersRealtimeDemo from "../components/AdminOrdersRealtimeDemo";

  <AdminOrdersRealtimeDemo />;
  ```

### Manual Testing

- [ ] Login as user
- [ ] Check console for SignalR connection logs
- [ ] Create an order
- [ ] Update order status from admin
- [ ] Verify user receives notification
- [ ] Verify toast appears
- [ ] Verify unread count updates

### Admin Testing

- [ ] Login as admin
- [ ] Check console for admin SignalR connection
- [ ] Create order from user side
- [ ] Verify admin receives "ReceiveNewOrder"
- [ ] Update order status
- [ ] Verify admin receives "ReceiveOrderUpdate"
- [ ] Check sound notification (if audio file exists)

---

## 🔍 Debugging

### Check Connection

- [ ] Open DevTools Console
- [ ] Look for connection logs:
  ```
  🔌 Connecting to SignalR hub: https://localhost:8080/notificationHub
  ✅ SignalR connected successfully
  ```

### Check Network

- [ ] Open DevTools → Network tab
- [ ] Filter: `WS` (WebSocket)
- [ ] Verify WebSocket connection established
- [ ] Monitor messages

### Enable Verbose Logging

- [ ] Edit `signalrService.js`:
  ```javascript
  .configureLogging(signalR.LogLevel.Debug)
  ```

---

## 📦 Assets

### Optional Enhancements

- [ ] Add notification sound file: `/public/notification.mp3`
- [ ] Add notification icon: `/public/notification-icon.png`
- [ ] Request browser notification permission
- [ ] Add badge counter component

---

## 🚀 Production Preparation

### Before Deployment

- [ ] Remove `SignalRTestComponent` from production
- [ ] Remove `AdminOrdersRealtimeDemo` from production (or keep if needed)
- [ ] Set SignalR log level to `Warning` in production
- [ ] Update CORS origins for production domain
- [ ] Test with production SSL/TLS
- [ ] Setup monitoring for SignalR connections
- [ ] Add error boundaries around SignalR components

### Environment Variables

- [ ] Set `VITE_API_BASE_URL` for production
- [ ] Verify SignalR hub URLs

---

## 📚 Documentation Review

- [ ] Read `docs/SIGNALR_INTEGRATION_GUIDE.md`
- [ ] Read `docs/SIGNALR_QUICK_START.md`
- [ ] Read `docs/SIGNALR_IMPLEMENTATION_SUMMARY.md`
- [ ] Read `SIGNALR_README.md`

---

## ✅ Final Checklist

- [ ] Backend SignalR configured and running
- [ ] Frontend connected successfully
- [ ] User receives notifications realtime
- [ ] Admin receives new order notifications
- [ ] Admin receives order update notifications
- [ ] Toast notifications working
- [ ] Sound notifications working (admin)
- [ ] Browser notifications working
- [ ] Reconnection logic tested
- [ ] CORS configured correctly
- [ ] Error handling tested
- [ ] Documentation reviewed

---

## 🎯 Success Criteria

✅ When backend updates order status → User receives notification instantly  
✅ When user creates order → Admin receives notification instantly  
✅ When SignalR disconnects → Auto-reconnect works  
✅ When SignalR unavailable → Fallback to polling  
✅ No console errors  
✅ Connection status visible in UI

---

**Status:** Ready for Backend Integration  
**Date:** 16/11/2025
