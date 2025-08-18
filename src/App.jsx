// App.jsx - Updated with real authentication + FloatingButtons + ChatModal
import React, { useState, useEffect } from "react";
import "./styles/styles.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useParams,
  useNavigate,
} from "react-router-dom";
import Header from "./components/Header/MainHeader";
import { Footer } from "./components/Layout";
import { Home, ProductsPage, UserProfile, About } from "./pages";
import { LoginModal, SignupModal } from "./components/Auth";
import { QuickViewProduct, ProductDetailPage } from "./components/Product";
import { NotificationBar } from "./components/Common";
import ScrollToTop from "./components/Common/ScrollToTop";
import FloatingButtons from "./components/Common/FloatingButtons";
import ChatModal from "./components/Common/ChatModal";
import { ShoppingCart } from "./components/Cart";
import { CartProvider } from "./contexts/CartContext";
import { useCart, useWishlist, useProduct } from "./hooks";
import { transformProduct } from "./utils/dataTransform";
import { userService } from "./services";

// Import Admin Router
import AdminRouter from "./admin/AdminRouter";

const App = () => {
  return (
    <CartProvider>
      <Router>
        <Routes>
          {/* Admin Routes */}
          <Route path="/admin/*" element={<AdminRouter />} />

          {/* Customer Routes */}
          <Route path="/*" element={<AppContent />} />
        </Routes>
      </Router>
    </CartProvider>
  );
};

