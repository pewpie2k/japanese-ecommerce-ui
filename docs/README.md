# 📚 Documentation

Thư mục này chứa tất cả tài liệu kỹ thuật và hướng dẫn cho dự án Japanese E-commerce UI.

## 📁 Cấu trúc

### **API Documentation**

- [`Admin-Complete-API-Guide.md`](./Admin-Complete-API-Guide.md) - Hướng dẫn đầy đủ về Admin API
- [`ADMIN_API_REQUIREMENTS.md`](./ADMIN_API_REQUIREMENTS.md) - Yêu cầu API cho Admin (endpoints thiếu)
- [`API_MIGRATION_GUIDE.md`](./API_MIGRATION_GUIDE.md) - Hướng dẫn migration API v2.1.0
- [`BACKEND_USER_API_REQUIREMENTS.md`](./BACKEND_USER_API_REQUIREMENTS.md) - Yêu cầu API User cho Backend team

### **Setup Guides**

- [`CLOUDINARY_SETUP.md`](./CLOUDINARY_SETUP.md) - Hướng dẫn setup Cloudinary để upload ảnh

### **Code Examples**

- [`examples/`](./examples/) - Các component test và demo
  - `CategoryFilterTest.jsx` - Test category filtering
  - `ProductFiltersDemo.jsx` - Demo product filters
  - `ProductSearchExamples.jsx` - Search examples

## 🎯 Sử dụng

### Cho Developer mới

1. Đọc `../README.md` (root) để hiểu tổng quan project
2. Đọc `API_MIGRATION_GUIDE.md` để hiểu API structure
3. Đọc `CLOUDINARY_SETUP.md` nếu làm việc với images

### Cho Backend Developer

1. Xem `ADMIN_API_REQUIREMENTS.md` - Danh sách endpoints cần implement
2. Xem `BACKEND_USER_API_REQUIREMENTS.md` - Fields cần thêm vào User API
3. Xem `Admin-Complete-API-Guide.md` - Tổng hợp API specs

### Test Components

Các file trong `examples/` có thể dùng để test features khi develop

## 📝 Notes

- Tất cả markdown files đã được moved từ root vào đây để giữ root folder gọn gàng
- Examples đã được move từ `src/examples/` vào `docs/examples/` vì không phải production code
