# 📋 Backend API Requirements - User Endpoint

## 🎯 Endpoint: `GET /admin/users`

### ⚠️ Vấn đề hiện tại

API hiện tại chỉ trả về **14 fields** cơ bản, thiếu các thông tin quan trọng về giao dịch và điểm tích lũy:

```json
{
  "id": "3bee8db8-b210-40b7-abfc-7ab8ea360433",
  "userName": "test.customer@sakurahome.com",
  "email": "test.customer@sakurahome.com",
  "firstName": "Test Updated",
  "lastName": "Customer Updated",
  "fullName": "Test Updated Customer Updated",
  "role": "Customer",
  "status": 2,
  "tier": 1,
  "isActive": true,
  "emailConfirmed": false,
  "phoneNumberConfirmed": false,
  "createdAt": "2025-08-25T16:22:27.8733333",
  "lastLoginAt": "2025-08-25T09:22:27.873"
}
```

### ✅ Yêu cầu bổ sung

Backend cần thêm các fields sau vào response của `/admin/users`:

```json
{
  // ... existing fields ...

  // 💰 Thông tin giao dịch (từ bảng Users)
  "totalSpent": 34455000.0, // hoặc "TotalSpent" (decimal)
  "totalOrders": 6, // hoặc "TotalOrders" (int)
  "points": 344, // hoặc "Points" (int)
  "lastOrderDate": "2025-10-08", // hoặc "LastOrderDate" (datetime?)

  // 📞 Thông tin liên hệ bổ sung
  "phoneNumber": "0123456789", // hoặc "PhoneNumber"
  "dateOfBirth": "2003-12-07", // hoặc "DateOfBirth"
  "gender": 1, // hoặc "Gender"
  "avatar": "https://...", // hoặc "Avatar"

  // 🏠 Địa chỉ (nếu có)
  "address": "123 Street...", // hoặc "Address"

  // 🔐 Bảo mật
  "provider": "Local", // hoặc "Provider" (Local/Google/Facebook)
  "emailVerified": true, // hoặc "EmailVerified"
  "phoneVerified": false // hoặc "PhoneVerified"
}
```

### 📊 Mapping từ Database

Theo schema database bạn đã cung cấp:

| Database Column | Recommended JSON Field | Type     | Notes                                |
| --------------- | ---------------------- | -------- | ------------------------------------ |
| `TotalSpent`    | `totalSpent`           | decimal  | ⭐ **REQUIRED**                      |
| `TotalOrders`   | `totalOrders`          | int      | ⭐ **REQUIRED**                      |
| `Points`        | `points`               | int      | ⭐ **REQUIRED**                      |
| `LastOrderDate` | `lastOrderDate`        | datetime | Optional                             |
| `PhoneNumber`   | `phoneNumber`          | string   | Recommended                          |
| `DateOfBirth`   | `dateOfBirth`          | date     | Recommended                          |
| `Gender`        | `gender`               | int      | Optional (1=Male, 2=Female, 3=Other) |
| `Avatar`        | `avatar`               | string   | Optional                             |
| `Provider`      | `provider`             | string   | Optional                             |

### 🔧 Implementation Suggestion

**Backend Controller/Service cần update:**

```csharp
// UserController.cs hoặc UserService.cs

public async Task<ApiResponse<UserListResponse>> GetUsers(UserFilterRequest filter)
{
    var query = _context.Users
        .Select(u => new UserDto
        {
            // Existing fields
            Id = u.Id,
            UserName = u.UserName,
            Email = u.Email,
            FirstName = u.FirstName,
            LastName = u.LastName,
            FullName = u.FirstName + " " + u.LastName,
            Role = u.Role,
            Status = u.Status,
            Tier = u.Tier,
            IsActive = u.IsActive,
            EmailConfirmed = u.EmailConfirmed,
            PhoneNumberConfirmed = u.PhoneNumberConfirmed,
            CreatedAt = u.CreatedAt,
            LastLoginAt = u.LastLoginAt,

            // ⭐ NEW FIELDS - Add these
            TotalSpent = u.TotalSpent,
            TotalOrders = u.TotalOrders,
            Points = u.Points,
            LastOrderDate = u.LastOrderDate,
            PhoneNumber = u.PhoneNumber,
            DateOfBirth = u.DateOfBirth,
            Gender = u.Gender,
            Avatar = u.Avatar,
            Provider = u.Provider
        });

    // Apply filters, pagination...
    var users = await query.ToListAsync();

    return new ApiResponse<UserListResponse>
    {
        Success = true,
        Data = new UserListResponse
        {
            Users = users,
            TotalCount = totalCount,
            Page = filter.Page,
            PageSize = filter.PageSize
        }
    };
}
```

### 🎨 Frontend Usage

Sau khi backend update, frontend sẽ hiển thị:

```javascript
// AdminUsers.jsx
<td className="font-medium text-green-600">
  {user.totalSpent?.toLocaleString("vi-VN")} ₫
</td>

// UserDetailModal.jsx
<div>Tổng chi tiêu: {user.totalSpent?.toLocaleString("vi-VN")} ₫</div>
<div>Tổng đơn hàng: {user.totalOrders} đơn</div>
<div>Điểm tích lũy: {user.points} điểm</div>
```

### 📝 API Response Example (Expected)

```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "0eed547a-c1d6-4407-8411-da7a0a239258",
        "userName": "datnt712@gmail.com",
        "email": "datnt712@gmail.com",
        "firstName": "Nguyễn",
        "lastName": "Thành Đạt",
        "fullName": "Nguyễn Thành Đạt",
        "phoneNumber": "0123456789",
        "dateOfBirth": "2003-12-07",
        "gender": 1,
        "avatar": null,
        "role": "Customer",
        "status": 2,
        "tier": 5,
        "isActive": true,
        "emailConfirmed": false,
        "phoneNumberConfirmed": false,
        "createdAt": "2025-08-04T15:05:10.811",
        "lastLoginAt": "2025-10-08T14:15:49.791",
        "totalSpent": 34455000.0,
        "totalOrders": 6,
        "points": 344,
        "lastOrderDate": "2025-10-08",
        "provider": "Local"
      }
    ],
    "totalCount": 9,
    "page": 1,
    "pageSize": 20
  }
}
```

---

## 🚀 Priority

### High Priority (Cần ngay)

- ✅ `totalSpent` - Hiển thị tổng chi tiêu trong bảng
- ✅ `totalOrders` - Thống kê số đơn hàng
- ✅ `points` - Điểm tích lũy thành viên

### Medium Priority (Nên có)

- `phoneNumber` - Thông tin liên hệ
- `dateOfBirth` - Thông tin cá nhân
- `lastOrderDate` - Hoạt động mua hàng

### Low Priority (Có thì tốt)

- `gender` - Thống kê demographics
- `avatar` - Hiển thị ảnh đại diện
- `provider` - Nguồn đăng ký (Local/Social)

---

## 📞 Contact

Nếu có thắc mắc về cấu trúc dữ liệu hoặc cần thay đổi field names, vui lòng liên hệ Frontend team.

**Frontend Developer:** @ntdat7  
**Date:** 2025-10-14  
**Version:** 1.0
