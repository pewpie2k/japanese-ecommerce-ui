# ✅ User Edit Modal - Testing Checklist

## 🧪 Manual Testing Checklist

### **Basic Information Tab** ✅

#### ✅ **Name Fields**

- [ ] Nhập họ > 100 ký tự → Hiện lỗi "Họ không được quá 100 ký tự"
- [ ] Nhập tên > 100 ký tự → Hiện lỗi "Tên không được quá 100 ký tự"
- [ ] Để trống họ → Hiện lỗi "Họ không được để trống"
- [ ] Để trống tên → Hiện lỗi "Tên không được để trống"
- [ ] Nhập họ tên hợp lệ → Không có lỗi

#### ✅ **Email Field**

- [ ] Kiểm tra email field bị disabled (màu xám)
- [ ] Không thể click vào email field để sửa
- [ ] Hiển thị helper text "Email được sử dụng làm định danh..."

#### ✅ **Phone Number**

- [ ] Nhập < 10 chữ số → Hiện lỗi
- [ ] Nhập > 11 chữ số → Hiện lỗi
- [ ] Nhập chữ cái → Hiện lỗi
- [ ] Nhập 10 chữ số hợp lệ → Không có lỗi
- [ ] Nhập 11 chữ số hợp lệ → Không có lỗi
- [ ] Để trống (optional) → Không có lỗi

#### ✅ **Date of Birth**

- [ ] Chọn ngày sinh < 16 tuổi → Hiện lỗi "Phải ít nhất 16 tuổi"
- [ ] Chọn ngày sinh > 100 tuổi → Hiện lỗi "Tuổi không hợp lệ"
- [ ] Chọn ngày sinh hợp lệ (16-100 tuổi) → Không có lỗi
- [ ] Để trống (optional) → Không có lỗi

#### ✅ **Gender**

- [ ] Dropdown hiển thị đầy đủ 5 options
- [ ] Chọn từng option → Cập nhật đúng giá trị
- [ ] Default value hiển thị đúng

#### ✅ **Avatar**

- [ ] Nhập URL > 500 ký tự → Hiện lỗi
- [ ] Nhập URL hợp lệ → Hiển thị preview image
- [ ] Preview image lỗi → Hiển thị placeholder
- [ ] Để trống (optional) → Không có lỗi

---

### **Role & Status Tab** ✅

#### ✅ **Role Selection**

- [ ] Hiển thị 4 radio buttons với icon và mô tả
- [ ] Click vào Customer → Border xanh, background highlight
- [ ] Click vào Staff → Border xanh, background highlight, tab Employee hiện
- [ ] Click vào Admin → Border xanh, background highlight, tab Employee hiện
- [ ] Click vào SuperAdmin → Border xanh, background highlight, tab Employee hiện
- [ ] Chỉ 1 role được chọn tại một thời điểm

#### ✅ **Status Selection**

- [ ] Hiển thị 5 radio buttons với icon
- [ ] Click vào từng status → Border xanh, background highlight
- [ ] Icon hiển thị đúng (⏳ ✅ ⏸️ 🚫 💤)
- [ ] Color indicator đúng màu

#### ✅ **Active Checkbox**

- [ ] Checkbox hoạt động bình thường
- [ ] Check/uncheck cập nhật state
- [ ] Helper text hiển thị rõ ràng

#### ✅ **Tier Selection (Customer Only)**

- [ ] Chọn Role = Customer → Tier section hiện
- [ ] Chọn Role = Staff/Admin → Tier section ẩn
- [ ] Hiển thị 5 tier options với gradient background
- [ ] Click vào từng tier → Border xanh, background highlight
- [ ] Hiển thị đúng range tiền (0-1M, 1M-5M, etc.)
- [ ] Helper text về auto-calculation hiển thị

---

### **Employee Tab** ✅ (Chỉ Staff/Admin/SuperAdmin)

#### ✅ **Tab Visibility**

- [ ] Role = Customer → Employee tab ẩn
- [ ] Role = Staff → Employee tab hiện
- [ ] Role = Admin → Employee tab hiện
- [ ] Role = SuperAdmin → Employee tab hiện
- [ ] Click vào tab khác rồi quay lại → Dữ liệu giữ nguyên

#### ✅ **National ID Card**

- [ ] Nhập < 9 chữ số → Hiện lỗi
- [ ] Nhập > 12 chữ số → Hiện lỗi
- [ ] Nhập chữ cái → Hiện lỗi
- [ ] Nhập 9-12 chữ số hợp lệ → Không có lỗi
- [ ] MaxLength = 20 hoạt động

#### ✅ **Hire Date**

- [ ] Chọn ngày tương lai → Hiện lỗi "Không thể là ngày tương lai"
- [ ] Chọn ngày quá khứ → Không có lỗi
- [ ] max attribute = today hoạt động

#### ✅ **Base Salary**

- [ ] Nhập < 0 → Hiện lỗi
- [ ] Nhập > 100,000,000 → Hiện lỗi
- [ ] Nhập số hợp lệ → Hiển thị format tiền VND bên dưới
- [ ] Format: 15,000,000 → 15.000.000 ₫
- [ ] Step = 100,000 hoạt động

---

### **Form Submission** ✅

#### ✅ **Validation Before Submit**

- [ ] Submit với firstName trống → Không gọi API, hiện lỗi
- [ ] Submit với lastName trống → Không gọi API, hiện lỗi
- [ ] Submit với phone không hợp lệ → Không gọi API, hiện lỗi
- [ ] Submit với tất cả fields hợp lệ → Gọi API

#### ✅ **Partial Update**

