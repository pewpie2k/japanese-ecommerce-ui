# 🐛 Debug Guide - Notification Not Showing

## ✅ Đã Sửa

Tôi đã cập nhật frontend để khớp với backend API:

### Endpoint Changes

| Frontend (Cũ)                       | Backend                                 | Frontend (Mới)                         |
| ----------------------------------- | --------------------------------------- | -------------------------------------- |
| `/user-notifications`               | `/api/Notification`                     | `/Notification` ✅                     |
| `/user-notifications/unread-count`  | `/api/Notification/unread-count`        | `/Notification/unread-count` ✅        |
| `PUT /user-notifications/{id}/read` | `PATCH /api/Notification/{id}/read`     | `PATCH /Notification/{id}/read` ✅     |
| `PUT /user-notifications/read-all`  | `PATCH /api/Notification/mark-all-read` | `PATCH /Notification/mark-all-read` ✅ |
| `DELETE /user-notifications/{id}`   | `DELETE /api/Notification/{id}`         | `DELETE /Notification/{id}` ✅         |

### Response Parsing

Backend trả về:

```csharp
ApiResponse<List<NotificationResponseDto>> {
  Success: true,
  Data: [ ... notifications ... ],
  Message: "..."
}
```

Frontend đã được cập nhật để parse đúng cấu trúc này.

---

## 🔍 Debug Steps

### 1. Kiểm tra Console Log

Mở **Developer Tools (F12)** → **Console**, tìm các log sau:

```
📥 Raw API response: { ... }
📋 Parsed notifications: [ ... ]
✅ Notifications fetched: X Unread: Y
```

**Nếu thấy lỗi:**

```
❌ Error fetching notifications: ...
❌ Error response: ...
```

→ Copy toàn bộ error và kiểm tra bên dưới.

---

### 2. Kiểm tra Network Request

**Developer Tools** → **Network** tab:

1. Reload trang
2. Tìm request: `Notification?page=1&pageSize=50`
3. Click vào request đó
4. Xem:
   - **Status**: Phải là `200 OK`
   - **Response**: Xem data trả về
   - **Headers**: Kiểm tra Authorization

**Nếu Status khác 200:**

| Status | Nghĩa        | Giải pháp                              |
| ------ | ------------ | -------------------------------------- |
| 401    | Unauthorized | Token hết hạn/không hợp lệ → Login lại |
| 404    | Not Found    | Endpoint sai → Kiểm tra backend route  |
| 500    | Server Error | Backend lỗi → Check backend logs       |

---

### 3. Kiểm tra Response Structure

**Đúng cấu trúc:**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Test Notification",
      "message": "This is a test",
      "type": "Order",
      "isRead": false,
      "isUrgent": false,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "message": "Notifications retrieved successfully"
}
```

**Nếu data rỗng:**

```json
{
  "success": true,
  "data": [],
  "message": "No notifications found"
}
```

→ Kiểm tra database có thông báo cho user này không.

---

### 4. Kiểm tra Database

**SQL Query để kiểm tra:**

```sql
-- Kiểm tra notifications trong DB
SELECT * FROM Notifications
WHERE UserId = 'YOUR_USER_GUID'
ORDER BY CreatedAt DESC;

-- Kiểm tra user ID hiện tại
SELECT Id, Email FROM Users WHERE Email = 'your-email@example.com';
```

**Nếu không có data:**

- Backend chưa tạo notifications
- UserId không khớp
- Notifications bị filter sai

---

### 5. Test Manual API Call

Dùng **Postman** hoặc **curl**:

```bash
# Get notifications
curl -X GET "http://localhost:5000/api/Notification?page=1&pageSize=20" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Get unread count
curl -X GET "http://localhost:5000/api/Notification/unread-count" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Lấy token:**

- Mở Developer Tools → Application → Local Storage
- Copy value của `accessToken`

---

### 6. Kiểm tra Authentication

**Console log phải thấy:**

```
🔐 Token added to request: eyJhbGciOiJIUzI1Ni...
```

**Nếu thấy:**

```
⚠️ No authentication token found
```

