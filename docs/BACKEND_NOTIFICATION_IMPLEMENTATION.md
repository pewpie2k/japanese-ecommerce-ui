# 🔧 Backend Implementation Guide - Admin Notification System

## ⚡ Quick Start cho Backend Developer

File này hướng dẫn chi tiết cách implement backend cho hệ thống notification admin.

---

## 1️⃣ Cập nhật NotificationService

### File: `Services/NotificationService.cs`

```csharp
public interface INotificationService
{
    // ✅ Existing methods
    Task CreateNotificationAsync(CreateNotificationDto dto);
    Task<PagedResult<NotificationResponseDto>> GetUserNotificationsAsync(
        Guid userId, int page, int pageSize, bool unreadOnly = false);
    Task MarkAsReadAsync(Guid notificationId, Guid userId);
    Task MarkAllAsReadAsync(Guid userId);
    Task DeleteNotificationAsync(Guid notificationId, Guid userId);

    // 🆕 NEW: Gửi notification cho admin group
    Task SendToAdminGroupAsync(NotificationDto dto);
}

public class NotificationService : INotificationService
{
    private readonly INotificationRepository _notificationRepository;
    private readonly IHubContext<NotificationHub> _hubContext;
    private readonly ILogger<NotificationService> _logger;

    // ... existing constructor & methods ...

    /// <summary>
    /// Gửi notification realtime cho tất cả admin đang online
    /// </summary>
    public async Task SendToAdminGroupAsync(NotificationDto dto)
    {
        try
        {
            _logger.LogInformation(
                "Sending notification to admin group: {Title}",
                dto.Title
            );

            // Gửi qua SignalR cho group "admins"
            await _hubContext.Clients
                .Group("admins")
                .SendAsync("ReceiveNotification", dto);

            _logger.LogInformation(
                "Notification sent to admin group successfully"
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Error sending notification to admin group: {Title}",
                dto.Title
            );
            // Don't throw - notification failure shouldn't break business logic
        }
    }
}
```

### DTOs cần thiết:

```csharp
public class NotificationDto
{
    public NotificationType Type { get; set; }
    public string Title { get; set; }
    public string Message { get; set; }
    public object Data { get; set; }  // Dynamic JSON data
    public bool IsUrgent { get; set; }
}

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

## 2️⃣ Cập nhật SignalR Hub

### File: `Hubs/NotificationHub.cs`

```csharp
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

[Authorize]
public class NotificationHub : Hub
{
    private readonly ILogger<NotificationHub> _logger;

    public NotificationHub(ILogger<NotificationHub> logger)
    {
        _logger = logger;
    }

    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst("nameid")?.Value;
        var userRole = Context.User?.FindFirst(ClaimTypes.Role)?.Value;
        var userEmail = Context.User?.FindFirst(ClaimTypes.Email)?.Value;

        _logger.LogInformation(
            "User connected to NotificationHub: {UserId} - {Email} - Role: {Role}",
            userId,
            userEmail,
            userRole
        );

        // 🔥 QUAN TRỌNG: Nếu là Admin/SuperAdmin → Join admin group
        if (userRole == "Admin" || userRole == "SuperAdmin")
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, "admins");

            _logger.LogInformation(
                "Admin user {Email} added to 'admins' group",
                userEmail
            );
        }

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userEmail = Context.User?.FindFirst(ClaimTypes.Email)?.Value;

        _logger.LogInformation(
            "User disconnected from NotificationHub: {Email}",
            userEmail
        );

        await base.OnDisconnectedAsync(exception);
    }
}
```

### Đăng ký Hub trong Program.cs:

```csharp
// Program.cs
builder.Services.AddSignalR();

// ... other services ...

app.MapHub<NotificationHub>("/hubs/notifications");
```

---

## 3️⃣ Cập nhật OrderService

### File: `Services/OrderService.cs`

```csharp
public class OrderService : IOrderService
{
    private readonly IOrderRepository _orderRepository;
    private readonly INotificationService _notificationService;
    private readonly ILogger<OrderService> _logger;

    // ... existing constructor ...

