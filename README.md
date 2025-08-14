# Japanese E-commerce UI

Giao diện web bán hàng thương mại điện tử phong cách Nhật Bản được xây dựng với React + Vite.

## 🚀 Công nghệ sử dụng

- **Frontend Framework**: React 19.1.0
- **Build Tool**: Vite 7.0.4
- **UI Framework**: Tailwind CSS 4.1.11 + Material UI 7.2.0
- **State Management**: React Context API
- **HTTP Client**: Axios 1.11.0
- **Routing**: React Router DOM 7.7.1
- **Icons**: Lucide React + Material UI Icons

## 📁 Cấu trúc project

```
src/
├── components/           # Tất cả React components
│   ├── Auth/            # Authentication components
│   ├── Cart/            # Shopping cart components
│   ├── Common/          # Common/reusable components
│   ├── Header/          # Header variants
│   ├── Layout/          # Layout sections (Hero, Footer, etc.)
│   ├── Product/         # Product-related components
│   ├── UI/              # UI utility components
│   └── Wishlist/        # Wishlist components
├── pages/               # Page components
├── hooks/               # Custom React hooks
├── contexts/            # React Context providers
├── services/            # API services
├── utils/               # Utility functions
├── constants/           # App constants
├── config/              # Configuration files
├── styles/              # Global styles
└── theme/               # Theme configuration
```

## 🛠️ Cài đặt & Chạy project

### 1. Clone repository

```bash
git clone [repository-url]
cd japanese-ecommerce-ui
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Cấu hình environment

```bash
cp .env.example .env
```

Cập nhật các giá trị trong `.env`:

```env
VITE_API_BASE_URL=https://localhost:8080/api
VITE_API_TIMEOUT=10000
VITE_APP_NAME=Sakura Home
```

### 4. Chạy development server

```bash
npm run dev
```

### 5. Build for production

```bash
npm run build
```

## 🔧 API Integration

Project đã được tích hợp với backend API thông qua:

- **API Client**: `src/services/api.js` - Axios client với interceptors
- **Service Layer**: `src/services/index.js` - Functions cho các endpoint
- **Custom Hooks**: `src/hooks/useProducts.jsx` - React hooks để fetch data
- **Data Transform**: `src/utils/dataTransform.js` - Transform API response

### Các endpoints đã implement:

- `GET /product` - Danh sách sản phẩm (có pagination)
- `GET /product/:id` - Chi tiết sản phẩm
- `GET /category` - Danh sách danh mục
- `GET /brand` - Danh sách thương hiệu

### CORS Configuration

Project sử dụng Vite proxy để tránh CORS issues:

```javascript
// vite.config.js
server: {
  proxy: {
    '/api': {
      target: 'https://localhost:8080',
      changeOrigin: true,
      secure: false,
    }
  }
}
```

## 📋 Features đã implement

### ✅ Core Features

- [x] Product listing với pagination
- [x] Product details
- [x] Shopping cart functionality
- [x] Wishlist management
- [x] User authentication (UI only)
- [x] Responsive design
- [x] Category filtering
- [x] Search functionality (UI)

### ✅ UI Features

- [x] Loading states
- [x] Error handling
- [x] Notifications system
- [x] Modal dialogs
- [x] Mobile-responsive header
- [x] Scroll to top button
- [x] Quick view product

### 🔄 API Features

- [x] Data fetching với custom hooks
- [x] Loading & error states
- [x] Data transformation
- [x] Retry functionality
- [x] Caching ready (interceptors setup)

## 🎨 UI Components

### Layout Components

- `HeroSection` - Banner chính
- `FeatureSection` - Tính năng nổi bật
- `Newsletter` - Đăng ký newsletter
- `Footer` - Footer với links

### Product Components

- `ProductCard` - Card hiển thị sản phẩm
- `ProductSection` - Danh sách sản phẩm
- `ProductDetailPage` - Chi tiết sản phẩm
- `FeaturedProducts` - Sản phẩm nổi bật
- `QuickViewProduct` - Xem nhanh sản phẩm

### Common Components

- `NotificationBar` - Thanh thông báo
- `ScrollTopButton` - Nút lên đầu trang
- `LoadingSpinner` - Loading indicator

## 🔀 State Management

### Context Providers

- `CartContext` - Quản lý giỏ hàng global state

### Custom Hooks

- `useCart` - Hook cho cart operations
- `useProducts` - Hook fetch danh sách sản phẩm
- `useProduct` - Hook fetch chi tiết sản phẩm
- `useFeaturedProducts` - Hook fetch sản phẩm nổi bật
- `useNotifications` - Hook quản lý notifications

## 📱 Responsive Design

- **Mobile First**: Thiết kế mobile-first approach
- **Breakpoints**: Tailwind CSS responsive utilities
- **Components**: Tất cả components đều responsive
- **Navigation**: Mobile hamburger menu

## 🚀 Deployment

### Build

```bash
npm run build
```

### Preview build

```bash
npm run preview
```

### Deploy options

- **Vercel**: Connect GitHub repo
- **Netlify**: Drag & drop dist folder
- **GitHub Pages**: Enable in repo settings

## 🔜 Roadmap

### Phase 1 - API Completion

- [ ] User authentication API
- [ ] Cart persistence API
- [ ] Order management API
- [ ] Search API

### Phase 2 - Enhanced Features

- [ ] Product reviews & ratings
- [ ] Advanced filtering
- [ ] Product comparison
- [ ] Recently viewed products

### Phase 3 - Performance

- [ ] State management với Redux/Zustand
- [ ] Image optimization
- [ ] Code splitting
- [ ] SEO optimization

### Phase 4 - Advanced

- [ ] Real-time notifications
- [ ] Payment integration
- [ ] Multi-language support
- [ ] Admin dashboard

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature/AmazingFeature`
3. Commit changes: `git commit -m 'Add some AmazingFeature'`
4. Push to branch: `git push origin feature/AmazingFeature`
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

Nếu gặp vấn đề, vui lòng tạo issue trong GitHub repository.+ Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
