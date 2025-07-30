import React, { useState } from "react";
import "./styles/styles.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useParams,
  useNavigate,
} from "react-router-dom";
import Header from "./components/Header/Header";
import HeroSection from "./components/HeroSection";
import FeatureSection from "./components/FeatureSection";
import ProductSection from "./components/Product/ProductSection";
import Newsletter from "./components/Newsletter";
import Footer from "./components/Footer";
import LoginModal from "./components/Auth/LoginModal";
import SignupModal from "./components/Auth/SignupModal";
import QuickViewProduct from "./components/Product/QuickViewProduct";
import ScrollToButton from "./components/ScrollToPButton";
import NotificationBar from "./components/NotificationBar";
import ProductDetailPage from "./components/Product/ProductDetailPage";
import { products } from "./constants/mockData";

const App = () => {
  // UI States
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewQuantity, setQuickViewQuantity] = useState(1);

  // Data States
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Add notification
  const addNotification = (type, title, message) => {
    const newNotification = { id: Date.now(), type, title, message };
    setNotifications((prev) => [...prev, newNotification]);
    setTimeout(() => {
      setNotifications((prev) =>
        prev.filter((n) => n.id !== newNotification.id)
      );
    }, 5000);
  };

  // Remove notification
  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Add to cart
  const addToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const updated = prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
        addNotification(
          "success",
          "Thành công!",
          `Đã cập nhật ${product.name} trong giỏ hàng`
        );
        return updated;
      }
      addNotification(
        "success",
        "Thành công!",
        `Đã thêm ${product.name} vào giỏ hàng`
      );
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  // Toggle wishlist
  const toggleWishlist = (productId) => {
    const product = products.find((p) => p.id === productId);
    setWishlistItems((prev) => {
      if (prev.includes(productId)) {
        addNotification(
          "info",
          "Đã xóa!",
          `Đã xóa ${product?.name} khỏi danh sách yêu thích`
        );
        return prev.filter((id) => id !== productId);
      } else {
        addNotification(
          "success",
          "Đã thêm!",
          `Đã thêm ${product?.name} vào danh sách yêu thích`
        );
        return [...prev, productId];
      }
    });
  };

  // Handle login
  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      addNotification("error", "Lỗi!", "Vui lòng điền đầy đủ thông tin");
      return;
    }
    setUser({
      name: "Nguyễn Văn A",
      email: loginForm.email,
      avatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
    });
    setIsLoginModalOpen(false);
    setLoginForm({ email: "", password: "" });
    addNotification("success", "Chào mừng!", "Đăng nhập thành công");
  };

  // Handle signup
  const handleSignup = (e) => {
    e.preventDefault();
    if (!signupForm.name || !signupForm.email || !signupForm.password) {
      addNotification("error", "Lỗi!", "Vui lòng điền đầy đủ thông tin");
      return;
    }
    if (signupForm.password !== signupForm.confirmPassword) {
      addNotification("error", "Lỗi!", "Mật khẩu không khớp");
      return;
    }
    setUser({
      name: signupForm.name,
      email: signupForm.email,
      avatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
    });
    setIsSignupModalOpen(false);
    setSignupForm({ name: "", email: "", password: "", confirmPassword: "" });
    addNotification("success", "Chào mừng!", "Đăng ký thành công");
  };

  // Handle logout
  const handleLogout = () => {
    setUser(null);
    setIsUserMenuOpen(false);
    setCartItems([]);
    setWishlistItems([]);
    addNotification("info", "Hẹn gặp lại!", "Đã đăng xuất thành công");
  };

  // Handle quick view
  const handleQuickView = (product) => {
    setQuickViewProduct(product);
    setQuickViewQuantity(1);
    setIsQuickViewOpen(true);
  };

  return (
    <Router>
      <NotificationBar
        notifications={notifications}
        onClose={removeNotification}
      />
      <Header
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        cartItems={cartItems}
        user={user}
        isUserMenuOpen={isUserMenuOpen}
        setIsUserMenuOpen={setIsUserMenuOpen}
        setIsLoginModalOpen={setIsLoginModalOpen}
        setIsSignupModalOpen={setIsSignupModalOpen}
        handleLogout={handleLogout}
      />

      <Routes>
        <Route
          path="/"
          element={
            <>
              <HeroSection />
              <FeatureSection />
              <ProductSection
                selectedCategory={selectedCategory}
                viewMode={viewMode}
                setViewMode={setViewMode}
                filteredProducts={
                  selectedCategory === "all"
                    ? products
                    : products.filter((p) => p.category === selectedCategory)
                }
                addToCart={addToCart}
                toggleWishlist={toggleWishlist}
                wishlistItems={wishlistItems}
                onQuickView={handleQuickView}
              />
              <Footer />
            </>
          }
        />
        <Route
          path="/product/:id"
          element={
            <ProductDetailWrapper
              addToCart={addToCart}
              toggleWishlist={toggleWishlist}
              wishlistItems={wishlistItems}
            />
          }
        />
      </Routes>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        loginForm={loginForm}
        setLoginForm={setLoginForm}
        handleLogin={handleLogin}
        setIsSignupModalOpen={setIsSignupModalOpen}
      />
      <SignupModal
        isOpen={isSignupModalOpen}
        onClose={() => setIsSignupModalOpen(false)}
        signupForm={signupForm}
        setSignupForm={setSignupForm}
        handleSignup={handleSignup}
        setIsLoginModalOpen={setIsLoginModalOpen}
      />
      <QuickViewProduct
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
        product={quickViewProduct}
        quantity={quickViewQuantity}
        setQuantity={setQuickViewQuantity}
        addToCart={addToCart}
        toggleWishlist={toggleWishlist}
        wishlistItems={wishlistItems}
      />

      <ScrollToButton />
    </Router>
  );
};

function ProductDetailWrapper({ addToCart, toggleWishlist, wishlistItems }) {
  const { id } = useParams();
  const product = products.find((p) => p.id === parseInt(id, 10));
  return (
    <ProductDetailPage
      product={product}
      addToCart={addToCart}
      toggleWishlist={toggleWishlist}
      wishlistItems={wishlistItems}
    />
  );
}

export default App;
