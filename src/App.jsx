import React, { useState } from "react";
import "./styles/styles.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useParams,
} from "react-router-dom";
import Header from "./components/Header/MainHeader";
import { Footer } from "./components/Layout";
import { Home, ProductsPage } from "./pages";
import { LoginModal, SignupModal } from "./components/Auth";
import { QuickViewProduct, ProductDetailPage } from "./components/Product";
import { ScrollTopButton, NotificationBar } from "./components/Common";
import { ShoppingCart } from "./components/Cart";
import { CartProvider } from "./contexts/CartContext";
import { useCart, useProduct } from "./hooks";
import { transformProduct } from "./utils/dataTransform";

const App = () => {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
};

const AppContent = () => {
  const {
    cartItems,
    isCartOpen,
    addToCart: addToCartContext,
    removeFromCart,
    updateQuantity,
    clearCart,
    openCart,
    closeCart,
  } = useCart();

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

  // Add notification with duplicate prevention
  const addNotification = (type, title, message) => {
    const newNotification = {
      id: Date.now() + Math.random(), // More unique ID
      type,
      title,
      message,
    };

    setNotifications((prev) => {
      // Check for recent duplicate notifications (same message within 1 second)
      const recentDuplicate = prev.find(
        (n) =>
          n.message === message &&
          n.type === type &&
          newNotification.id - n.id < 1000
      );

      if (recentDuplicate) {
        return prev; // Don't add duplicate
      }

      return [...prev, newNotification];
    });

    // Auto remove after 5 seconds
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

  // Enhanced add to cart with notifications
  const addToCart = (product) => {
    addToCartContext(product);
    addNotification(
      "success",
      "Thành công!",
      `Đã thêm ${product.name} vào giỏ hàng`
    );
  };

  // Toggle wishlist
  const toggleWishlist = (productId) => {
    setWishlistItems((prev) => {
      if (prev.includes(productId)) {
        addNotification(
          "info",
          "Đã xóa!",
          `Đã xóa sản phẩm khỏi danh sách yêu thích`
        );
        return prev.filter((id) => id !== productId);
      } else {
        addNotification(
          "success",
          "Đã thêm!",
          `Đã thêm sản phẩm vào danh sách yêu thích`
        );
        return [...prev, productId];
      }
    });
  };

  // Add to wishlist from cart
  const addToWishlist = (productId) => {
    if (!wishlistItems.includes(productId)) {
      setWishlistItems((prev) => [...prev, productId]);
      addNotification(
        "success",
        "Đã thêm!",
        "Đã chuyển sản phẩm vào danh sách yêu thích"
      );
    }
  };

  // Handle checkout
  const handleCheckout = () => {
    addNotification(
      "info",
      "Chức năng đang phát triển",
      "Tính năng thanh toán sẽ có trong phiên bản tiếp theo"
    );
    closeCart();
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
    clearCart();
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
        wishlistItems={wishlistItems}
        user={user}
        isUserMenuOpen={isUserMenuOpen}
        setIsUserMenuOpen={setIsUserMenuOpen}
        setIsLoginModalOpen={setIsLoginModalOpen}
        setIsSignupModalOpen={setIsSignupModalOpen}
        handleLogout={handleLogout}
        openCart={openCart}
        addToCart={addToCart}
        toggleWishlist={toggleWishlist}
        onQuickView={handleQuickView}
      />

      <div className="pt-0">
        {" "}
        {/* Remove padding since header is now sticky */}
        <Routes>
          <Route
            path="/"
            element={
              <Home
                addToCart={addToCart}
                toggleWishlist={toggleWishlist}
                wishlistItems={wishlistItems}
                onQuickView={handleQuickView}
              />
            }
          />
          <Route
            path="/products"
            element={
              <ProductsPage
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                addToCart={addToCart}
                toggleWishlist={toggleWishlist}
                wishlistItems={wishlistItems}
                onQuickView={handleQuickView}
              />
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
      </div>

      {/* Footer */}
      <Footer />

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

      <ShoppingCart
        isOpen={isCartOpen}
        onClose={closeCart}
        cartItems={cartItems}
        updateQuantity={updateQuantity}
        removeFromCart={removeFromCart}
        addToWishlist={addToWishlist}
        onCheckout={handleCheckout}
      />

      <ScrollTopButton />
    </Router>
  );
};

function ProductDetailWrapper({ addToCart, toggleWishlist, wishlistItems }) {
  const { id } = useParams();
  const { product: rawProduct, loading, error } = useProduct(parseInt(id, 10));
  const product = transformProduct(rawProduct);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Không tìm thấy sản phẩm
          </h2>
          <p className="text-gray-600">
            Sản phẩm bạn tìm kiếm không tồn tại hoặc đã bị xóa.
          </p>
        </div>
      </div>
    );
  }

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