    /// <summary>
    /// 1. User đặt hàng
    /// </summary>
    public async Task<ApiResponse<OrderResponseDto>> CreateOrderAsync(
        CreateOrderDto dto,
        Guid customerId
    )
    {
        try
        {
            // 1. Validate & create order
            var order = new Order
            {
                Id = Guid.NewGuid(),
                CustomerId = customerId,
                OrderNumber = GenerateOrderNumber(),
                Status = OrderStatus.Pending,
                // ... other fields ...
                CreatedAt = DateTime.UtcNow
            };

            await _orderRepository.CreateAsync(order);

            // 2. 🔔 Gửi notification cho customer
            await _notificationService.CreateNotificationAsync(new CreateNotificationDto
            {
                UserId = customerId,
                Type = NotificationType.Order,
                Title = "Đơn hàng đã được tạo",
                Message = $"Đơn hàng #{order.OrderNumber} đã được tạo thành công. " +
                         $"Tổng tiền: {order.TotalAmount:N0} VNĐ",
                Data = new
                {
                    orderId = order.Id,
                    orderNumber = order.OrderNumber,
                    totalAmount = order.TotalAmount
                }
            });

            // 3. 🔔 Gửi notification cho admin group
            await _notificationService.SendToAdminGroupAsync(new NotificationDto
            {
                Type = NotificationType.Order,
                Title = "📦 Đơn hàng mới",
                Message = $"Khách hàng {order.CustomerName} vừa đặt đơn hàng #{order.OrderNumber}. " +
                         $"Giá trị: {order.TotalAmount:N0} VNĐ",
                Data = new
                {
                    orderId = order.Id,
                    orderNumber = order.OrderNumber,
                    customerId = customerId,
                    customerName = order.CustomerName,
                    totalAmount = order.TotalAmount
                },
                IsUrgent = true  // Đơn mới luôn urgent
            });

            _logger.LogInformation(
                "Order created successfully: {OrderId} - {OrderNumber}",
                order.Id,
                order.OrderNumber
            );

            return new ApiResponse<OrderResponseDto>
            {
                Success = true,
                Message = "Đơn hàng đã được tạo thành công",
                Data = MapToDto(order)
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating order for customer {CustomerId}", customerId);
            throw;
        }
    }

    /// <summary>
    /// 2. Admin đổi trạng thái đơn hàng
    /// </summary>
    public async Task<ApiResponse> UpdateOrderStatusAsync(
        Guid orderId,
        OrderStatus newStatus,
        string? note = null
    )
    {
        try
        {
            var order = await _orderRepository.GetByIdAsync(orderId);
            if (order == null)
            {
                return new ApiResponse
                {
                    Success = false,
                    Message = "Không tìm thấy đơn hàng"
                };
            }

            var oldStatus = order.Status;
            order.Status = newStatus;
            order.UpdatedAt = DateTime.UtcNow;

            if (!string.IsNullOrEmpty(note))
            {
                order.StatusNote = note;
            }

            await _orderRepository.UpdateAsync(order);

            // 🔔 Gửi notification cho customer
            var (title, message, isUrgent) = GetStatusChangeMessage(order, newStatus);

            await _notificationService.CreateNotificationAsync(new CreateNotificationDto
            {
                UserId = order.CustomerId,
                Type = GetNotificationType(newStatus),
                Title = title,
                Message = message,
                Data = new
                {
                    orderId = order.Id,
                    orderNumber = order.OrderNumber,
                    oldStatus = oldStatus.ToString(),
                    newStatus = newStatus.ToString()
                },
                IsUrgent = isUrgent
            });

            // 🔔 (Tùy status) Gửi notification cho admin
            if (newStatus == OrderStatus.Delivered)
            {
                await _notificationService.SendToAdminGroupAsync(new NotificationDto
                {
                    Type = NotificationType.Success,
                    Title = "✅ Giao hàng thành công",
                    Message = $"Đơn hàng #{order.OrderNumber} đã được giao thành công",
                    Data = new { orderId = order.Id, orderNumber = order.OrderNumber }
                });
            }

            _logger.LogInformation(
                "Order status updated: {OrderId} - {OldStatus} → {NewStatus}",
                orderId,
                oldStatus,
                newStatus
            );

            return new ApiResponse
            {
                Success = true,
                Message = "Cập nhật trạng thái đơn hàng thành công"
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating order status: {OrderId}", orderId);
            throw;
        }
    }

    /// <summary>
    /// 3. User hủy đơn hàng
    /// </summary>
    public async Task<ApiResponse> CancelOrderAsync(
        Guid orderId,
        Guid userId,
        string reason
    )
    {
        try
        {
            var order = await _orderRepository.GetByIdAsync(orderId);

            if (order == null)
            {
                return new ApiResponse
                {
                    Success = false,
                    Message = "Không tìm thấy đơn hàng"
                };
            }

            // Validate ownership
            if (order.CustomerId != userId)
            {
                return new ApiResponse
                {
                    Success = false,
                    Message = "Bạn không có quyền hủy đơn hàng này"
                };
            }

            // Validate status (chỉ cho phép hủy khi Pending/Confirmed)
            if (order.Status != OrderStatus.Pending &&
                order.Status != OrderStatus.Confirmed)
            {
                return new ApiResponse
                {
                    Success = false,
                    Message = "Không thể hủy đơn hàng ở trạng thái này"
                };
            }

            // Cancel order
            order.Status = OrderStatus.Cancelled;
            order.CancelledAt = DateTime.UtcNow;
            order.CancellationReason = reason;
            order.UpdatedAt = DateTime.UtcNow;

            await _orderRepository.UpdateAsync(order);

            // 🔔 Gửi notification cho customer
            await _notificationService.CreateNotificationAsync(new CreateNotificationDto
            {
                UserId = userId,
                Type = NotificationType.Warning,
                Title = "Đơn hàng đã hủy",
                Message = $"Đơn hàng #{order.OrderNumber} đã được hủy thành công. " +
                         $"Lý do: {reason}",
                Data = new
                {
                    orderId = order.Id,
                    orderNumber = order.OrderNumber,
                    reason = reason
                }
            });

            // 🔔 Gửi notification cho admin group
            await _notificationService.SendToAdminGroupAsync(new NotificationDto
            {
                Type = NotificationType.Warning,
                Title = "⚠️ Đơn hàng bị hủy",
                Message = $"Khách hàng {order.CustomerName} đã hủy đơn #{order.OrderNumber}. " +
                         $"Lý do: {reason}",
                Data = new
                {
                    orderId = order.Id,
                    orderNumber = order.OrderNumber,
                    customerId = order.CustomerId,
                    customerName = order.CustomerName,
                    reason = reason
                },
                IsUrgent = true  // Đơn hủy luôn urgent
            });

            _logger.LogInformation(
                "Order cancelled: {OrderId} - {OrderNumber} - Reason: {Reason}",
                orderId,
                order.OrderNumber,
                reason
            );

            return new ApiResponse
            {
                Success = true,
                Message = "Hủy đơn hàng thành công"
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error cancelling order: {OrderId}", orderId);
            throw;
        }
    }

    // Helper methods
    private (string title, string message, bool isUrgent) GetStatusChangeMessage(
        Order order,
        OrderStatus newStatus
    )
    {
        return newStatus switch
        {
            OrderStatus.Confirmed => (
                "✅ Đơn hàng đã xác nhận",
                $"Đơn hàng #{order.OrderNumber} đã được xác nhận và sẽ sớm được xử lý",
                false
            ),
            OrderStatus.Processing => (
                "📦 Đang xử lý",
                $"Đơn hàng #{order.OrderNumber} đang được chuẩn bị",
                false
            ),
            OrderStatus.Shipping => (
                "🚚 Đang giao hàng",
                $"Đơn hàng #{order.OrderNumber} đang trên đường giao đến bạn",
                false
            ),
            OrderStatus.Delivered => (
                "🎉 Giao hàng thành công",
                $"Đơn hàng #{order.OrderNumber} đã được giao thành công. Cảm ơn bạn đã mua hàng!",
                false
            ),
            OrderStatus.Cancelled => (
                "❌ Đơn hàng đã hủy",
                $"Đơn hàng #{order.OrderNumber} đã bị hủy",
                true
            ),
            _ => (
                "Cập nhật đơn hàng",
                $"Trạng thái đơn hàng #{order.OrderNumber} đã thay đổi",
                false
            )
        };
    }

    private NotificationType GetNotificationType(OrderStatus status)
    {
        return status switch
        {
            OrderStatus.Delivered => NotificationType.Success,
            OrderStatus.Cancelled => NotificationType.Warning,
            _ => NotificationType.Order
        };
    }
}
```

---

## 4️⃣ Testing

### Test với Swagger/Postman:

**1. Đặt hàng (Customer):**

```http
POST /api/Order
Authorization: Bearer {customer_token}
Content-Type: application/json

{
  "items": [...],
  "shippingAddress": {...},
  "paymentMethod": "COD"
}
```

**Expected:**

- ✅ Customer nhận notification "Đơn hàng đã được tạo"
- ✅ Admin nhận realtime notification "📦 Đơn hàng mới"

---

**2. Đổi trạng thái (Admin):**

```http
PATCH /api/Order/{orderId}/status
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "status": 2,  // Confirmed
  "note": "Đơn hàng đã được xác nhận"
}
```

**Expected:**

- ✅ Customer nhận realtime notification "✅ Đơn hàng đã xác nhận"

---

**3. Hủy đơn (Customer):**

```http
POST /api/Order/{orderId}/cancel
Authorization: Bearer {customer_token}
Content-Type: application/json

{
  "reason": "Đổi ý không mua nữa"
}
```

**Expected:**

- ✅ Customer nhận notification "Đơn hàng đã hủy"
- ✅ Admin nhận realtime notification "⚠️ Đơn hàng bị hủy"

---

## 5️⃣ Logging & Monitoring

### Recommended logs:

```csharp
_logger.LogInformation("Order created: {OrderId} - Notifications sent to customer and admin");
_logger.LogInformation("Order status updated: {OrderId} - {OldStatus} → {NewStatus}");
_logger.LogWarning("Order cancelled: {OrderId} - Reason: {Reason}");
_logger.LogError(ex, "Failed to send notification to admin group");
```

### Application Insights queries:

```kusto
// Track admin notifications
traces
| where message contains "Sending notification to admin group"
| project timestamp, message, customDimensions

// Track order status changes
traces
| where message contains "Order status updated"
| project timestamp, message, customDimensions
```

---

## ✅ Checklist

Backend implementation checklist:

- [ ] `NotificationService.SendToAdminGroupAsync()` implemented
- [ ] `NotificationHub` adds admins to "admins" group
- [ ] `OrderService.CreateOrderAsync()` sends to customer + admin
- [ ] `OrderService.UpdateOrderStatusAsync()` sends to customer
- [ ] `OrderService.CancelOrderAsync()` sends to customer + admin
- [ ] SignalR hub registered in Program.cs
- [ ] Proper error handling (notification failures don't break orders)
- [ ] Logging added for all notification events
- [ ] Tested with multiple admin users online
- [ ] Tested SignalR reconnection

---

## 🐛 Troubleshooting

**Problem:** Admin không nhận notification

**Solutions:**

1. Check admin role trong JWT token
2. Verify hub connection: `wss://localhost:8080/hubs/notifications`
3. Check logs: "Admin user added to 'admins' group"
4. Test với browser console: `connection.invoke("JoinGroup", "admins")`

---

**Problem:** Notification không realtime

**Solutions:**

1. Verify SignalR connection state
2. Check CORS settings cho SignalR
3. Test với static notification first
4. Check browser console for errors

---

## 📚 Resources

- [ASP.NET Core SignalR Groups](https://docs.microsoft.com/en-us/aspnet/core/signalr/groups)
- [Frontend Documentation](./ADMIN_NOTIFICATION_SYSTEM.md)
- [Customer Notification Guide](./NOTIFICATION_SYSTEM.md)
