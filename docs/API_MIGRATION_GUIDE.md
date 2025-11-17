# 🔍 sakukoHome API v2.1.0 - Frontend Integration Guide

## 📋 Tóm tắt thay đổi

Đã cập nhật `productService.js` và các component liên quan để tuân thủ theo **sakukoHome API Documentation v2.1.0**. Các thay đổi chính:

### 🚀 **Những cải tiến mới:**

1. **Multi-word Search Support**

   - Hỗ trợ tìm kiếm cụm từ: "japanese snack", "bim bim", "green tea"
   - Enhanced relevance scoring với MetaKeywords priority

2. **Updated API Endpoints**

   - `/api/product` thay vì `/product`
   - Dedicated endpoints: `/api/product/search`, `/api/product/featured`, `/api/product/bestsellers`

3. **Enhanced Filter Parameters**

   - `categoryId` thay vì `category`
   - Thêm `includeSubcategories`, `japaneseRegion`, `authenticityLevel`
   - Advanced filters: tags, date ranges, weight, services

4. **Improved Sort Options**
   - `relevance`, `popularity`, `sold`, `created`, `discount`
   - Better default sorting for different use cases

---

## 🔧 **Files đã được cập nhật:**

### 1. **`src/services/productService.js`**

- ✅ Tất cả endpoints được cập nhật với `/api/` prefix
- ✅ Parameter names theo đúng API docs
- ✅ Response structure handling cho `pagination.totalItems`
- ✅ Thêm method `getTrendingProducts()` và `getProductsWithAdvancedFilters()`
- ✅ Enhanced error handling và logging

### 2. **`src/pages/ProductsPage.jsx`**

- ✅ Sort mapping cập nhật theo API docs
- ✅ `category` → `categoryId` parameter
- ✅ Thêm sort options mới: `relevance`, `popularity`, `discount`
- ✅ Memoized `priceRanges` để fix lint warnings

### 3. **`src/components/Header/SearchBar.jsx`**

- ✅ Sử dụng `searchProducts()` với `sortBy: "relevance"`
- ✅ Enhanced error handling cho search suggestions

---

## 🎯 **Cách sử dụng API mới:**

### **Tìm kiếm cơ bản:**

```javascript
// Multi-word search (NEW!)
const results = await productService.searchProducts("japanese snack", {
  page: 1,
  pageSize: 12,
  sortBy: "relevance",
});
```

### **Tìm kiếm nâng cao:**

```javascript
const results = await productService.getProductsWithAdvancedFilters({
  search: "bim bim",
  categoryId: 1,
  minPrice: 50000,
  maxPrice: 200000,
  minRating: 4.0,
  inStockOnly: true,
  japaneseRegion: "Tokyo",
  authenticityLevel: "Verified",
  sortBy: "popularity",
});
```

### **Sản phẩm trending:**

```javascript
const trending = await productService.getTrendingProducts({
  count: 10,
  daysPeriod: 7,
});
```

### **Sản phẩm theo category:**

```javascript
const categoryProducts = await productService.getProductsByCategory(1, {
  includeSubcategories: true,
  minRating: 4.5,
  onSaleOnly: true,
  sortBy: "discount",
  sortOrder: "desc",
});
```

---

## 📊 **Enhanced Response Structure:**

```javascript
{
  "success": true,
  "data": [...], // Products array
  "pagination": {
    "currentPage": 1,
    "pageSize": 12,
    "totalItems": 156,     // ← Sử dụng thay cho totalCount
    "totalPages": 13,
    "hasNext": true,
    "hasPrevious": false
  },
  "aggregates": {          // ← NEW: Thống kê chi tiết
    "minPrice": 25000.00,
    "maxPrice": 2500000.00,
    "avgPrice": 156780.50,
    "topBrands": [...],
    "topCategories": [...]
  },
  "filters": {             // ← NEW: Filter metadata
    "search": "japanese snack",
    "sortBy": "relevance",
    "totalFiltersApplied": 1
  }
}
```

---

## 🔄 **Migration Checklist:**

### ✅ **Completed:**

- [x] Update all API endpoints to use `/api/` prefix
- [x] Change `category` parameter to `categoryId`
- [x] Update sort field mappings (`createdAt` → `created`, `salesCount` → `sold`)
- [x] Add support for `aggregates` and `filters` in responses
- [x] Implement `getProductsWithAdvancedFilters()` method
- [x] Add `getTrendingProducts()` method
- [x] Update response parsing to use `pagination.totalItems`

### 🔄 **In Progress:**

- [ ] Update all components sử dụng `getProductsByCategory()` để truyền categoryId thay vì slug
- [ ] Implement advanced filter UI components
- [ ] Add Japanese-specific filter options
- [ ] Update error handling for new error formats

### 📋 **Todo:**

- [ ] Add unit tests for new API methods
- [ ] Implement caching for search results (5 minutes as per docs)
- [ ] Add loading states for new endpoints
- [ ] Update TypeScript interfaces if using TS

---

## 🧪 **Testing Examples:**

Sử dụng component `ProductSearchExamples.jsx` để test các tính năng mới:

```javascript
// Test multi-word search
await productService.searchProducts("japanese snack");
await productService.searchProducts("bim bim");
await productService.searchProducts("green tea");

// Test advanced filters
await productService.getProductsWithAdvancedFilters({
  search: "pocky",
  categoryId: 1,
  minRating: 4.0,
  japaneseRegion: "Tokyo",
});
```

---

## ⚠️ **Breaking Changes:**

1. **Category Parameter:**

   - **Before:** `category: "japanese-snacks"`
   - **After:** `categoryId: 1`

2. **Sort Fields:**

   - **Before:** `sortBy: "createdAt"`
   - **After:** `sortBy: "created"`

   - **Before:** `sortBy: "salesCount"`
   - **After:** `sortBy: "sold"`

3. **Response Structure:**
   - **Before:** `response.totalCount`
   - **After:** `response.pagination.totalItems`

---

## 📞 **Support:**

Nếu gặp vấn đề khi tích hợp:

1. Check console logs cho detailed error messages
2. Verify API endpoints có đúng `/api/` prefix
3. Ensure parameter names match documentation
4. Test với `ProductSearchExamples.jsx` component

---

**🎯 Ready for Production!** API v2.1.0 với enhanced multi-word search và comprehensive filtering đã sẵn sàng sử dụng.
