import React from "react";
import { Routes, Route } from "react-router-dom";
import { AdminLayout } from "./components";
import { AdminLogin, AdminDashboard, AdminUsers, AdminProducts } from "./pages";

// Import admin CSS
import "./styles/admin.css";

// Placeholder components for other pages
// const AdminProducts = () => (
//   <div className="space-y-6">
//     <div className="page-header">
//       <h1 className="page-title">Quản lý sản phẩm</h1>
//       <p className="page-subtitle">Danh sách và quản lý sản phẩm</p>
//     </div>
//     <div className="card">
//       <div className="card-content">
//         <p>Trang quản lý sản phẩm đang được phát triển...</p>
//       </div>
//     </div>
//   </div>
// );

const AdminOrders = () => (
  <div className="space-y-6">
    <div className="page-header">
      <h1 className="page-title">Quản lý đơn hàng</h1>
      <p className="page-subtitle">Danh sách và xử lý đơn hàng</p>
    </div>
    <div className="card">
      <div className="card-content">
        <p>Trang quản lý đơn hàng đang được phát triển...</p>
      </div>
    </div>
  </div>
);

const AdminBrands = () => (
  <div className="space-y-6">
    <div className="page-header">
      <h1 className="page-title">Quản lý thương hiệu</h1>
      <p className="page-subtitle">Danh sách và quản lý thương hiệu</p>
    </div>
    <div className="card">
      <div className="card-content">
        <p>Trang quản lý thương hiệu đang được phát triển...</p>
      </div>
    </div>
  </div>
);

const AdminCategories = () => (
  <div className="space-y-6">
    <div className="page-header">
      <h1 className="page-title">Quản lý danh mục</h1>
      <p className="page-subtitle">Danh sách và quản lý danh mục sản phẩm</p>
    </div>
    <div className="card">
      <div className="card-content">
        <p>Trang quản lý danh mục đang được phát triển...</p>
      </div>
    </div>
  </div>
);

const AdminRouter = () => {
  return (
    <Routes>
      {/* Admin Login - No layout */}
      <Route path="login" element={<AdminLogin />} />

      {/* Admin Panel with Layout */}
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="brands" element={<AdminBrands />} />
        <Route path="categories" element={<AdminCategories />} />
      </Route>
    </Routes>
  );
};

export default AdminRouter;
