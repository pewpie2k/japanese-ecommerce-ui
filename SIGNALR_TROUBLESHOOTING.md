# 🔧 SignalR Troubleshooting Guide

## Vấn đề: SignalR không kết nối

### Bước 1: Kiểm tra user đã login chưa ✅

Mở **Browser Console** (F12) và chạy:

```javascript
// Check login status
console.log("Is Logged In:", localStorage.getItem("token") !== null);
console.log("Token:", localStorage.getItem("token")?.substring(0, 30) + "...");
```

**Kết quả mong đợi:**

```
Is Logged In: true
Token: eyJhbGciOiJIUzI1NiIsInR5cCI...
```

**Nếu `false`:** → **Bạn cần LOGIN trước!**

---

### Bước 2: Kiểm tra SignalR Debug Panel 🔍

Sau khi login, bạn sẽ thấy **Debug Panel màu đen ở góc phải dưới** màn hình.

Kiểm tra:

- ✅ **Authentication**: Phải là "✅ LOGGED IN"
- ✅ **Access Token**: Phải là "✅ EXISTS"
- ✅ **SignalR Connection**: Chờ xem trạng thái

**Trạng thái có thể:**

- `CONNECTING` → Đang kết nối (chờ vài giây)
- `CONNECTED` → ✅ Thành công!
- `DISCONNECTED` → ❌ Lỗi - xem logs

---

### Bước 3: Xem Console Logs 📋

Mở **Browser Console**, bạn sẽ thấy logs như:

```
🔐 User authenticated, connecting to SignalR...
🔌 Connecting to SignalR hub: https://localhost:8080/notificationHub
✅ SignalR connected successfully
📡 Subscribing to SignalR notification events...
```

**Nếu thấy lỗi:**

#### Lỗi 1: "No access token available"

```
⚠️ No access token available for SignalR
```

→ **Login lại!** Token bị mất hoặc expired.

#### Lỗi 2: "Failed to complete negotiation"

```
❌ Failed to connect to SignalR: Error: Failed to complete negotiation
```

→ **Backend chưa chạy** hoặc URL sai.

**Kiểm tra:**

1. Backend có chạy không? (https://localhost:8080)
2. SignalR hub đã được map chưa? (`/notificationHub`)

#### Lỗi 3: CORS Error

```
Access to XMLHttpRequest at 'https://localhost:8080/notificationHub/negotiate'
has been blocked by CORS policy
```

→ **Backend chưa cấu hình CORS đúng!**

**Fix Backend (Program.cs):**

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

app.UseCors("AllowFrontend");
```

---

### Bước 4: Test Button 🔄

Trong Debug Panel, click **"🔄 Test Connection"**

**Kết quả mong đợi:**

```
🔄 Testing connection...
✅ Connection attempt completed
```

**Nếu lỗi:**

```
❌ Connection failed: [error message]
```

→ Xem error message để biết lỗi cụ thể

---

### Bước 5: Kiểm tra Backend 🖥️

#### Backend có chạy không?

Mở trình duyệt, vào: `https://localhost:8080/api/health` (hoặc endpoint nào đó)

**Nếu không mở được:** → Backend chưa chạy!

#### SignalR Hub đã được setup chưa?

**Backend cần có:**

1. **NotificationHub.cs**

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

2. **Program.cs**

```csharp
builder.Services.AddSignalR();

app.MapHub<NotificationHub>("/notificationHub");
```

3. **CORS**

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials(); // IMPORTANT!
    });
});

app.UseCors("AllowFrontend");
```

---

## Quick Checklist ✅

- [ ] User đã login
- [ ] Token exists trong localStorage
- [ ] Debug Panel hiển thị "LOGGED IN"
- [ ] Backend đang chạy
- [ ] Backend có NotificationHub
- [ ] CORS đã config với AllowCredentials()
- [ ] Console không có lỗi CORS
- [ ] SignalR connection state = "CONNECTED"

---

## Common Issues & Solutions

### Issue 1: "SignalR not connected, storing handler for later"

**Nguyên nhân:** NotificationContext đang subscribe TRƯỚC khi SignalR connect.

**Giải pháp:** Đây là **bình thường**! Handlers sẽ tự động được register khi connect thành công.

---

### Issue 2: Connection liên tục reconnect

**Nguyên nhân:**

- Token expired
- Backend reject connection
- Network issues

**Giải pháp:**

1. Check token còn valid không
2. Check backend logs xem có lỗi authentication không
3. Thử login lại

---

### Issue 3: Connected nhưng không nhận notifications

**Nguyên nhân:**

- Event name không khớp
- Backend chưa gửi đúng group
- User không trong group

**Debug:**

```javascript
// Check subscriptions
console.log("SignalR handlers:", signalRService.eventHandlers);
```

**Backend phải gửi đúng group:**

```csharp
await _notificationHub.Clients
    .Group($"user_{userId}") // ← userId phải khớp!
    .SendAsync("ReceiveNotification", notification);
```

---

## Test Notification từ Backend

Để test xem có nhận được notification không, gọi API này từ backend:

```csharp
// Inject IHubContext
private readonly IHubContext<NotificationHub> _notificationHub;

// Send test notification
await _notificationHub.Clients
    .Group($"user_{YOUR_USER_ID}")
    .SendAsync("ReceiveNotification", new
    {
        Id = Guid.NewGuid(),
        Title = "Test Notification",
        Message = "This is a test!",
        Type = 2,
        IsUrgent = false,
        IsRead = false,
        CreatedAt = DateTime.UtcNow
    });
```

**Frontend sẽ:**

1. Nhận notification
2. Hiển thị toast
3. Thêm vào notification list
4. Update unread count

---

## Contact Support

Nếu vẫn không được, cung cấp:

1. Screenshot của Debug Panel
2. Console logs (full)
3. Network tab (filter: WS)
4. Backend logs

---

**Good luck! 🚀**
