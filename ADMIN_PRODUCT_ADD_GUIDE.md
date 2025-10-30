# 🌸 Hướng dẫn sử dụng trang thêm sản phẩm Admin

## 🎯 Tổng quan

Trang thêm sản phẩm được thiết kế với giao diện hiện đại, tuân theo phong cách Japanese aesthetic với các tính năng:

## ✨ Tính năng chính

### 📱 **Giao diện responsive**

- Layout sidebar + main content
- Navigation dễ dùng
- Mobile-friendly

### 🎨 **Thiết kế modern**

- Màu sắc sakura theme
- Icons từ Lucide React
- Animations mượt mà
- Japanese-inspired design

### 📝 **Form quản lý thông minh**

- **7 sections** được tách biệt rõ ràng:
  1. **Thông tin cơ bản** - Tên, SKU, mô tả
  2. **Hình ảnh** - Upload drag & drop
  3. **Giá cả & Kho hàng** - Pricing, inventory
  4. **Chi tiết sản phẩm** - Origin, ingredients, dates
  5. **Phân loại** - Brand, category, tags
  6. **Tùy chọn nâng cao** - Status, features, scheduling
  7. **Marketing & SEO** - SEO preview, marketing copy

### 🔄 **Auto-save & Validation**

- Tự động lưu draft mỗi 30 giây
- Real-time validation
- Smart SKU generation
- Form progress indicator

### 🖼️ **Image Upload**

- Drag & drop interface
- Multiple image support
- Image preview với overlay controls
- Main image + additional images

### 💾 **Data Management**

- Auto-save to localStorage
- Form state persistence
- Validation với error messages
- Loading states

## 🚀 Cách sử dụng

### 1. **Truy cập trang**

```
/admin/products/add
```

### 2. **Điền thông tin theo từng section:**

#### **🎯 Thông tin cơ bản**

- **Tên sản phẩm** (required)
- **SKU** (required) - Có nút tự động tạo SKU
- **Mô tả ngắn** (200 ký tự)
- **Mô tả chi tiết** (textarea)

#### **🖼️ Hình ảnh**

- **Hình ảnh chính** - Drag & drop hoặc click
- **Hình ảnh bổ sung** - Multiple upload
- Hỗ trợ JPG, PNG, max 5MB

#### **💰 Giá cả & Kho hàng**

- **Giá bán** (required)
- **Giá gốc** (optional - để hiển thị % giảm giá)
- **Giá vốn** (optional - để tính lợi nhuận)
- **Quản lý tồn kho** với min/max levels
- **Backorder & Preorder** options

#### **📦 Chi tiết sản phẩm**

- **Xuất xứ** (Japan, Korea, etc.)
- **Vùng miền Nhật Bản**
- **Mức độ chính hãng**
- **Hướng dẫn sử dụng**
- **Thành phần**
- **Dates** (expire, manufacture)
- **Số lô sản xuất**
- **Thuộc tính vật lý** (weight, dimensions)
- **Độ tuổi khuyến nghị**

#### **🏷️ Phân loại**

- **Thương hiệu** (required)
- **Danh mục** (required)
- **Tags** (comma-separated)

#### **⚙️ Tùy chọn nâng cao**

- **Trạng thái** (Hoạt động/Tạm ngưng/Nháp)
- **Tình trạng** (Mới/Đã qua sử dụng)
- **Hiển thị** (Công khai/Ẩn/Chỉ admin)
- **Special features**: Featured, New, Bestseller, Limited Edition
- **Gift options**: Gift wrapping với phí
- **Lịch trình bán hàng**: Available from/until dates

#### **🌐 Marketing & SEO**

- **Mô tả marketing**
- **SEO Preview** - Real-time preview của title, URL, description

### 3. **Các action buttons:**

- **👁️ Xem trước** - Modal preview sản phẩm
- **💾 Lưu nháp** - Lưu vào localStorage
- **✅ Xuất bản** - Tạo sản phẩm qua API

## 🔧 Tính năng kỹ thuật

### **Auto SKU Generation**

```javascript
// Format: BRAND-PRODUCTNAME-TIMESTAMP
// VD: SHIS-SKINCARE-240106
```

### **Form Validation**

- Required fields: name, sku, price, brandId, categoryId
- SKU format: chỉ chữ hoa, số, dấu gạch ngang
- Price validation: phải > 0
- Original price >= selling price

### **Auto-save**

- Tự động save mỗi 30 seconds
- Save khi có thay đổi (isDirty)
- Khôi phục khi reload page

### **Progress Indicator**

- Tính % hoàn thành dựa trên số field đã điền
- Visual progress bar in sidebar

## 🎨 Thiết kế UI/UX

### **Color Scheme**

```css
--sakura-primary: #ff6b9d    /* Cherry blossom pink */
--sakura-secondary: #ffa8cc  /* Light pink */
--sakura-accent: #ff85a2     /* Medium pink */
```

### **Layout Structure**

```
┌─────────────────────────────────────────┐
│                Header                   │
├──────────┬──────────────────────────────┤
│ Sidebar  │        Main Content          │
│ Nav +    │                              │
│ Progress │     Active Section Form      │
│          │                              │
└──────────┴──────────────────────────────┘
│              Bottom Action Bar          │
└─────────────────────────────────────────┘
```

### **Responsive Design**

- **Desktop**: Sidebar + main content
- **Tablet**: Sidebar collapses to overlay
- **Mobile**: Sidebar hidden, bottom action bar

## 📱 API Integration

### **Required APIs:**

```javascript
// Load initial data
GET /api/brand
GET /api/category

// SKU checking
GET /api/product/sku-available?sku={sku}

// Create product
POST /api/product
```

### **API Request Format:**

```json
{
  "name": "Kem dưỡng da Shiseido",
  "sku": "SHIS-SKINCARE-001",
  "price": 1500000,
  "brandId": 1,
  "categoryId": 15
  // ... other fields
}
```

## 🔔 Notifications

- **Success**: Màu xanh, auto-dismiss sau 4s
- **Error**: Màu đỏ, với icon AlertCircle
- **Info**: Màu xanh dương, với icon Info

## 🎯 Tối ưu hóa

### **Performance**

- useCallback cho functions
- Lazy loading images
- Debounced auto-save

### **User Experience**

- Loading states
- Form persistence
- Smart defaults
- Visual feedback

### **Accessibility**

- Proper form labels
- Keyboard navigation
- Screen reader friendly
- High contrast ratios

## 🚀 Deployment

1. Đảm bảo CSS được import:

```javascript
import "../styles/admin-product-add.css";
```

2. Route được config trong AdminRouter:

```javascript
<Route path="products/add" element={<AdminProductAddNew />} />
```

3. Navigation từ Products page:

```javascript
navigate("/admin/products/add");
```

## 🎉 Kết quả

Trang thêm sản phẩm hoàn chỉnh với:

- ✅ Giao diện đẹp, professional
- ✅ UX smooth, easy-to-use
- ✅ Comprehensive product fields
- ✅ Smart features (auto-SKU, validation, auto-save)
- ✅ Responsive design
- ✅ Japanese aesthetic theme
- ✅ Production-ready code quality

Trang này sẽ cung cấp trải nghiệm admin tuyệt vời cho việc quản lý catalog sản phẩm! 🌸