→ User chưa login hoặc token bị xóa.

**Fix:**

1. Logout
2. Login lại
3. Reload trang

---

### 7. Kiểm tra Backend Logs

Trong backend, kiểm tra logs:

```
[Information] Getting user notifications for user: {userId}
[Information] Found {count} notifications
```

**Nếu thấy lỗi:**

```
[Error] Error getting user notifications: ...
```

→ Backend có vấn đề, check:

- Database connection
- User authorization
- Service implementation

---

## 🧪 Quick Test

### Test 1: Create Test Notification

Dùng endpoint admin (Postman):

```json
POST /api/Notification/send
Authorization: Bearer ADMIN_TOKEN

{
  "userId": "YOUR_USER_GUID",
  "title": "Test Notification",
  "message": "This is a test notification",
  "type": "System",
  "isUrgent": false
}
```

Sau đó reload frontend và kiểm tra.

### Test 2: Check Frontend State

Trong Console, chạy:

```javascript
// Check NotificationContext
const { notifications, unreadCount } = window.__NOTIFICATION_CONTEXT__;
console.log("Notifications:", notifications);
console.log("Unread:", unreadCount);
```

---

## 🔧 Common Issues

### Issue 1: Axios không parse response đúng

**Triệu chứng:** `response.data.data` hoặc `response.data`

**Fix:** Đã update NotificationContext để handle cả 2 cases:

```javascript
let notifData = [];
if (response.data) {
  notifData = Array.isArray(response.data)
    ? response.data
    : response.data.data || [];
}
```

### Issue 2: CORS Error

**Triệu chứng:**

```
Access to XMLHttpRequest blocked by CORS policy
```

**Fix Backend:** Thêm vào `Program.cs`:

```csharp
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// ...

app.UseCors();
```

### Issue 3: UserId không khớp

**Triệu chứng:** API trả về success nhưng data rỗng

**Check:**

1. Token có đúng user không?
2. Database có notifications cho user này không?
3. Backend có filter đúng UserId không?

**Fix:** In ra UserId trong controller:

```csharp
var userId = GetCurrentUserId();
_logger.LogInformation("Getting notifications for user: {UserId}", userId);
```

---

## ✅ Checklist

- [ ] Backend đang chạy
- [ ] Frontend đang chạy
- [ ] User đã login
- [ ] Token hợp lệ (không expired)
- [ ] Database có notifications cho user
- [ ] API endpoint đúng (`/api/Notification`)
- [ ] CORS đã config
- [ ] Console không có error
- [ ] Network request status 200
- [ ] Response có data

---

## 📞 Next Steps

Sau khi check xong:

1. **Nếu vẫn không có data:**

   - Copy toàn bộ Console log
   - Copy Network response
   - Copy backend logs
   - Tôi sẽ debug tiếp

2. **Nếu đã có data:**

   - Badge sẽ tự động cập nhật
   - Click Bell → Modal hiển thị
   - Test các actions (mark as read, delete)

3. **Test Real-time:**
   - Tạo notification mới từ backend
   - SignalR sẽ push về frontend
   - Toast notification hiển thị

---

## 🎯 Expected Flow

```
1. User Login
   ↓
2. NotificationProvider fetch notifications
   ↓
3. API GET /api/Notification?page=1&pageSize=50
   ↓
4. Backend query DB by UserId
   ↓
5. Return ApiResponse<List<NotificationResponseDto>>
   ↓
6. Frontend parse response.data
   ↓
7. Update state: notifications, unreadCount
   ↓
8. Badge hiển thị số
   ↓
9. Click Bell → Modal mở
```

**Current Status:** Đang ở bước nào?

---

## 🚀 Quick Commands

### Frontend

```bash
# Check if app is running
curl http://localhost:5173

# Check API config
# Open browser console and check:
console.log(import.meta.env.VITE_API_BASE_URL);
```

### Backend

```bash
# Check if backend is running
curl http://localhost:5000/api/health

# Check Notification endpoint (with auth)
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/Notification?page=1&pageSize=20
```

---

Hãy thực hiện các bước debug trên và cho tôi biết kết quả! 🔍
