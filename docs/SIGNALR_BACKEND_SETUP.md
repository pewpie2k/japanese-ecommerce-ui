# 🔧 SignalR Backend Setup Guide

## ❌ LỖI HIỆN TẠI

```
POST https://localhost:8080/notificationHub/negotiate 404 (Not Found)
```

**Nguyên nhân:** Backend chưa cấu hình SignalR Hub.

---

## ✅ HƯỚNG DẪN SETUP BACKEND (ASP.NET Core)

### 1. Cài đặt Package

```bash
dotnet add package Microsoft.AspNetCore.SignalR
```

### 2. Tạo NotificationHub

**Tạo file:** `Hubs/NotificationHub.cs`

```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace YourApp.Hubs
{
    [Authorize] // Yêu cầu authentication
    public class NotificationHub : Hub
    {
        // Lấy UserId từ JWT token
        private string GetUserId()
        {
            return Context.User?.FindFirst("sub")?.Value
                   ?? Context.User?.FindFirst("id")?.Value
                   ?? Context.User?.Identity?.Name;
        }

        // Kết nối
        public override async Task OnConnectedAsync()
        {
            var userId = GetUserId();
            Console.WriteLine($"✅ User {userId} connected to SignalR");

            // Add user to their own group
            await Groups.AddToGroupAsync(Context.ConnectionId, userId);
            await base.OnConnectedAsync();
        }

        // Ngắt kết nối
        public override async Task OnDisconnectedAsync(Exception exception)
        {
            var userId = GetUserId();
            Console.WriteLine($"❌ User {userId} disconnected from SignalR");
            await base.OnDisconnectedAsync(exception);
        }

        // Client gọi để đánh dấu notification đã đọc
        public async Task MarkNotificationAsRead(string notificationId)
        {
            var userId = GetUserId();
            Console.WriteLine($"📖 User {userId} marked notification {notificationId} as read");

            // TODO: Update database
            // await _notificationService.MarkAsRead(notificationId, userId);

            // Broadcast to user's other devices
            await Clients.Group(userId).SendAsync("NotificationRead", notificationId);
        }

        // Client gọi để xóa notification
        public async Task DeleteNotification(string notificationId)
        {
            var userId = GetUserId();
            Console.WriteLine($"🗑️ User {userId} deleted notification {notificationId}");

            // TODO: Update database
            // await _notificationService.Delete(notificationId, userId);

            // Broadcast to user's other devices
            await Clients.Group(userId).SendAsync("NotificationDeleted", notificationId);
        }
    }
}
```

### 3. Tạo Notification Service

**Tạo file:** `Services/NotificationService.cs`

```csharp
using Microsoft.AspNetCore.SignalR;
using YourApp.Hubs;

namespace YourApp.Services
{
    public class NotificationService
    {
        private readonly IHubContext<NotificationHub> _hubContext;

        public NotificationService(IHubContext<NotificationHub> hubContext)
        {
            _hubContext = hubContext;
        }

        // Gửi notification đến 1 user cụ thể
        public async Task SendToUserAsync(string userId, object notification)
        {
            Console.WriteLine($"📨 Sending notification to user: {userId}");

            await _hubContext.Clients
                .Group(userId)
                .SendAsync("ReceiveNotification", notification);
        }

        // Gửi notification khi order status thay đổi
        public async Task NotifyOrderStatusChanged(string userId, string orderId, string newStatus)
        {
            var notification = new
            {
                id = Guid.NewGuid().ToString(),
                type = "ORDER_STATUS_CHANGED",
                title = "Đơn hàng cập nhật",
                message = $"Đơn hàng #{orderId} đã chuyển sang trạng thái: {newStatus}",
                data = new { orderId, status = newStatus },
                createdAt = DateTime.UtcNow,
                isRead = false
            };

            await SendToUserAsync(userId, notification);
        }
    }
}
```

### 4. Cấu hình Program.cs / Startup.cs

