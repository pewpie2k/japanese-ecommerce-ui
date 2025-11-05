# 🎯 User Profile Improvements - Summary

## 📋 Tổng Quan

Cải tiến trang User Profile (`src/pages/UserProfile.jsx`) để người dùng tự cập nhật thông tin cá nhân với:

- ✅ **Validation đầy đủ** giống admin panel
- ✅ **Partial update** - chỉ gửi fields đã thay đổi
- ✅ **Error handling** rõ ràng
- ✅ **Loading states** khi save
- ✅ **Cloudinary integration** sẵn sàng (avatar upload)
- ✅ **Email editable** với warning

**Ngày cập nhật**: November 2, 2025  
**Trạng thái**: ✅ Hoàn thành

---

## 🔄 So Sánh: Trước vs Sau

### ❌ Trước Khi Cải Tiến

```javascript
// Full update - gửi toàn bộ form
const handleEditProfile = async () => {
  const response = await userService.updateProfile(editForm);
  // Không có validation
  // Không có error handling chi tiết
  // Không có loading state
};
```

**Vấn đề:**

- Gửi toàn bộ form data (kể cả fields không thay đổi)
- Không validate trước khi gửi
- Không hiển thị lỗi cụ thể cho từng field
- Không có loading indicator
- Email không chỉnh sửa được

### ✅ Sau Khi Cải Tiến

```javascript
// Partial update - chỉ gửi fields đã thay đổi
const handleEditProfile = async () => {
  // Validate form
  if (!validateForm()) {
    addNotification("error", "Lỗi", "Vui lòng kiểm tra lại thông tin");
    return;
  }

  setSaving(true);

  // Upload avatar first if selected
  if (selectedAvatarFile) {
    const uploadResult = await cloudinaryService.uploadImage(...);
    // Handle upload result
  }

  // Build partial update
  const updateData = {};
  if (editForm.firstName !== user.firstName) updateData.firstName = editForm.firstName;
  if (editForm.email !== user.email) updateData.email = editForm.email;
  // ... only changed fields

  const response = await userService.updateProfile(updateData);
  // Handle response with detailed error messages
};
```

**Cải tiến:**

- ✅ Validate trước khi gửi (email format, phone 10-11 digits, age 16-100)
- ✅ Chỉ gửi fields đã thay đổi
- ✅ Upload avatar trước (nếu có)
- ✅ Error handling chi tiết cho từng field
- ✅ Loading states (saving, uploading)
- ✅ Email có thể chỉnh sửa

---

## 🛠️ Chi Tiết Cải Tiến

### 1. New Imports

```javascript
import { useRef } from "react"; // Thêm useRef
import {
  Upload, // Icon cho upload button
  Loader, // Icon cho loading spinner
  ImageIcon, // Icon cho preview
  AlertTriangle, // Icon cho warning
  // ... existing icons
} from "lucide-react";
import { cloudinaryService } from "../services"; // Thêm cloudinary
```

### 2. New State Variables

```javascript
// Validation & UI states
const [errors, setErrors] = useState({});
const [saving, setSaving] = useState(false);

// Avatar upload states
const [selectedAvatarFile, setSelectedAvatarFile] = useState(null);
const [localAvatarPreview, setLocalAvatarPreview] = useState(null);
const [uploadingAvatar, setUploadingAvatar] = useState(false);
const fileInputRef = useRef(null);
```

### 3. Validation Function

```javascript
const validateForm = () => {
  const newErrors = {};

  // First Name - Required, MaxLength(100)
  if (!editForm.firstName?.trim()) {
    newErrors.firstName = "Họ không được để trống";
  } else if (editForm.firstName.length > 100) {
    newErrors.firstName = "Họ không được quá 100 ký tự";
  }

  // Last Name - Required, MaxLength(100)
  if (!editForm.lastName?.trim()) {
    newErrors.lastName = "Tên không được để trống";
  } else if (editForm.lastName.length > 100) {
    newErrors.lastName = "Tên không được quá 100 ký tự";
  }

  // Email - Required, Email format, MaxLength(256)
  if (!editForm.email?.trim()) {
    newErrors.email = "Email không được để trống";
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editForm.email)) {
      newErrors.email = "Email không hợp lệ";
    } else if (editForm.email.length > 256) {
      newErrors.email = "Email không được quá 256 ký tự";
    }
  }

  // Phone Number - Optional, 10-11 digits
  if (editForm.phoneNumber) {
    const phoneRegex = /^[0-9]{10,11}$/;
    const cleanPhone = editForm.phoneNumber.replace(/[\s-]/g, "");
    if (!phoneRegex.test(cleanPhone)) {
      newErrors.phoneNumber = "Số điện thoại phải có 10-11 chữ số";
    }
  }

  // Date of Birth - Optional, Age 16-100
  if (editForm.dateOfBirth) {
    const dob = new Date(editForm.dateOfBirth);
    const age = (new Date() - dob) / (365.25 * 24 * 60 * 60 * 1000);

    if (age < 16) {
      newErrors.dateOfBirth = "Bạn phải từ 16 tuổi trở lên";
    } else if (age > 100) {
      newErrors.dateOfBirth = "Tuổi không hợp lệ";
    }
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};
```

