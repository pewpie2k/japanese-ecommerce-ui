# 📸 Cloudinary Avatar Upload - User Edit Modal

## 🎯 Tổng quan

Đã tích hợp Cloudinary vào User Edit Modal để Admin có thể upload avatar trực tiếp từ máy tính, thay vì chỉ nhập URL.

## ✨ Tính năng mới

### **Dual Input Mode**

Admin có 2 cách để set avatar cho user:

#### 1️⃣ **Upload ảnh từ máy tính** (Khuyến nghị)

- Click nút "Chọn ảnh"
- Chọn file từ máy tính
- Tự động upload lên Cloudinary
- URL được điền vào field tự động

#### 2️⃣ **Nhập URL thủ công** (Như trước)

- Nhập trực tiếp URL vào ô input
- Hỗ trợ URL từ bất kỳ nguồn nào

## 🎨 UI/UX

### **Before - Chỉ có URL input**

```
┌─────────────────────────────────────────┐
│ 🖼️ URL Avatar                           │
│ ┌─────────────────────────────────┐     │
│ │ https://example.com/avatar.jpg  │     │
│ └─────────────────────────────────┘     │
└─────────────────────────────────────────┘
```

### **After - Upload Button + URL Input**

```
┌─────────────────────────────────────────┐
│ 👤 Avatar (Chọn ảnh hoặc nhập URL)      │
├─────────────────────────────────────────┤
│ ┌──────────┐ ┌───────────────────┐      │
│ │ 📤 Chọn  │ │ hoặc nhập URL...  │      │
│ │   ảnh    │ │                   │      │
│ └──────────┘ └───────────────────┘      │
│                                         │
│ 📁 File hợp lệ: JPG, PNG, WebP, GIF     │
│                                         │
│ ┌─────────────────────────────────┐     │
│ │  ┌────┐                         │     │
│ │  │ 👤 │  Avatar Preview         │     │
│ │  └────┘  https://res.cloud...   │     │
│ │          ❌ Xóa ảnh              │     │
│ └─────────────────────────────────┘     │
└─────────────────────────────────────────┘
```

## 🔧 Technical Implementation

### **1. Component State**

```javascript
const [uploadingAvatar, setUploadingAvatar] = useState(false);
const fileInputRef = useRef(null);
```

### **2. Upload Handler**

```javascript
const handleAvatarUpload = async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  // Validate
  const validation = cloudinaryService.validateImage(file);
  if (!validation.valid) {
    setErrors({ avatar: validation.error });
    return;
  }

  // Upload
  setUploadingAvatar(true);
  const result = await cloudinaryService.uploadImage(file, {
    folder: "sakurahome/avatars",
    tags: ["user", "avatar"],
  });

  if (result.success) {
    // Use medium thumbnail (400x400)
    handleInputChange("avatar", result.thumbnails.medium);
  }

  setUploadingAvatar(false);
};
```

### **3. Cloudinary Configuration**

```javascript
// Upload options
{
  folder: "sakurahome/avatars",  // Organize by folder
  tags: ["user", "avatar"],       // Add tags for management
}

// Auto transformations
{
  thumbnail: "w_150,h_150,c_fill",  // 150x150 thumbnail
  medium: "w_400,h_400,c_fill",     // 400x400 (used for avatar)
  large: "w_800,h_800,c_fill",      // 800x800 large
}
```

## 📋 File Validation

### **Allowed Formats**

- ✅ JPEG (.jpg, .jpeg)
- ✅ PNG (.png)
- ✅ WebP (.webp)
- ✅ GIF (.gif)

### **Size Limit**

- 📦 Maximum: **10 MB**

### **Validation Errors**

```javascript
// Invalid file type
"Invalid file type. Allowed: image/jpeg, image/png, image/webp, image/gif";

// File too large
"File too large. Maximum size: 10MB";

// No file
"No file provided";
```

## 🎯 User Flow

### **Upload Flow**

