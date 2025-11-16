# 👥 Hướng Dẫn Quản Lý Người Dùng - Admin

## 📋 Tổng Quan

Tài liệu này hướng dẫn cách sử dụng chức năng **Quản lý người dùng** trong trang Admin, đã được tích hợp với Backend API theo đúng chuẩn.

---

## 🎯 Tính Năng Chính

### ✅ Đã Tích Hợp

- ✅ Tạo nhân viên (Staff) với thông tin cơ bản
- ✅ Tạo khách hàng (Customer) với thông tin tối thiểu
- ✅ Check Email real-time (tránh trùng lặp)
- ✅ Check CCCD real-time (tránh trùng lặp)
- ✅ Validation đầy đủ theo chuẩn Backend
- ✅ Xem danh sách người dùng
- ✅ Lọc và tìm kiếm người dùng
- ✅ Xem chi tiết người dùng
- ✅ Cập nhật thông tin người dùng
- ✅ Bật/tắt trạng thái người dùng
- ✅ Xóa người dùng (soft delete)

---

## 📁 Cấu Trúc Files Mới

```
src/
├── admin/
│   ├── services/
│   │   └── AdminUserService.js       # ✨ Service tích hợp API
│   ├── pages/
│   │   └── AdminUserAdd.jsx          # 🔄 Đã cập nhật
│   └── components/
│       └── ... (giữ nguyên)
├── constants/
│   └── userEnums.js                  # ✨ Enums theo chuẩn BE
```

---

## 🔧 Thông Tin Cần Thiết

### 🔹 Tạo Khách Hàng (Customer)

**Required Fields:**

- ✅ `firstName` - Họ (min 2 ký tự)
- ✅ `lastName` - Tên (min 2 ký tự)
- ✅ `email` - Email (unique, format hợp lệ)
- ✅ `password` - Mật khẩu (min 3 ký tự)
- ✅ `role` - Luôn = 1 (Customer)

**Optional Fields:**

- `phoneNumber` - Số điện thoại (+84xxxxxxxxx)
- `dateOfBirth` - Ngày sinh
- `gender` - Giới tính (0: Unknown, 1: Male, 2: Female)

### 🔹 Tạo Nhân Viên (Staff/Admin)

**Required Fields:**

- ✅ `firstName` - Họ (min 2 ký tự)
- ✅ `lastName` - Tên (min 2 ký tự)
- ✅ `email` - Email (unique, format hợp lệ)
- ✅ `password` - Mật khẩu (min 3 ký tự)
- ✅ `role` - 2: Staff, 3: Admin, 4: SuperAdmin
- ✅ `nationalIdCard` - CCCD (9-20 số, unique)
- ✅ `hireDate` - Ngày vào làm (không được trong tương lai)
- ✅ `baseSalary` - Lương cơ bản (0 - 100,000,000 VND)

**Optional Fields:**

- `phoneNumber` - Số điện thoại
- `dateOfBirth` - Ngày sinh
- `gender` - Giới tính

---

## 📡 API Endpoints

### Base URL

```
https://localhost:8080/api
```

### Authentication

Tất cả API yêu cầu Bearer Token:

```javascript
headers: {
  'Authorization': 'Bearer {accessToken}'
}
```

### Danh Sách API

#### 1. Check Email

```http
GET /api/admin/users/check-email?email={email}
```

#### 2. Check CCCD

```http
GET /api/admin/users/check-cccd?nationalIdCard={cccd}
```

#### 3. Create User

```http
POST /api/admin/users/create
```

**Example Payload - Customer:**

```json
{
  "firstName": "Nguyễn",
  "lastName": "Văn A",
  "email": "customer@example.com",
  "password": "Customer123!",
  "role": 1
}
```

**Example Payload - Staff:**

```json
{
  "firstName": "Lê",
  "lastName": "Văn B",
  "email": "staff@sakukohome.com",
  "password": "Staff123!",
  "phoneNumber": "+84901234567",
  "dateOfBirth": "1990-01-15",
  "gender": 1,
  "role": 2,
  "nationalIdCard": "123456789012",
  "hireDate": "2024-01-01",
  "baseSalary": 15000000,
  "isActive": true
}
```

#### 4. Get Users List

```http
GET /api/admin/users/list?pageNumber=1&pageSize=20&role=1&isActive=true&searchTerm=Nguyen
```

#### 5. Get User Detail

```http
GET /api/admin/users/{userId}/detail
```

#### 6. Update User

```http
PUT /api/admin/users/{userId}/update
```

#### 7. Toggle User Status

```http
PATCH /api/admin/users/{userId}/toggle
```

#### 8. Delete User

```http
DELETE /api/admin/users/{userId}/delete
```

#### 9. User Statistics

```http
GET /api/admin/users/stats
```

---

## 🎨 Enums & Constants

### User Roles

```javascript
UserRole = {
  CUSTOMER: 1,
  STAFF: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};
```

### Account Status

```javascript
AccountStatus = {
  PENDING: 1,
  ACTIVE: 2,
  SUSPENDED: 3,
  BANNED: 4,
  INACTIVE: 5,
};
```

