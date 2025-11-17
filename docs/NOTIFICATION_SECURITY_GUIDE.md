# 🔐 Notification Security & Privacy Guide

## 🎯 Mục đích

Đảm bảo **MỖI USER CHỈ NHẬN ĐÚNG THÔNG BÁO CỦA MÌNH**, không bị lẫn lộn giữa các user.

---

## 🏗️ Kiến trúc bảo mật

### 📊 Database Level Security

```sql
-- Notifications table
CREATE TABLE Notifications (
    Id UNIQUEIDENTIFIER PRIMARY KEY,
    UserId UNIQUEIDENTIFIER NOT NULL,  -- ✅ BẮT BUỘC: Chỉ định user sở hữu
    Type INT NOT NULL,
    Title NVARCHAR(200) NOT NULL,
    Message NVARCHAR(500) NOT NULL,
    Data NVARCHAR(MAX) NULL,
    IsRead BIT DEFAULT 0,
    IsUrgent BIT DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL,
    ReadAt DATETIME2 NULL,

    -- Foreign key để đảm bảo data integrity
    CONSTRAINT FK_Notifications_Users
        FOREIGN KEY (UserId) REFERENCES Users(Id)
        ON DELETE CASCADE
);

-- Index cho performance + security
CREATE INDEX IX_Notifications_UserId_CreatedAt
ON Notifications(UserId, CreatedAt DESC);
```

**🔒 Security Rules:**

1. ✅ Mỗi notification **BẮT BUỘC** có `UserId`
2. ✅ Foreign key đảm bảo `UserId` tồn tại
3. ✅ CASCADE DELETE: Xóa user → Tự động xóa notifications

---

## 🔐 Backend Security Layers

### Layer 1: API Controller Authorization

```csharp
[Authorize]  // ✅ BẮT BUỘC đăng nhập
[ApiController]
[Route("api/[controller]")]
public class NotificationController : ControllerBase
{
    private readonly INotificationService _notificationService;

    // ✅ Get notifications CHỈ CỦA USER ĐANG LOGIN
    [HttpGet]
    public async Task<IActionResult> GetUserNotifications(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] bool unreadOnly = false
    )
    {
        // 🔥 LẤY USER ID TỪ JWT TOKEN - KHÔNG THỂ GIẢ MẠO
        var userId = User.FindFirst("nameid")?.Value;

        if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out var userGuid))
        {
            return Unauthorized("Invalid user token");
        }

        // ✅ Query CHỈ notifications của userId này
        var result = await _notificationService.GetUserNotificationsAsync(
            userGuid,  // ← UserId từ JWT token
            page,
            pageSize,
            unreadOnly
        );

        return Ok(result);
    }

    // ✅ Mark as read - Kiểm tra ownership
    [HttpPatch("{id}/read")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        var userId = User.FindFirst("nameid")?.Value;

        if (!Guid.TryParse(userId, out var userGuid))
        {
            return Unauthorized();
        }

        // Service sẽ kiểm tra notification có thuộc user này không
        await _notificationService.MarkAsReadAsync(id, userGuid);

        return Ok();
    }

    // ✅ Delete notification - Kiểm tra ownership
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteNotification(Guid id)
    {
        var userId = User.FindFirst("nameid")?.Value;

        if (!Guid.TryParse(userId, out var userGuid))
        {
            return Unauthorized();
        }

        await _notificationService.DeleteNotificationAsync(id, userGuid);

        return Ok();
    }
}
```

**🔒 Security Checks:**

1. ✅ `[Authorize]` - Chỉ authenticated users
2. ✅ UserId từ JWT token - **KHÔNG THỂ GIẢ MẠO**
3. ✅ Mọi operation đều check ownership

---

### Layer 2: Service Layer Authorization