### 4. Avatar Upload Handlers (Sẵn sàng sử dụng)

```javascript
// File selection - local preview only
const handleAvatarFileSelect = async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  const validation = cloudinaryService.validateImage(file);
  if (!validation.valid) {
    setErrors((prev) => ({ ...prev, avatar: validation.error }));
    return;
  }

  // Create local preview
  const previewUrl = URL.createObjectURL(file);
  setSelectedAvatarFile(file);
  setLocalAvatarPreview(previewUrl);
};

// Clear avatar
const handleClearAvatar = () => {
  setSelectedAvatarFile(null);
  setLocalAvatarPreview(null);
  setEditForm((prev) => ({ ...prev, avatar: "" }));
  if (localAvatarPreview?.startsWith("blob:")) {
    URL.revokeObjectURL(localAvatarPreview);
  }
};

// Trigger file input
const handleAvatarButtonClick = () => {
  fileInputRef.current?.click();
};

// Cleanup on unmount
useEffect(() => {
  return () => {
    if (localAvatarPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(localAvatarPreview);
    }
  };
}, [localAvatarPreview]);
```

### 5. Enhanced handleEditProfile

```javascript
const handleEditProfile = async () => {
  // 1. Validate
  if (!validateForm()) {
    addNotification("error", "Lỗi", "Vui lòng kiểm tra lại thông tin");
    return;
  }

  setSaving(true);

  // 2. Upload avatar first (if selected)
  let uploadedAvatarUrl = null;
  if (selectedAvatarFile) {
    setUploadingAvatar(true);
    const uploadResult = await cloudinaryService.uploadImage(
      selectedAvatarFile,
      {
        folder: "sakurahome/avatars",
        tags: ["user", "avatar"],
      }
    );

    if (uploadResult.success) {
      uploadedAvatarUrl = uploadResult.thumbnails.medium || uploadResult.url;
    } else {
      setErrors({ avatar: uploadResult.error });
      setUploadingAvatar(false);
      setSaving(false);
      addNotification("error", "Lỗi", "Upload ảnh thất bại");
      return;
    }
    setUploadingAvatar(false);
  }

  // 3. Build partial update
  const updateData = {};

  if (editForm.firstName !== user.firstName)
    updateData.firstName = editForm.firstName;
  if (editForm.lastName !== user.lastName)
    updateData.lastName = editForm.lastName;
  if (editForm.email !== user.email) updateData.email = editForm.email;
  if (editForm.phoneNumber !== user.phoneNumber)
    updateData.phoneNumber = editForm.phoneNumber || null;
  // ... other fields

  // Gender conversion
  const currentGender = getGenderValue(user.gender);
  const newGender =
    typeof editForm.gender === "number"
      ? editForm.gender
      : getGenderValue(editForm.gender);
  if (newGender !== currentGender) {
    updateData.gender = newGender;
  }

  // Avatar priority: uploaded > manual URL
  if (uploadedAvatarUrl) {
    updateData.avatar = uploadedAvatarUrl;
  } else if (editForm.avatar !== user.avatar) {
    updateData.avatar = editForm.avatar || null;
  }

  // 4. Check if any changes
  if (Object.keys(updateData).length === 0) {
    addNotification("info", "Thông báo", "Không có thay đổi nào");
    setIsEditing(false);
    setSaving(false);
    return;
  }

  // 5. Call API
  const response = await userService.updateProfile(updateData);

  if (response.success) {
    setUser(response.user);
    setEditForm(response.user);
    setIsEditing(false);
    setSelectedAvatarFile(null);
    setLocalAvatarPreview(null);
    addNotification("success", "Thành công", "Cập nhật thông tin thành công");
  } else {
    if (response.error && typeof response.error === "object") {
      setErrors(response.error);
    }
    addNotification("error", "Lỗi", response.message || "Không thể cập nhật");
  }

  setSaving(false);
  setUploadingAvatar(false);
};
```

### 6. UI Improvements

#### Error Display Banner

```jsx
{
  errors.general && (
    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
      <p className="text-red-600 text-sm flex items-center gap-2">
        <AlertTriangle className="w-4 h-4" />
        {errors.general}
      </p>
    </div>
  );
}
```

#### Save Button with Loading

```jsx
<button
  onClick={handleEditProfile}
  disabled={saving || uploadingAvatar}
  className="... disabled:opacity-50 disabled:cursor-not-allowed"
>
  {saving || uploadingAvatar ? (
    <>
      <Loader className="w-4 h-4 animate-spin" />
      <span>{uploadingAvatar ? "Đang upload..." : "Đang lưu..."}</span>
    </>
  ) : (
    <>
      <Save className="w-4 h-4" />
      <span>Lưu thay đổi</span>
    </>
  )}
</button>
```

#### Field with Validation

