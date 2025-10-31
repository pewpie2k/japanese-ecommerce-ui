# 📸 Hướng dẫn cấu hình Cloudinary

## 1. Tạo tài khoản Cloudinary

1. Đăng ký tài khoản miễn phí tại [Cloudinary](https://cloudinary.com/)
2. Đăng nhập vào [Console](https://console.cloudinary.com/)

## 2. Lấy thông tin cấu hình

Trong Cloudinary Console, bạn sẽ thấy:

```
Cloud name: your_cloud_name
API Key: your_api_key
API Secret: your_api_secret
```

## 3. Tạo Upload Preset (Bắt buộc)

1. Trong Console, vào **Settings** > **Upload**
2. Scroll xuống **Upload presets**
3. Click **Add upload preset**
4. Cấu hình:
   - **Preset name**: `japanese_ecommerce_products` (hoặc tên bạn muốn)
   - **Signing Mode**: **Unsigned** (quan trọng!)
   - **Folder**: `japanese-ecommerce/products` (tùy chọn)
   - **Allowed formats**: `jpg,jpeg,png,webp,gif`
   - **Max file size**: `10485760` (10MB)
   - **Max image width/height**: `2048` (tùy chọn)
   - **Auto tagging**: `95` (tùy chọn - auto tag objects in images)
5. Click **Save**

## 4. Cập nhật .env.local

Sao chép `.env.example` thành `.env.local` và cập nhật:

```bash
# Cloudinary Configuration
VITE_CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=japanese_ecommerce_products
VITE_CLOUDINARY_FOLDER=japanese-ecommerce/products
```

## 5. Restart Development Server

```bash
npm run dev
```

## 6. Test Upload

1. Vào trang Admin > Add Product
2. Thử upload một hình ảnh
3. Kiểm tra console để xem logs upload
4. Kiểm tra trong Cloudinary Console > Media Library để xem ảnh đã upload

## 🔧 Troubleshooting

### Lỗi "Invalid upload preset"

- Đảm bảo upload preset có **Signing Mode = Unsigned**
- Kiểm tra tên preset trong `.env.local`

### Lỗi "Cloud name not found"

- Kiểm tra `VITE_CLOUDINARY_CLOUD_NAME` trong `.env.local`
- Đảm bảo không có space hoặc ký tự đặc biệt

### Upload thất bại

- Kiểm tra file size < 10MB
- Đảm bảo file type là image (jpg, png, webp, gif)
- Xem console logs để debug chi tiết

## 📝 Ghi chú

- Upload preset **Unsigned** không cần API key/secret
- Signed upload preset cần API secret (không khuyến nghị cho frontend)
- Free plan Cloudinary có giới hạn bandwidth và storage
- Có thể cấu hình transformations để optimize images

## 🎯 Features đã implement

✅ Single image upload  
✅ Multiple images upload  
✅ Image validation (size, type)  
✅ Auto-generated thumbnails  
✅ Error handling  
✅ Progress notifications  
✅ Cloudinary URL generation

## 🚀 Next Steps

- [ ] Implement image deletion
- [ ] Add image cropping/editing
- [ ] Batch upload optimization
- [ ] CDN optimization settings