```csharp
public class NotificationService : INotificationService
{
    private readonly INotificationRepository _notificationRepository;

    // ✅ Get notifications - Filter theo UserId
    public async Task<PagedResult<NotificationResponseDto>> GetUserNotificationsAsync(
        Guid userId,  // ← UserId từ JWT token
        int page,
        int pageSize,
        bool unreadOnly = false
    )
    {
        // 🔥 QUERY CHỈ NOTIFICATIONS CỦA USER NÀY
        var query = _notificationRepository
            .GetAll()
            .Where(n => n.UserId == userId);  // ← CRITICAL: Filter by UserId

        if (unreadOnly)
        {
            query = query.Where(n => !n.IsRead);
        }

        var notifications = await query
            .OrderByDescending(n => n.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResult<NotificationResponseDto>
        {
            Data = notifications.Select(MapToDto).ToList(),
            TotalCount = await query.CountAsync(),
            Page = page,
            PageSize = pageSize
        };
    }

    // ✅ Mark as read - Kiểm tra ownership
    public async Task MarkAsReadAsync(Guid notificationId, Guid userId)
    {
        var notification = await _notificationRepository
            .GetAll()
            .FirstOrDefaultAsync(n =>
                n.Id == notificationId &&
                n.UserId == userId  // ← CRITICAL: Check ownership
            );

        if (notification == null)
        {
            throw new UnauthorizedAccessException(
                "Notification not found or access denied"
            );
        }

        notification.IsRead = true;
        notification.ReadAt = DateTime.UtcNow;

        await _notificationRepository.UpdateAsync(notification);
    }

    // ✅ Delete notification - Kiểm tra ownership
    public async Task DeleteNotificationAsync(Guid notificationId, Guid userId)
    {
        var notification = await _notificationRepository
            .GetAll()
            .FirstOrDefaultAsync(n =>
                n.Id == notificationId &&
                n.UserId == userId  // ← CRITICAL: Check ownership
            );

        if (notification == null)
        {
            throw new UnauthorizedAccessException(
                "Notification not found or access denied"
            );
        }

        await _notificationRepository.DeleteAsync(notification);
    }

    // ✅ Create notification - Chỉ định UserId
    public async Task CreateNotificationAsync(CreateNotificationDto dto)
    {
        var notification = new Notification
        {
            Id = Guid.NewGuid(),
            UserId = dto.UserId,  // ← CRITICAL: Chỉ định user sở hữu
            Type = dto.Type,
            Title = dto.Title,
            Message = dto.Message,
            Data = JsonSerializer.Serialize(dto.Data),
            IsUrgent = dto.IsUrgent,
            CreatedAt = DateTime.UtcNow
        };

        await _notificationRepository.CreateAsync(notification);

        // 🔥 GỬI REALTIME CHỈ CHO USER NÀY
        await SendRealtimeNotificationToUser(dto.UserId, notification);
    }

    // ✅ Send realtime notification to specific user
    private async Task SendRealtimeNotificationToUser(
        Guid userId,
        Notification notification
    )
    {
        try
        {
            // 🔥 GỬI CHỈ CHO USER CỤ THỂ (không phải group)
            await _hubContext.Clients
                .User(userId.ToString())  // ← CRITICAL: Chỉ user này
                .SendAsync("ReceiveNotification", MapToDto(notification));
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Failed to send realtime notification to user {UserId}",
                userId
            );
        }
    }
}
```

**🔒 Security Checks:**

1. ✅ Mọi query đều filter `WHERE UserId = @userId`
2. ✅ Mark/Delete đều check ownership
3. ✅ SignalR gửi đến `.User(userId)` - **KHÔNG PHẢI Clients.All()**

---

### Layer 3: SignalR Connection Security