- [ ] Không thay đổi gì → Hiện "Không có thay đổi nào"
- [ ] Chỉ thay đổi firstName → Request body chỉ có firstName
- [ ] Thay đổi nhiều fields → Request body có đúng các fields đã thay đổi
- [ ] Check console log để verify request body

#### ✅ **API Call**

- [ ] Endpoint đúng: `/api/admin/users/{userId}/update`
- [ ] Method: PUT
- [ ] Headers có Authorization token
- [ ] Request body format đúng (enum = số nguyên)

#### ✅ **Loading State**

- [ ] Click "Lưu thay đổi" → Button disable
- [ ] Hiển thị spinner "Đang lưu..."
- [ ] Không thể submit lại khi đang loading
- [ ] Sau khi complete → Button enable lại

#### ✅ **Success Response**

- [ ] Response success → onSave() được gọi với updated data
- [ ] Modal đóng tự động
- [ ] Parent component refresh data

#### ✅ **Error Handling**

- [ ] Validation error từ backend → Hiển thị errors dưới từng field
- [ ] 404 Not Found → Hiển thị error message
- [ ] 401 Unauthorized → Hiển thị error message
- [ ] 403 Forbidden → Hiển thị error message
- [ ] Network error → Hiển thị error message

---

### **UI/UX Testing** ✅

#### ✅ **Tab Navigation**

- [ ] Click vào từng tab → Đổi tab đúng
- [ ] Active tab có highlight xanh
- [ ] Scroll content không ảnh hưởng header/footer
- [ ] Tab bar cố định khi scroll

#### ✅ **Responsive Design**

- [ ] Modal chiếm 90vh max
- [ ] Content scroll khi dài
- [ ] Sidebar tabs: 1/4 width
- [ ] Content area: 3/4 width
- [ ] Button footer luôn nhìn thấy

#### ✅ **Visual Feedback**

- [ ] Hover effect trên buttons
- [ ] Focus state trên inputs
- [ ] Error fields có border đỏ
- [ ] Success state sau submit
- [ ] Disabled state rõ ràng

#### ✅ **Accessibility**

- [ ] Tất cả inputs có labels
- [ ] Error messages có màu đỏ và dễ đọc
- [ ] Helper text màu xám, font nhỏ
- [ ] Required fields có dấu \*
- [ ] Tab order hợp lý

---

### **Edge Cases** ✅

#### ✅ **Data Initialization**

- [ ] User có đầy đủ data → Form load đúng
- [ ] User thiếu optional fields → Form load đúng với empty values
- [ ] User có enum dạng string → Convert sang number đúng
- [ ] User có enum dạng number → Giữ nguyên đúng

#### ✅ **Role Changes**

- [ ] Customer → Staff → Employee tab xuất hiện
- [ ] Staff → Customer → Employee tab ẩn, Tier section hiện
- [ ] Admin → SuperAdmin → Không ảnh hưởng tabs
- [ ] Thay đổi role không mất dữ liệu đã nhập

#### ✅ **Enum Conversions**

- [ ] String "Male" → Number 1
- [ ] String "Customer" → Number 1
- [ ] String "Active" → Number 2
- [ ] String "Bronze" → Number 1
- [ ] Number input → Giữ nguyên number

#### ✅ **Cancel Behavior**

- [ ] Click "Hủy" → Modal đóng
- [ ] Click X (close button) → Modal đóng
- [ ] Click bên ngoài modal → Modal đóng (nếu có logic)
- [ ] Thay đổi nhưng không submit → Không call API

---

## 🔍 API Testing với Postman/HTTP Client

### **Test Case 1: Update Basic Info**

```http
PUT /api/admin/users/{userId}/update
Content-Type: application/json
Authorization: Bearer {token}

{
  "firstName": "Văn A",
  "lastName": "Nguyễn",
  "phoneNumber": "0901234567"
}
```

**Expected**: 200 OK, user updated

### **Test Case 2: Update Role**

```http
PUT /api/admin/users/{userId}/update
Content-Type: application/json

{
  "role": 2
}
```

**Expected**: 200 OK, role changed to Staff

### **Test Case 3: Validation Error**

```http
PUT /api/admin/users/{userId}/update
Content-Type: application/json

{
  "phoneNumber": "123"
}
```

**Expected**: 400 Bad Request, validation errors

### **Test Case 4: No Changes**

```http
PUT /api/admin/users/{userId}/update
Content-Type: application/json

{}
```

**Expected**: Client should prevent this call

---

## 📊 Performance Checklist

- [ ] Component re-renders khi cần thiết
- [ ] Không re-render khi type vào input (controlled components)
- [ ] API call chỉ khi submit
- [ ] Loading state prevent multiple submissions
- [ ] Memory leaks kiểm tra (useEffect cleanup)

---

## 🐛 Known Issues to Test

- [ ] Avatar preview với URL không hợp lệ
- [ ] Số điện thoại với dấu space/dash
- [ ] Ngày sinh với timezone khác nhau
- [ ] Salary với số thập phân
- [ ] Very long names (XSS testing)

---

## ✅ Sign Off

### **Tested By**: ********\_********

### **Date**: ********\_********

### **Environment**:

- [ ] Development
- [ ] Staging
- [ ] Production

### **Browsers Tested**:

- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

### **Status**:

- [ ] ✅ All tests passed
- [ ] ⚠️ Some issues found (see notes)
- [ ] ❌ Critical issues blocking release

### **Notes**:

```
(Ghi chú các vấn đề phát hiện)
```

---

**🎯 Hoàn thành checklist này để đảm bảo User Edit Modal hoạt động hoàn hảo!**