```csharp
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using YourApp.Hubs;
using YourApp.Services;

var builder = WebApplication.CreateBuilder(args);

// ========================================
// 1. ADD SERVICES
// ========================================

// SignalR
builder.Services.AddSignalR();

// Notification Service
builder.Services.AddScoped<NotificationService>();

// JWT Authentication (nếu chưa có)
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]))
        };

        // ⚠️ QUAN TRỌNG: SignalR cần xử lý token từ query string
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];
                var path = context.HttpContext.Request.Path;

                if (!string.IsNullOrEmpty(accessToken) &&
                    path.StartsWithSegments("/notificationHub"))
                {
                    context.Token = accessToken;
                }

                return Task.CompletedTask;
            }
        };
    });

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173") // ⚠️ Frontend URL
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials(); // ⚠️ SignalR cần credentials
    });
});

var app = builder.Build();

// ========================================
// 2. CONFIGURE MIDDLEWARE
// ========================================

app.UseCors("AllowFrontend");

app.UseAuthentication();
app.UseAuthorization();

// ⚠️ MAP SIGNALR HUB
app.MapHub<NotificationHub>("/notificationHub");

app.MapControllers();

app.Run();
```

### 5. Sử dụng trong Order Controller

```csharp
using Microsoft.AspNetCore.Mvc;
using YourApp.Services;

[ApiController]
[Route("api/[controller]")]
public class OrderController : ControllerBase
{
    private readonly NotificationService _notificationService;

    public OrderController(NotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateOrderStatus(string id, [FromBody] UpdateStatusRequest request)
    {
        // TODO: Update order in database
        // var order = await _orderService.UpdateStatus(id, request.Status);

        var userId = "user-id-from-order"; // Lấy từ order

        // 📨 Gửi notification realtime
        await _notificationService.NotifyOrderStatusChanged(
            userId,
            id,
            request.Status
        );

        return Ok(new { success = true, message = "Order status updated" });
    }
}
```

---

## 🧪 KIỂM TRA

### 1. Test SignalR Hub endpoint

```bash
curl https://localhost:8080/notificationHub/negotiate
```

**Kết quả mong đợi:**

- ❌ Nếu 404 → Hub chưa được map
- ✅ Nếu 401/403 → Hub OK nhưng cần authentication
- ✅ Nếu có JSON response → Hub hoạt động

### 2. Test với Postman

1. GET `/notificationHub/negotiate?access_token=YOUR_JWT_TOKEN`
2. Kiểm tra response có `connectionId` và `availableTransports`

### 3. Check Console Logs

Khi frontend kết nối, backend sẽ log:

```
✅ User {userId} connected to SignalR
```

---

## 🔍 TROUBLESHOOTING

### Lỗi 404 "Either this is not a SignalR endpoint"

✅ **Fix:** Đảm bảo đã có `app.MapHub<NotificationHub>("/notificationHub")`

### Lỗi 401 Unauthorized

✅ **Fix:**

1. Kiểm tra JWT token có hợp lệ không
2. Kiểm tra `OnMessageReceived` event có đọc token từ query string không

### CORS Error

✅ **Fix:** Thêm `.AllowCredentials()` vào CORS policy

### Connection thành công nhưng không nhận được message

✅ **Fix:** Kiểm tra:

1. Event name phải khớp: Frontend `on("ReceiveNotification")` ↔ Backend `SendAsync("ReceiveNotification")`
2. User có trong group không: `await Groups.AddToGroupAsync(Context.ConnectionId, userId)`

---

## 📝 CHECKLIST

- [ ] Đã cài `Microsoft.AspNetCore.SignalR`
- [ ] Đã tạo `NotificationHub.cs`
- [ ] Đã tạo `NotificationService.cs`
- [ ] Đã config `Program.cs`:
  - [ ] `builder.Services.AddSignalR()`
  - [ ] `app.MapHub<NotificationHub>("/notificationHub")`
  - [ ] JWT `OnMessageReceived` event
  - [ ] CORS với `.AllowCredentials()`
- [ ] Test endpoint `/notificationHub/negotiate` không còn 404
- [ ] Frontend kết nối thành công (check console logs)

---

## 🎯 KẾT QUẢ MONG ĐỢI

Sau khi setup xong:

1. ✅ Frontend log: `✅ SignalR connected successfully`
2. ✅ Backend log: `✅ User {userId} connected to SignalR`
3. ✅ Khi update order status → User nhận notification realtime