```jsx
<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Họ <span className="text-red-500">*</span>
  </label>
  {isEditing ? (
    <>
      <input
        type="text"
        value={editForm.firstName || ""}
        onChange={(e) => handleInputChange("firstName", e.target.value)}
        className={`w-full px-3 py-2 border ${
          errors.firstName ? "border-red-500" : "border-gray-300"
        } rounded-lg focus:ring-2 focus:ring-red-500`}
        placeholder="Nhập họ của bạn"
        maxLength={100}
      />
      {errors.firstName && (
        <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
      )}
    </>
  ) : (
    <p className="text-gray-900">{user?.firstName || "Chưa cập nhật"}</p>
  )}
</div>
```

#### Email Field (Now Editable)

```jsx
<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Email <span className="text-red-500">*</span>
  </label>
  {isEditing ? (
    <>
      <input
        type="email"
        value={editForm.email || ""}
        onChange={(e) => handleInputChange("email", e.target.value)}
        className={`... ${errors.email ? "border-red-500" : "border-gray-300"}`}
        placeholder="user@example.com"
        maxLength={256}
      />
      {errors.email && (
        <p className="text-red-500 text-sm mt-1">{errors.email}</p>
      )}
      <p className="text-xs text-gray-500 mt-1">
        ⚠️ Email được dùng để đăng nhập
      </p>
    </>
  ) : (
    // Display mode...
  )}
</div>
```

---

## 📊 Validation Rules

| Field             | Rules                                  | Error Messages                                                                            |
| ----------------- | -------------------------------------- | ----------------------------------------------------------------------------------------- |
| **First Name**    | Required, MaxLength(100)               | "Họ không được để trống"<br/>"Họ không được quá 100 ký tự"                                |
| **Last Name**     | Required, MaxLength(100)               | "Tên không được để trống"<br/>"Tên không được quá 100 ký tự"                              |
| **Email**         | Required, Email format, MaxLength(256) | "Email không được để trống"<br/>"Email không hợp lệ"<br/>"Email không được quá 256 ký tự" |
| **Phone**         | Optional, 10-11 digits                 | "Số điện thoại phải có 10-11 chữ số"                                                      |
| **Date of Birth** | Optional, Age 16-100                   | "Bạn phải từ 16 tuổi trở lên"<br/>"Tuổi không hợp lệ"                                     |
| **Gender**        | Enum (0-4)                             | -                                                                                         |
| **Avatar**        | Image file, Max 10MB                   | "File quá lớn"<br/>"Định dạng không hợp lệ"                                               |

---

## 🎯 Tính Năng Sẵn Sàng (Chưa Hiển thị UI)

### Avatar Upload với Cloudinary

Các functions đã sẵn sàng nhưng chưa được thêm vào UI:

1. `handleAvatarFileSelect` - Chọn file và preview local
2. `handleAvatarButtonClick` - Trigger file picker
3. `handleClearAvatar` - Xóa avatar đã chọn
4. `fileInputRef` - Ref cho input file
5. `selectedAvatarFile` - State lưu file đã chọn
6. `localAvatarPreview` - State lưu preview URL
7. `uploadingAvatar` - State tracking upload

**Để thêm avatar upload UI**, chỉ cần:

```jsx
{
  /* Thêm vào ProfileTab */
}
<div className="form-group">
  <label>Avatar</label>

  <input
    ref={fileInputRef}
    type="file"
    accept="image/jpeg,image/png,image/webp,image/gif"
    onChange={handleAvatarFileSelect}
    className="hidden"
  />

  <div className="flex gap-2">
    <button onClick={handleAvatarButtonClick} disabled={uploadingAvatar}>
      {uploadingAvatar ? "Đang upload..." : "Chọn ảnh"}
    </button>
  </div>

  {(localAvatarPreview || editForm.avatar) && (
    <div className="preview">
      <img src={localAvatarPreview || editForm.avatar} alt="Preview" />
      <button onClick={handleClearAvatar}>Xóa</button>
    </div>
  )}
</div>;
```

---

## ✅ Testing Checklist

- [ ] Validation hoạt động cho tất cả fields
- [ ] Error messages hiển thị đúng
- [ ] Loading state hiển thị khi save
- [ ] Chỉ gửi fields đã thay đổi
- [ ] Email có thể chỉnh sửa
- [ ] Gender enum convert đúng
- [ ] Partial update hoạt động
- [ ] Error từ backend hiển thị đúng
- [ ] Cancel button reset errors
- [ ] Success notification hiển thị

---

## 🔗 Files Liên Quan

- **Main Component**: `src/pages/UserProfile.jsx`
- **API Service**: `src/services/userService.js`
- **Cloudinary Service**: `src/services/cloudinaryService.js`
- **Admin Reference**: `src/admin/components/UserEditModal.jsx`
- **API Docs**: `docs/Admin-Update-User-API.md`

---

## 💡 Next Steps (Tùy Chọn)

1. **Thêm Avatar Upload UI** - Sử dụng các functions đã có
2. **Phone Verification** - OTP verification flow
3. **Email Change Verification** - Send verification email
4. **Profile Photo Crop** - Crop before upload
5. **Form Auto-save** - Save draft automatically

---

**Status**: ✅ Core improvements completed  
**Version**: 1.0  
**Date**: November 2, 2025