```csharp
[Authorize]  // ✅ BẮT BUỘC đăng nhập
public class NotificationHub : Hub
{
    private readonly ILogger<NotificationHub> _logger;

    public NotificationHub(ILogger<NotificationHub> logger)
    {
        _logger = logger;
    }

    public override async Task OnConnectedAsync()
    {
        // 🔥 LẤY USER ID TỪ JWT TOKEN
        var userId = Context.User?.FindFirst("nameid")?.Value;
        var userRole = Context.User?.FindFirst(ClaimTypes.Role)?.Value;
        var userEmail = Context.User?.FindFirst(ClaimTypes.Email)?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            _logger.LogWarning("User connected without valid user ID");
            Context.Abort();  // ✅ Disconnect nếu không có userId
            return;
        }

        _logger.LogInformation(
            "User connected: {UserId} - {Email} - {Role}",
            userId,
            userEmail,
            userRole
        );

        // ✅ Map ConnectionId → UserId (SignalR tự động làm)
        // Khi gọi Clients.User(userId), SignalR sẽ tìm đúng connection

        // ✅ Admin users join admin group
        if (userRole == "Admin" || userRole == "SuperAdmin")
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, "admins");

            _logger.LogInformation(
                "Admin user {Email} added to 'admins' group",
                userEmail
            );
        }

        // ✅ Customer users KHÔNG join bất kỳ group nào
        // Họ chỉ nhận notifications qua Clients.User(userId)

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userId = Context.User?.FindFirst("nameid")?.Value;
        var userEmail = Context.User?.FindFirst(ClaimTypes.Email)?.Value;

        _logger.LogInformation(
            "User disconnected: {UserId} - {Email}",
            userId,
            userEmail
        );

        // SignalR tự động cleanup connection mapping
        await base.OnDisconnectedAsync(exception);
    }
}
```

**🔒 Security Mechanisms:**

1. ✅ `[Authorize]` - Chỉ authenticated users mới connect
2. ✅ JWT token validation tự động
3. ✅ SignalR tự động map `ConnectionId ↔ UserId`
4. ✅ Gửi notification qua `Clients.User(userId)` - **100% CHÍNH XÁC**

---

## 🚀 Notification Delivery Methods

### 1️⃣ Personal Notifications (User-specific)

**Backend:**

```csharp
// ✅ Tạo notification trong database
await _notificationService.CreateNotificationAsync(new CreateNotificationDto
{
    UserId = customerId,  // ← CRITICAL: Chỉ định user cụ thể
    Type = NotificationType.Order,
    Title = "Đơn hàng đã được tạo",
    Message = $"Đơn hàng #{orderNumber} đã được tạo thành công"
});

// ✅ Gửi realtime qua SignalR CHỈ CHO USER NÀY
await _hubContext.Clients
    .User(customerId.ToString())  // ← CRITICAL: Chỉ user này
    .SendAsync("ReceiveNotification", notificationDto);
```

**Frontend:**

```javascript
// ✅ Frontend tự động nhận vì:
// 1. JWT token có userId
// 2. SignalR connection authenticated
// 3. Backend gửi đến Clients.User(userId)
subscribe("ReceiveNotification", (notification) => {
  console.log("Received notification:", notification);
  // ✅ Notification này chắc chắn thuộc user đang login
});
```

---

### 2️⃣ Group Notifications (Admin Group)

**Backend:**

```csharp
// ✅ Gửi cho TẤT CẢ admin đang online
await _hubContext.Clients
    .Group("admins")  // ← Chỉ gửi cho group "admins"
    .SendAsync("ReceiveNotification", adminNotificationDto);

// ❌ KHÔNG LƯU VÀO DATABASE cho group notifications
// Group notifications chỉ là realtime alerts, không persist
```

**Frontend (Admin):**

```javascript
// ✅ Chỉ admin users join group "admins"
// Trong NotificationHub.OnConnectedAsync():
if (userRole == "Admin" || userRole == "SuperAdmin") {
  await Groups.AddToGroupAsync(Context.ConnectionId, "admins");
}

// ✅ Admin nhận notifications qua group
subscribe("ReceiveNotification", (notification) => {
  console.log("Admin notification:", notification);
});
```

---