const AppContent = () => {
  const {
    cartItems,
    isCartOpen,
    addToCart: addToCartContext,
    openCart,
    closeCart,
  } = useCart();

  const { wishlistItems, wishlistCount, toggleWishlist, isInWishlist } =
    useWishlist();

  // Debug wishlist data
  // Debug information (reduced for performance)
  if (import.meta.env.DEV && Math.random() < 0.05) {
    console.log("🔍 App.jsx wishlist debug:", {
      wishlistItems: wishlistItems.length,
      wishlistCount,
      toggleWishlist: typeof toggleWishlist,
      isInWishlist: typeof isInWishlist,
    });
  }

  // UI States
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewQuantity, setQuickViewQuantity] = useState(1);

  // Auth States
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Data States
  const [notifications, setNotifications] = useState([]);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Chat Modal State
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);

  // Check for stored user data on app load
  useEffect(() => {
    const checkStoredUser = () => {
      if (userService.isLoggedIn()) {
        const storedUser = userService.getStoredUser();
        if (storedUser) {
          setUser({
            id: storedUser.id,
            name:
              storedUser.fullName ||
              `${storedUser.firstName} ${storedUser.lastName}`,
            email: storedUser.email,
            firstName: storedUser.firstName,
            lastName: storedUser.lastName,
            avatar:
              storedUser.avatar ||
              "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            tier: storedUser.tier,
            points: storedUser.points,
            totalSpent: storedUser.totalSpent,
          });
        }
      }
    };

    checkStoredUser();
  }, []);

  // Add notification with duplicate prevention
  const addNotification = (type, title, message) => {
    const newNotification = {
      id: Date.now() + Math.random(),
      type,
      title,
      message,
    };

    setNotifications((prev) => {
      const recentDuplicate = prev.find(
        (n) =>
          n.message === message &&
          n.type === type &&
          newNotification.id - n.id < 1000
      );

      if (recentDuplicate) {
        return prev;
      }

      return [...prev, newNotification];
    });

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
  const addToCart = async (product) => {
    try {
      // Log only important info
      if (import.meta.env.DEV) {
        console.log("🛒 App.addToCart:", product.name);
      }

      const result = await addToCartContext(product);

      if (result && result.success) {
        addNotification(
          "success",
          "Thành công!",
          `Đã thêm ${product.name} vào giỏ hàng`
        );
      } else {
        addNotification(
          "error",
          "Lỗi!",
          result?.message || "Không thể thêm sản phẩm vào giỏ hàng"
        );
      }
    } catch (error) {
      console.error("🛒 App.addToCart error:", error);
      addNotification("error", "Lỗi!", "Không thể thêm sản phẩm vào giỏ hàng");
    }
  };

  // Handle checkout
  const handleCheckout = () => {
    if (!user) {
      addNotification(
        "warning",
        "Cần đăng nhập",
        "Vui lòng đăng nhập để tiếp tục thanh toán"
      );
      setIsLoginModalOpen(true);
      return;
    }

    addNotification(
      "info",
      "Chức năng đang phát triển",
      "Tính năng thanh toán sẽ có trong phiên bản tiếp theo"
    );
    closeCart();
  };

  // Handle real login with API
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!loginForm.email || !loginForm.password) {
      addNotification("error", "Lỗi!", "Vui lòng điền đầy đủ thông tin");
      return;
    }

    setIsAuthLoading(true);

    try {
      const response = await userService.login({
        email: loginForm.email,
        password: loginForm.password,
      });

      if (response.success && response.user) {
        // Set user data from API response
        setUser({
          id: response.user.id,
          name:
            response.user.fullName ||
            `${response.user.firstName} ${response.user.lastName}`,
          email: response.user.email,
          firstName: response.user.firstName,
          lastName: response.user.lastName,
          avatar:
            response.user.avatar ||
            "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
          tier: response.user.tier,
          points: response.user.points,
          totalSpent: response.user.totalSpent,
        });

        setIsLoginModalOpen(false);
        setLoginForm({ email: "", password: "" });

        // Force reload cart and wishlist after login
        setTimeout(() => {
          window.location.reload();
        }, 1000);

        addNotification(
          "success",
          "Chào mừng!",
          `Xin chào ${
            response.user.fullName || response.user.firstName
          }! Đang tải dữ liệu...`
        );
      } else {
        addNotification(
          "error",
          "Đăng nhập thất bại",
          response.message || "Thông tin đăng nhập không chính xác"
        );
      }
    } catch (error) {
      console.error("Login error:", error);
      addNotification(
        "error",
        "Lỗi đăng nhập",
        error.message || "Không thể kết nối đến server"
      );
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Handle real signup with API
  const handleSignup = async (e) => {
    e.preventDefault();

    if (
      !signupForm.firstName ||
      !signupForm.lastName ||
      !signupForm.email ||
      !signupForm.password
    ) {
      addNotification("error", "Lỗi!", "Vui lòng điền đầy đủ thông tin");
      return;
    }

    if (signupForm.password !== signupForm.confirmPassword) {
      addNotification("error", "Lỗi!", "Mật khẩu không khớp");
      return;
    }

    setIsAuthLoading(true);

    try {
      const response = await userService.register({
        firstName: signupForm.firstName,
        lastName: signupForm.lastName,
        email: signupForm.email,
        password: signupForm.password,
        confirmPassword: signupForm.confirmPassword,
      });

      if (response.success && response.user) {
        // Set user data from API response
        setUser({
          id: response.user.id,
          name:
            response.user.fullName ||
            `${response.user.firstName} ${response.user.lastName}`,
          email: response.user.email,
          firstName: response.user.firstName,
          lastName: response.user.lastName,
          avatar:
            response.user.avatar ||
            "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
          tier: response.user.tier,
          points: response.user.points,
          totalSpent: response.user.totalSpent,
        });

        setIsSignupModalOpen(false);
        setSignupForm({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
        addNotification(
          "success",
          "Chào mừng!",
          `Tài khoản ${
            response.user.fullName || response.user.firstName
          } đã được tạo thành công!`
        );
      } else {
        addNotification(
          "error",
          "Đăng ký thất bại",
          response.message || "Không thể tạo tài khoản"
        );
      }
    } catch (error) {
      console.error("Signup error:", error);
      addNotification(
        "error",
        "Lỗi đăng ký",
        error.message || "Không thể kết nối đến server"
      );
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await userService.logout();
      setUser(null);
      setIsUserMenuOpen(false);
      addNotification("info", "Hẹn gặp lại!", "Đã đăng xuất thành công");
    } catch (error) {
      console.error("Logout error:", error);
      // Still log out locally even if API call fails
      setUser(null);
      setIsUserMenuOpen(false);
      addNotification("info", "Hẹn gặp lại!", "Đã đăng xuất thành công");
    }
  };

  // Handle quick view
  const handleQuickView = (product) => {
    setQuickViewProduct(product);
    setQuickViewQuantity(1);
    setIsQuickViewOpen(true);
  };

  // Handle chat modal
  const handleChatClick = () => {
    setIsChatModalOpen(true);
  };

  // Handle share functionality
  const handleShareClick = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Cửa hàng trực tuyến",
          text: "Khám phá những sản phẩm tuyệt vời tại cửa hàng của chúng tôi!",
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        addNotification(
          "success",
          "Thành công!",
          "Đã copy link vào clipboard!"
        );
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Share failed:", error);
        addNotification("error", "Lỗi!", "Không thể chia sẻ link");
      }
    }
  };

  return (
    <>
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
        wishlistCount={wishlistCount}
        user={user}
        isUserMenuOpen={isUserMenuOpen}
        setIsUserMenuOpen={setIsUserMenuOpen}
        setIsLoginModalOpen={setIsLoginModalOpen}
        setIsSignupModalOpen={setIsSignupModalOpen}
        handleLogout={handleLogout}
        openCart={openCart}
        addToCart={addToCart}
        onQuickView={handleQuickView}
      />

      <div className="pt-0">
        {/* Debug components removed */}
        <ScrollToTop />
        <Routes>
          <Route
            path="/"
            element={
              <Home
                addToCart={addToCart}
                toggleWishlist={toggleWishlist}
                wishlistItems={wishlistItems}
                isInWishlist={isInWishlist}
                onQuickView={handleQuickView}
                onNotification={addNotification}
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
                isInWishlist={isInWishlist}
                onQuickView={handleQuickView}
                onNotification={addNotification}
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
                isInWishlist={isInWishlist}
              />
            }
          />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </div>

      <Footer />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        loginForm={loginForm}
        setLoginForm={setLoginForm}
        handleLogin={handleLogin}
        setIsSignupModalOpen={setIsSignupModalOpen}
        isLoading={isAuthLoading}
      />
      <SignupModal
        isOpen={isSignupModalOpen}
        onClose={() => setIsSignupModalOpen(false)}
        signupForm={signupForm}
        setSignupForm={setSignupForm}
        handleSignup={handleSignup}
        setIsLoginModalOpen={setIsLoginModalOpen}
        isLoading={isAuthLoading}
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
        isInWishlist={isInWishlist}
      />

      <ShoppingCart
        isOpen={isCartOpen}
        onClose={closeCart}
        onCheckout={handleCheckout}
      />

      {/* Floating Buttons - chỉ hiện quick actions ở trang chi tiết sản phẩm */}
      <FloatingButtons
        onMessageClick={handleChatClick}
        onShareClick={handleShareClick}
      />

      {/* Chat Modal */}
      <ChatModal
        isOpen={isChatModalOpen}
        onClose={() => setIsChatModalOpen(false)}
        productInfo={null} // Sẽ được set từ product detail page
      />
    </>
  );
};

function ProductDetailWrapper({
  addToCart,
  toggleWishlist,
  wishlistItems,
  isInWishlist,
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  console.log("🔍 ProductDetailWrapper: id from useParams =", id);

  const handleProductClick = (product) => {
    navigate(`/product/${product.id}`);
  };

  return (
    <ProductDetailPage
      productId={parseInt(id, 10)}
      addToCart={addToCart}
      toggleWishlist={toggleWishlist}
      wishlistItems={wishlistItems}
      onProductClick={handleProductClick}
    />
  );
}

export default App;