```
1. User clicks "Chọn ảnh" button
   ↓
2. File picker opens
   ↓
3. User selects image file
   ↓
4. Client validates file (type, size)
   ↓
5. If valid: Upload to Cloudinary
   ├─ Show loading spinner
   ├─ Disable button
   └─ Upload progress
   ↓
6. Cloudinary processes & returns URLs
   ├─ Original URL
   ├─ Thumbnail URLs (auto-generated)
   └─ Metadata
   ↓
7. Set avatar URL to medium thumbnail
   ↓
8. Preview displays
   ↓
9. User can submit form
```

### **Error Handling**

```
Upload Error
   ↓
Display error message below button
   ↓
User can:
   ├─ Try again with different file
   ├─ Enter URL manually instead
   └─ Continue without avatar
```

## 🎨 UI States

### **1. Initial State**

```jsx
<button className="bg-blue-500">📤 Chọn ảnh</button>
```

### **2. Uploading State**

```jsx
<button className="bg-blue-500 opacity-50" disabled>
  ⏳ Đang upload...
</button>
```

### **3. Success State**

```jsx
<div className="preview-box">
  <img src={avatarUrl} className="rounded-full" />
  <span>Avatar Preview</span>
  <button>❌ Xóa ảnh</button>
</div>
```

### **4. Error State**

```jsx
<p className="text-red-500">❌ {errorMessage}</p>
```

## 📸 Preview Features

### **Avatar Preview Box**

```jsx
<div className="preview-box">
  {/* Avatar Image - 96x96px circle */}
  <img
    src={formData.avatar}
    className="w-24 h-24 rounded-full object-cover border-2 border-blue-500"
  />

  {/* Upload Overlay (while uploading) */}
  {uploadingAvatar && (
    <div className="overlay">
      <Loader className="animate-spin" />
    </div>
  )}

  {/* Info */}
  <div className="info">
    <span>✅ Avatar Preview</span>
    <p className="url">{formData.avatar}</p>
    <button onClick={clearAvatar}>❌ Xóa ảnh</button>
  </div>
</div>
```

### **Error Fallback**

- Nếu URL ảnh lỗi → Hiển thị placeholder
- Thêm class `opacity-50` để báo hiệu lỗi

## 🚀 Cloudinary Advantages

### **Why Use Cloudinary?**

#### ✅ **Automatic Optimization**

- Auto format selection (WebP, AVIF)
- Quality optimization
- Responsive images
- Bandwidth saving

#### ✅ **Image Transformations**

- Auto resize & crop
- Multiple sizes (thumbnail, medium, large)
- Face detection & smart crop
- Filters & effects

#### ✅ **CDN Delivery**

- Global CDN network
- Fast loading worldwide
- 99.99% uptime
- HTTPS by default

#### ✅ **Storage Management**

- Organized in folders
- Tagged for easy search
- Backup & versioning
- Easy deletion

## 📊 Image Size Strategy

### **Avatar Usage**

| Size          | Transformation | Usage                      |
| ------------- | -------------- | -------------------------- |
| **Thumbnail** | 150x150        | User list, comments        |
| **Medium**    | 400x400        | **Profile, Edit Modal** ⭐ |
| **Large**     | 800x800        | Full-size view             |

### **Why 400x400 for Avatar?**

- ✅ High quality on all screens
- ✅ Retina-ready (2x density)
- ✅ File size ~50-100KB
- ✅ Fast loading

## 🔐 Security Considerations

### **Client-side Validation**

```javascript
// File type check
if (!['image/jpeg', 'image/png', ...].includes(file.type)) {
  return "Invalid file type";
}

// File size check
if (file.size > 10 * 1024 * 1024) {
  return "File too large";
}
```

### **Cloudinary Upload Preset**

- Use **unsigned preset** for client-side uploads
- Configure in Cloudinary Dashboard
- Set folder restrictions
- Set size limits
- Set format restrictions

### **Environment Variables**