## 🔍 Security Validation Checklist

### Database Level

- [ ] Notifications table có `UserId NOT NULL`
- [ ] Foreign key constraint đến Users table
- [ ] Index trên `UserId` và `CreatedAt`
- [ ] CASCADE DELETE khi xóa user

### API Level

- [ ] `[Authorize]` trên NotificationController
- [ ] UserId lấy từ `User.FindFirst("nameid")`
- [ ] Không accept UserId từ request body/query
- [ ] Validate Guid.TryParse() trước khi dùng

### Service Level

- [ ] Mọi query đều filter `WHERE UserId = @userId`
- [ ] Mark/Delete operations check ownership
- [ ] CreateNotification chỉ định `UserId` rõ ràng
- [ ] Realtime notification gửi đến `Clients.User(userId)`

### SignalR Level

- [ ] `[Authorize]` trên NotificationHub
- [ ] OnConnectedAsync validate userId từ token
- [ ] Admin users join "admins" group
- [ ] Customer users KHÔNG join bất kỳ group nào
- [ ] Disconnect nếu userId invalid

### Frontend Level

- [ ] API endpoint `/Notification` không có userId parameter
- [ ] JWT token tự động gửi trong header
- [ ] SignalR connection dùng access token
- [ ] Không cache notifications giữa các user

---

## ⚠️ Common Mistakes to AVOID

### ❌ WRONG: Accept userId from client

```csharp
// ❌ NEVER DO THIS - Client có thể giả mạo userId
[HttpGet]
public async Task<IActionResult> GetNotifications(Guid userId)  // ← NGUY HIỂM
{
    return Ok(await _service.GetUserNotificationsAsync(userId));
}
```

### ✅ CORRECT: Get userId from JWT token

```csharp
[HttpGet]
public async Task<IActionResult> GetNotifications()
{
    var userId = User.FindFirst("nameid")?.Value;  // ← AN TOÀN

    if (!Guid.TryParse(userId, out var userGuid))
    {
        return Unauthorized();
    }

    return Ok(await _service.GetUserNotificationsAsync(userGuid));
}
```

---

### ❌ WRONG: Broadcast to all clients

```csharp
// ❌ NEVER DO THIS - Tất cả users sẽ nhận
await _hubContext.Clients
    .All  // ← NGUY HIỂM
    .SendAsync("ReceiveNotification", notification);
```

### ✅ CORRECT: Send to specific user

```csharp
// ✅ Chỉ user cụ thể nhận
await _hubContext.Clients
    .User(userId.ToString())  // ← AN TOÀN
    .SendAsync("ReceiveNotification", notification);
```

---

### ❌ WRONG: No ownership check

```csharp
// ❌ NEVER DO THIS - Bất kỳ ai cũng có thể delete notification của người khác
public async Task DeleteNotificationAsync(Guid notificationId)
{
    await _repository.DeleteAsync(notificationId);  // ← NGUY HIỂM
}
```

### ✅ CORRECT: Check ownership

```csharp
public async Task DeleteNotificationAsync(Guid notificationId, Guid userId)
{
    var notification = await _repository
        .GetAll()
        .FirstOrDefaultAsync(n =>
            n.Id == notificationId &&
            n.UserId == userId  // ← AN TOÀN: Check ownership
        );

    if (notification == null)
    {
        throw new UnauthorizedAccessException();
    }

    await _repository.DeleteAsync(notification);
}
```

---

## 🧪 Testing Security

### Test Case 1: User A không thể xem notification của User B

```csharp
[Fact]
public async Task GetNotifications_ShouldReturnOnlyOwnNotifications()
{
    // Arrange
    var userA = CreateUser("userA@test.com");
    var userB = CreateUser("userB@test.com");

    await CreateNotification(userA.Id, "Notification for A");
    await CreateNotification(userB.Id, "Notification for B");

    // Act - Login as User A
    var token = GenerateJwtToken(userA.Id);
    var response = await _client
        .WithJwtToken(token)
        .GetAsync("/api/Notification");

    var notifications = await response.Content
        .ReadAsAsync<List<NotificationDto>>();

    // Assert
    Assert.Single(notifications);
    Assert.Equal("Notification for A", notifications[0].Title);
    Assert.All(notifications, n => Assert.Equal(userA.Id, n.UserId));
}
```