### Gender

```javascript
Gender = {
  UNKNOWN: 0,
  MALE: 1,
  FEMALE: 2,
  OTHER: 3,
};
```

### User Tier (Customers)

```javascript
UserTier = {
  BRONZE: 1, // 0 - 1M VND
  SILVER: 2, // 1M - 5M VND
  GOLD: 3, // 5M - 10M VND
  PLATINUM: 4, // 10M - 20M VND
  DIAMOND: 5, // 20M+ VND
};
```

---

## ✅ Validation Rules

### Email

- Required: ✅
- Format: `email@domain.com`
- Unique: ✅ (check real-time)

### Password

- Required: ✅
- Min length: 3 ký tự
- Recommendation: Mạnh hơn cho security

### Phone Number

- Format: `+84xxxxxxxxx` hoặc `0xxxxxxxxx`
- Pattern: `^(\+84|0)[0-9]{9,10}$`

### CCCD (Staff Only)

- Required: ✅
- Length: 9-20 số
- Pattern: `^[0-9]+$`
- Unique: ✅ (check real-time)

### Hire Date (Staff Only)

- Required: ✅
- Max: Ngày hiện tại
- Không được trong tương lai

### Base Salary (Staff Only)

- Required: ✅
- Min: 0
- Max: 100,000,000 VND

---

## 🚀 Cách Sử Dụng

### 1. Tạo Người Dùng Mới

**Bước 1:** Vào trang Admin Users

```
/admin/users
```

**Bước 2:** Click nút "Thêm người dùng"

**Bước 3:** Chọn loại người dùng

- 👤 Khách hàng (Customer)
- 🔧 Nhân viên (Staff)

**Bước 4:** Điền thông tin

**Customer - Minimal:**

- Họ tên
- Email (sẽ check real-time)
- Mật khẩu

**Staff - Full:**

- Họ tên
- Email (sẽ check real-time)
- Mật khẩu
- Số CCCD (sẽ check real-time)
- Ngày vào làm
- Lương cơ bản

**Bước 5:** Click "Tạo người dùng"

### 2. Xem Danh Sách

- Filter theo Role
- Filter theo Status (Active/Inactive)
- Search theo tên, email
- Pagination (20 items/page)

### 3. Xem Chi Tiết

Click vào người dùng trong danh sách để xem:

- Thông tin cơ bản
- Lịch sử đơn hàng (Customer)
- Thông tin nhân viên (Staff)
- Địa chỉ
- Thống kê

### 4. Cập Nhật

- Edit thông tin cơ bản
- Cập nhật role
- Thay đổi status
- Update thông tin nhân viên

### 5. Toggle Status

Bật/tắt trạng thái người dùng:

- Active → Inactive
- Inactive → Active

### 6. Xóa Người Dùng

Soft delete (không xóa vĩnh viễn):

- Đánh dấu IsDeleted = true
- Vẫn giữ data trong DB

---

## ⚠️ Lưu Ý Quan Trọng

### 🔒 Security

1. **Token Required**: Tất cả API yêu cầu Bearer Token
2. **Admin Only**: Chỉ Staff/Admin/SuperAdmin mới truy cập được
3. **Password**: Nên dài hơn 3 ký tự để bảo mật tốt

### 📊 Validation

1. **Email Unique**: Tự động check khi nhập email
2. **CCCD Unique**: Tự động check khi nhập CCCD (Staff)
3. **Required Fields**: Khác nhau giữa Customer và Staff

### 🎯 Best Practices

1. **Customer**: Chỉ cần thông tin tối thiểu
2. **Staff**: Bắt buộc đầy đủ CCCD, HireDate, BaseSalary
3. **Phone**: Format chuẩn VN (+84 hoặc 0)
4. **Salary**: Trong khoảng 0 - 100M VND

---

## 🐛 Troubleshooting

### Lỗi: "Email đã tồn tại"

- Email đã được sử dụng
- Thử email khác

### Lỗi: "CCCD đã tồn tại"

- CCCD đã được đăng ký
- Kiểm tra lại số CCCD

### Lỗi: "Không thể kết nối API"

- Check Backend server (port 8080)
- Kiểm tra token hết hạn
- Xem lại CORS settings

### Lỗi: "Unauthorized"

- Token không hợp lệ hoặc hết hạn
- Login lại để lấy token mới

---

## 📞 Hỗ Trợ

### API Documentation

- Swagger: `https://localhost:8080/swagger`
- Postman Collection: Contact Backend team

### Files Reference

- Service: `src/admin/services/AdminUserService.js`
- Enums: `src/constants/userEnums.js`
- Form: `src/admin/pages/AdminUserAdd.jsx`

---

## 📝 Changelog

### Version 1.0.0 (Current)

- ✅ Tích hợp API Backend
- ✅ Loại bỏ department, position, permissions
- ✅ Chỉ giữ thông tin cơ bản theo chuẩn API
- ✅ Real-time check Email/CCCD
- ✅ Validation đầy đủ
- ✅ Support Customer & Staff creation

---

**🌸 sakukoHome E-commerce - Admin Panel**