```env
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

## 📝 Backend Considerations

### **Optional: Save public_id**

```javascript
// User model
{
  avatar: "https://res.cloudinary.com/...",
  avatarPublicId: "sakurahome/avatars/user123", // For deletion
}
```

### **Optional: Delete old avatars**

```javascript
// When user changes avatar
if (user.avatarPublicId) {
  await cloudinaryService.deleteImage(user.avatarPublicId);
}
```

## 🧪 Testing Checklist

### **Upload Testing**

- [ ] Upload JPEG → Success
- [ ] Upload PNG → Success
- [ ] Upload WebP → Success
- [ ] Upload GIF → Success
- [ ] Upload > 10MB → Error message
- [ ] Upload PDF → Error message
- [ ] Upload video → Error message

### **UI Testing**

- [ ] Button shows "Chọn ảnh" initially
- [ ] Button shows "Đang upload..." while uploading
- [ ] Button disabled during upload
- [ ] Preview appears after successful upload
- [ ] Preview shows loading spinner during upload
- [ ] Error message appears on upload failure
- [ ] "Xóa ảnh" button clears avatar

### **Integration Testing**

- [ ] Upload → Preview → Submit → User saved with new avatar
- [ ] Upload → Change mind → Enter URL manually → Submit
- [ ] Upload error → Enter URL manually → Submit
- [ ] Upload → Delete → Submit without avatar

## 💡 Best Practices

### **For Users**

1. ✅ Chọn ảnh vuông (1:1 ratio) cho kết quả tốt nhất
2. ✅ Kích thước khuyến nghị: 400x400 đến 800x800
3. ✅ Format khuyến nghị: PNG hoặc JPG
4. ✅ Nền trong suốt (PNG) cho avatar đẹp hơn

### **For Developers**

1. ✅ Always validate file before upload
2. ✅ Show loading state during upload
3. ✅ Handle errors gracefully
4. ✅ Reset file input after upload
5. ✅ Use transformed URLs, not original
6. ✅ Implement fallback for broken images

## 🎓 Code Examples

### **Complete Upload Flow**

```javascript
// 1. User clicks button
<button onClick={handleAvatarButtonClick}>Chọn ảnh</button>;

// 2. Trigger file input
const handleAvatarButtonClick = () => {
  fileInputRef.current?.click();
};

// 3. File selected
<input
  ref={fileInputRef}
  type="file"
  onChange={handleAvatarUpload}
  className="hidden"
/>;

// 4. Upload to Cloudinary
const handleAvatarUpload = async (event) => {
  const file = event.target.files[0];

  // Validate
  const validation = cloudinaryService.validateImage(file);
  if (!validation.valid) {
    setErrors({ avatar: validation.error });
    return;
  }

  // Upload
  setUploadingAvatar(true);
  const result = await cloudinaryService.uploadImage(file, {
    folder: "sakurahome/avatars",
    tags: ["user", "avatar"],
  });

  // Handle result
  if (result.success) {
    handleInputChange("avatar", result.thumbnails.medium);
  } else {
    setErrors({ avatar: result.error });
  }

  setUploadingAvatar(false);
};
```

## 🔄 Migration Guide

### **If You Have Existing Avatars**

#### **Option 1: Keep Old URLs**

- Existing URL avatars continue to work
- New uploads use Cloudinary
- Gradual migration

#### **Option 2: Migrate to Cloudinary**

```javascript
// Batch upload existing avatars
const migrateAvatars = async (users) => {
  for (const user of users) {
    if (user.avatar && !user.avatar.includes("cloudinary")) {
      // Fetch old image
      const response = await fetch(user.avatar);
      const blob = await response.blob();

      // Upload to Cloudinary
      const result = await cloudinaryService.uploadImage(blob, {
        folder: "sakurahome/avatars",
        public_id: `user_${user.id}`,
      });

      // Update user
      if (result.success) {
        await updateUser(user.id, {
          avatar: result.thumbnails.medium,
        });
      }
    }
  }
};
```

## 📚 Resources

### **Cloudinary Documentation**

- [Upload API](https://cloudinary.com/documentation/upload_images)
- [Image Transformations](https://cloudinary.com/documentation/image_transformations)
- [Upload Presets](https://cloudinary.com/documentation/upload_presets)

### **Related Files**

- `src/config/cloudinary.js` - Configuration
- `src/services/cloudinaryService.js` - Upload service
- `src/admin/components/UserEditModal.jsx` - Implementation

---

**🎉 Avatar upload với Cloudinary giúp Admin dễ dàng quản lý ảnh đại diện người dùng với chất lượng tốt nhất!**