### Test Case 2: User không thể delete notification của người khác

```csharp
[Fact]
public async Task DeleteNotification_ShouldFailForOtherUsersNotification()
{
    // Arrange
    var userA = CreateUser("userA@test.com");
    var userB = CreateUser("userB@test.com");

    var notificationForB = await CreateNotification(userB.Id, "Test");

    // Act - Login as User A, try to delete User B's notification
    var token = GenerateJwtToken(userA.Id);
    var response = await _client
        .WithJwtToken(token)
        .DeleteAsync($"/api/Notification/{notificationForB.Id}");

    // Assert
    Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);

    // Verify notification still exists
    var notification = await _context.Notifications
        .FindAsync(notificationForB.Id);
    Assert.NotNull(notification);
}
```

### Test Case 3: SignalR chỉ gửi đến đúng user

```csharp
[Fact]
public async Task SignalR_ShouldSendNotificationToCorrectUser()
{
    // Arrange
    var userA = CreateUser("userA@test.com");
    var userB = CreateUser("userB@test.com");

    var connectionA = await ConnectSignalR(userA.Id);
    var connectionB = await ConnectSignalR(userB.Id);

    var receivedByA = new List<NotificationDto>();
    var receivedByB = new List<NotificationDto>();

    connectionA.On<NotificationDto>("ReceiveNotification", n => receivedByA.Add(n));
    connectionB.On<NotificationDto>("ReceiveNotification", n => receivedByB.Add(n));

    // Act - Send notification to User A
    await _notificationService.CreateNotificationAsync(new CreateNotificationDto
    {
        UserId = userA.Id,
        Title = "Test for A"
    });

    await Task.Delay(100); // Wait for SignalR delivery

    // Assert
    Assert.Single(receivedByA);
    Assert.Empty(receivedByB);  // ← CRITICAL: User B should NOT receive
    Assert.Equal("Test for A", receivedByA[0].Title);
}
```

---

## 📊 Monitoring & Logging

### Critical Logs to Monitor

```csharp
// 1. Unauthorized access attempts
_logger.LogWarning(
    "Unauthorized notification access attempt: User {UserId} tried to access notification {NotificationId}",
    attemptedUserId,
    notificationId
);

// 2. SignalR connection with invalid token
_logger.LogWarning(
    "SignalR connection attempt with invalid user ID: {ConnectionId}",
    Context.ConnectionId
);

// 3. Notification delivery failures
_logger.LogError(
    ex,
    "Failed to deliver notification {NotificationId} to user {UserId}",
    notificationId,
    userId
);
```

### Application Insights Queries

```kusto
// Detect unauthorized access attempts
traces
| where message contains "Unauthorized notification access"
| project timestamp, message, customDimensions
| order by timestamp desc

// Monitor SignalR connection issues
traces
| where message contains "SignalR connection" and severityLevel > 2
| summarize count() by bin(timestamp, 1h)
| render timechart
```

---

## ✅ Security Certification

Hệ thống notification được bảo vệ bởi **4 lớp security**:

1. ✅ **Database Level** - UserId NOT NULL, Foreign Key Constraint
2. ✅ **API Level** - JWT Token Validation, No Client-Side UserId
3. ✅ **Service Level** - Ownership Check on Every Operation
4. ✅ **SignalR Level** - Authorized Connections, User-Specific Delivery

**Kết luận:** Mỗi user CHỈ có thể xem/sửa/xóa notifications của CHÍNH HỌ. Không có cách nào để user A xem được notification của user B.
