# ✨ Cập Nhật Form Thêm Người Dùng - Admin

## 📌 Những Gì Đã Thay Đổi

### ❌ Đã Loại Bỏ

- ❌ **Phòng ban (Department)** - Không còn trong form
- ❌ **Chức vụ (Position)** - Không còn trong form
- ❌ **Quyền hạn (Permissions)** - Không còn trong form
- ❌ **Tên đăng nhập (Username)** - Không còn cần
- ❌ **Địa chỉ ban đầu** - Đã loại bỏ
- ❌ **Preferences** - Đã loại bỏ

### ✅ Giữ Lại & Cải Tiến

- ✅ **Thông tin cơ bản**: Họ, Tên, Email, Mật khẩu
- ✅ **Thông tin tùy chọn**: Phone, Ngày sinh, Giới tính
- ✅ **Nhân viên**: CCCD, Ngày vào làm, Lương cơ bản
- ✅ **Real-time check**: Email & CCCD tự động kiểm tra
- ✅ **Avatar upload**: Upload ảnh đại diện

---

## 📋 Form Thêm Nhân Viên (Staff)

### Required Fields (Bắt buộc)

```
✅ Họ (firstName)
✅ Tên (lastName)
✅ Email (unique, check real-time)
✅ Mật khẩu (min 3 ký tự)
✅ CCCD (9-20 số, unique, check real-time)
✅ Ngày vào làm (không trong tương lai)
✅ Lương cơ bản (0 - 100,000,000 VND)
```

### Optional Fields (Tùy chọn)

```
○ Số điện thoại (+84xxxxxxxxx)
○ Ngày sinh
○ Giới tính (Nam/Nữ/Khác)
○ Avatar
```

---

## 📋 Form Thêm Khách Hàng (Customer)

### Required Fields (Bắt buộc)

```
✅ Họ (firstName)
✅ Tên (lastName)
✅ Email (unique, check real-time)
✅ Mật khẩu (min 3 ký tự)
```

### Optional Fields (Tùy chọn)

```
○ Số điện thoại
○ Ngày sinh
○ Giới tính
○ Avatar
```

---

## 🎯 Ví Dụ Payload API

### Tạo Customer (Minimal)

```json
{
  "firstName": "Nguyễn",
  "lastName": "Văn A",
  "email": "customer@example.com",
  "password": "Customer123!",
  "role": 1
}
```

### Tạo Staff (Full)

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

---

## 🔧 Files Đã Tạo/Sửa

### 1️⃣ Service Mới

**File:** `src/admin/services/AdminUserService.js`

**Functions:**

- `checkEmail(email)` - Kiểm tra email
- `checkCCCD(nationalIdCard)` - Kiểm tra CCCD
- `createUser(userData)` - Tạo người dùng
- `getUsersList(filters)` - Lấy danh sách
- `getUserDetail(userId)` - Chi tiết user
- `updateUser(userId, userData)` - Cập nhật
- `toggleUserStatus(userId)` - Bật/tắt
- `deleteUser(userId)` - Xóa user
- ... và nhiều hơn

### 2️⃣ Constants Mới

**File:** `src/constants/userEnums.js`

**Enums:**

- `UserRole` - Role người dùng
- `AccountStatus` - Trạng thái tài khoản
- `Gender` - Giới tính
- `UserTier` - Hạng khách hàng
- `CustomerRequiredFields` - Fields bắt buộc
- `StaffRequiredFields` - Fields bắt buộc

### 3️⃣ Form Đã Cập Nhật

**File:** `src/admin/pages/AdminUserAdd.jsx`

**Thay đổi:**

- ❌ Loại bỏ: department, position, permissions
- ✅ Thêm: CCCD, hireDate, baseSalary
- ✅ Real-time check: Email & CCCD
- ✅ Validation: Theo chuẩn BE API
- ✅ Simplified: Chỉ giữ thông tin cần thiết

---

## 🚀 Cách Test

### Test Tạo Customer

1. Vào `/admin/users/add?type=customer`
2. Điền:
   - Họ: "Nguyễn"
   - Tên: "Văn A"
   - Email: "test-customer@example.com"
   - Password: "Test123"
3. Click "Tạo khách hàng"
4. ✅ Kiểm tra API response

### Test Tạo Staff

1. Vào `/admin/users/add?type=staff`
2. Điền:
   - Họ: "Lê"
   - Tên: "Văn B"
   - Email: "test-staff@example.com"
   - Password: "Test123"
   - CCCD: "123456789012"
   - Ngày vào làm: "2024-01-01"
   - Lương: "15000000"
3. Click "Tạo nhân viên"
4. ✅ Kiểm tra API response

### Test Real-time Check

1. Nhập email đã tồn tại → Hiện lỗi "Email đã tồn tại"
2. Nhập CCCD đã tồn tại → Hiện lỗi "CCCD đã tồn tại"

---

## ⚠️ Lưu Ý

### Backend API

- Base URL: `https://localhost:8080/api`
- Authentication: Bearer Token required
- Role required: Staff/Admin/SuperAdmin

### Validation

- Email: Format hợp lệ, unique
- CCCD: 9-20 số, unique (Staff only)
- Password: Min 3 ký tự
- HireDate: Không trong tương lai (Staff only)
- BaseSalary: 0 - 100M VND (Staff only)

### Security

- ✅ Token required cho tất cả API
- ✅ Chỉ Admin mới tạo được user
- ✅ Password được hash ở BE
- ✅ Email & CCCD được check duplicate

---

## 📞 Support

Nếu gặp vấn đề, check:

1. Backend server đang chạy (port 8080)
2. Token còn hợp lệ
3. Role có quyền Admin
4. CORS settings đúng

**Tài liệu đầy đủ:** `docs/ADMIN_USER_MANAGEMENT_GUIDE.md`

---

**🌸 Happy Coding!**
