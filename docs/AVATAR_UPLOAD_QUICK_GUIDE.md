# 🚀 Quick Guide: Upload Avatar với Cloudinary

## ✨ Tính năng mới

Admin giờ có thể **upload ảnh avatar trực tiếp** từ máy tính thay vì chỉ nhập URL!

## 📸 Cách sử dụng

### **Bước 1: Mở User Edit Modal**

```
Admin Panel → Users → Click edit icon trên user
```

### **Bước 2: Chọn tab "Thông tin cơ bản"**

```
Scroll xuống phần Avatar
```

### **Bước 3: Upload ảnh**

**Cách 1: Upload từ máy tính** ⭐ Khuyến nghị

```
1. Click nút "📤 Chọn ảnh"
2. Chọn file ảnh (JPG, PNG, WebP, GIF)
3. Đợi upload (hiện "Đang upload...")
4. ✅ Xong! URL được điền tự động
```

**Cách 2: Nhập URL thủ công**

```
1. Nhập URL trực tiếp vào ô input
2. ✅ Xong!
```

## 🎯 Quy định file

| Tiêu chí                   | Giá trị                |
| -------------------------- | ---------------------- |
| **Format**                 | JPG, PNG, WebP, GIF    |
| **Kích thước max**         | 10 MB                  |
| **Kích thước khuyến nghị** | 400x400 đến 800x800 px |
| **Tỷ lệ khuyến nghị**      | 1:1 (vuông)            |

## 🎨 UI Preview

```
┌─────────────────────────────────────────┐
│ 👤 Avatar (Chọn ảnh hoặc nhập URL)      │
├─────────────────────────────────────────┤
│                                         │
│  [📤 Chọn ảnh]  [hoặc nhập URL...]      │
│                                         │
│  📁 File hợp lệ: JPG, PNG, WebP, GIF    │
│                                         │
│  ┌───────────────────────────────┐      │
│  │  👤        ✅ Avatar Preview  │      │
│  │ [img]      URL: https://...   │      │
│  │            ❌ Xóa ảnh          │      │
│  └───────────────────────────────┘      │
│                                         │
└─────────────────────────────────────────┘
```

## ⚡ Features

### ✅ **Automatic Optimization**

- Tự động resize về kích thước phù hợp (400x400)
- Tự động optimize chất lượng
- Tự động chọn format tốt nhất (WebP)
- CDN delivery toàn cầu

### ✅ **Smart Validation**

- Kiểm tra file type
- Kiểm tra file size
- Báo lỗi rõ ràng ngay lập tức

### ✅ **Better UX**

- Loading state khi upload
- Preview realtime
- Dễ dàng xóa và thử lại
- Vẫn hỗ trợ nhập URL thủ công

## 🛠️ For Developers

### **Setup Cloudinary (One-time)**

1. **Tạo tài khoản Cloudinary** (miễn phí)

   - https://cloudinary.com/users/register/free

2. **Lấy credentials**

   ```
   Dashboard → Settings → Product Environment
   - Cloud Name
   - Upload Preset (create unsigned preset)
   ```

3. **Set environment variables**

   ```env
   # .env
   VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
   VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
   ```

4. **Done!** 🎉

### **Usage in Code**

```javascript
import { cloudinaryService } from "../../services/cloudinaryService";

// Upload
const result = await cloudinaryService.uploadImage(file, {
  folder: "sakukohome/avatars",
  tags: ["user", "avatar"],
});

if (result.success) {
  const avatarUrl = result.thumbnails.medium; // 400x400
  setAvatar(avatarUrl);
}
```

## 🐛 Troubleshooting

### **"Upload failed"**

- ✅ Kiểm tra Cloudinary credentials trong `.env`
- ✅ Kiểm tra upload preset đã tạo chưa
- ✅ Kiểm tra internet connection

### **"Invalid file type"**

- ✅ Chỉ chấp nhận: JPG, PNG, WebP, GIF
- ✅ Không chấp nhận: PDF, SVG, video, documents

### **"File too large"**

- ✅ Max: 10 MB
- ✅ Nén ảnh trước khi upload

### **Preview không hiển thị**

- ✅ Kiểm tra URL có đúng không
- ✅ Kiểm tra CORS settings
- ✅ Kiểm tra file có tồn tại không

## 📋 Checklist

- [ ] Cloudinary account đã tạo
- [ ] Environment variables đã set
- [ ] Upload preset đã tạo (unsigned)
- [ ] Test upload 1 ảnh thành công
- [ ] Preview hiển thị đúng
- [ ] Submit form lưu được avatar

## 💡 Tips

### **Cho Admin**

- 💡 Dùng ảnh vuông (1:1) để tránh bị crop
- 💡 Kích thước 400-800px là đủ
- 💡 PNG có nền trong suốt đẹp hơn
- 💡 File < 1MB sẽ upload nhanh hơn

### **Cho Developer**

- 💡 Luôn validate file trước khi upload
- 💡 Show loading state để UX tốt hơn
- 💡 Dùng thumbnail URLs, không dùng original
- 💡 Handle errors gracefully
- 💡 Reset file input sau mỗi upload

## 🎓 Example Workflow

```javascript
// 1. User clicks upload button
// 2. Select image from computer
// 3. Validation: ✅ JPG, 2MB, 800x800
// 4. Upload to Cloudinary...
// 5. Cloudinary returns:
{
  url: "https://res.cloudinary.com/xxx/original.jpg",
  thumbnails: {
    thumbnail: "https://res.cloudinary.com/xxx/w_150.jpg",
    medium: "https://res.cloudinary.com/xxx/w_400.jpg", // ⭐ Use this
    large: "https://res.cloudinary.com/xxx/w_800.jpg"
  }
}
// 6. Set avatar = medium URL
// 7. Preview shows 400x400 image
// 8. Submit form → Save to database
```

## 🔗 Related

- 📄 [Full Documentation](./CLOUDINARY_AVATAR_UPLOAD.md)
- 📄 [User Edit Modal Guide](./USER_EDIT_MODAL_SUMMARY.md)
- 📄 [Cloudinary Setup](../docs/CLOUDINARY_SETUP.md)

---

**🎉 Giờ Admin có thể upload avatar dễ dàng với 1 click!**
