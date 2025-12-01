// App.jsx - Performance Optimized Version
import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  Suspense,
} from "react";
import "./styles/styles.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useParams,
  useNavigate,
} from "react-router-dom";

// Lazy load heavy components
const ProductDetailPage = React.lazy(() =>
  import("./components/Product/ProductDetailPage")
);
const CheckoutPage = React.lazy(() => import("./pages/CheckoutPage"));
const AdminRouter = React.lazy(() => import("./admin/AdminRouter"));

// Static imports for frequently used components
import Header from "./components/Header/MainHeader";
import { Footer } from "./components/Layout";
import { Home, ProductsPage, UserProfile, About } from "./pages";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import { LoginModal, SignupModal, ForgotPasswordModal } from "./components/Auth";
import { userService } from "./services/userService";
import { QuickViewProduct } from "./components/Product";
// import ProductFiltersDemo from "./examples/ProductFiltersDemo.jsx"; // ❌ Removed - examples moved to docs/
import { NotificationBar } from "./components/Common";
import ScrollToTop from "./components/Common/ScrollToTop";
import FloatingButtons from "./components/Common/FloatingButtons";
import ChatModal from "./components/Common/ChatModal";
import { ShoppingCart } from "./components/Cart";
import { CartProvider } from "./contexts/CartContext";
import {
  AuthProvider,
  useAuth as useAuthContext,
} from "./contexts/AuthContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import { productService } from "./services";
import { SignalRProvider } from "./contexts/SignalRContext";
import { useCart } from "./hooks/useCart";
import { useWishlist } from "./hooks/useWishlist";
import { useNotifications } from "./hooks/useNotifications";

const initialUIState = {
  isMenuOpen: false,
  selectedCategory: "all",
  isUserMenuOpen: false,
  isLoginModalOpen: false,
  isSignupModalOpen: false,
  isForgotPasswordModalOpen: false,
  isQuickViewOpen: false,
  isChatModalOpen: false,
  chatProduct: null,
  showLoginVerificationPopup: false,
  loginVerifyEmail: "",
};

const initialFormState = {
  login: { email: "", password: "" },
  signup: {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  },
};

const initialQuickViewState = {
  product: null,
  quantity: 1,
};

const useUIState = () => {
  const [uiState, setUIState] = useState(initialUIState);
  const [formState, setFormState] = useState(initialFormState);
  const [quickViewState, setQuickViewState] = useState(initialQuickViewState);

  const updateUI = useCallback((updates) => {
    setUIState((prev) => ({ ...prev, ...updates }));
  }, []);

  const updateForm = useCallback((formType, updates) => {
    setFormState((prev) => ({
      ...prev,
      [formType]: { ...prev[formType], ...updates },
    }));
  }, []);

  const updateQuickView = useCallback((updates) => {
    setQuickViewState((prev) => ({ ...prev, ...updates }));
  }, []);

  return {
    uiState,
    formState,
    quickViewState,
    updateUI,
    updateForm,
    updateQuickView,
  };
};

// LOCAL NOTIFICATION HOOK - DEPRECATED (keeping for backward compatibility)
// Use NotificationContext instead
const useLocalNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((type, title, message) => {
    const newNotification = {
      id: Date.now() + Math.random(),
      type,
      title,
      message,
    };

    setNotifications((prev) => {
      // Check for recent duplicates
      const recentDuplicate = prev.find(
        (n) =>
          n.message === message &&
          n.type === type &&
          newNotification.id - n.id < 1000
      );

      if (recentDuplicate) return prev;

      return [...prev, newNotification];
    });

    // Auto-remove after 5 seconds
    setTimeout(() => {
      setNotifications((prev) =>
        prev.filter((n) => n.id !== newNotification.id)
      );
    }, 5000);
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return { notifications, addNotification, removeNotification };
};

// 🎯 OPTIMIZATION 4: Memoized components
const MemoizedHeader = React.memo(Header);
const MemoizedFooter = React.memo(Footer);
const MemoizedFloatingButtons = React.memo(FloatingButtons);

// 🎯 OPTIMIZATION 5: Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
);

const App = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              {/* Admin Routes - Separate providers with admin token */}
              <Route
                path="/admin/*"
                element={
                  <SignalRProvider userType="admin">
                    <NotificationProvider userType="admin">
                      <AdminRouter />
                    </NotificationProvider>
                  </SignalRProvider>
                }
              />

              {/* Customer Routes - Separate providers with customer token */}
              <Route
                path="/*"
                element={
                  <SignalRProvider userType="customer">
                    <NotificationProvider userType="customer">
                      <AppContent />
                    </NotificationProvider>
                  </SignalRProvider>
                }
              />
            </Routes>
          </Suspense>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
};

const AppContent = () => {
  const { user, login, register, logout, isAuthLoading } = useAuthContext();
  const {
    cartItems,
    isCartOpen,
    addToCart: addToCartContext,
    openCart,
    closeCart,
    loadCart,
    mergeGuestCart,
  } = useCart();

  const {
    wishlistItems,
    wishlistCount,
    toggleWishlist,
    isInWishlist,
    loadWishlist,
  } = useWishlist();

  // 🎯 NEW: Use global NotificationContext instead of local state
  const { showToast, dismissToast, toastNotifications } = useNotifications();

  const navigate = useNavigate();

  // 🎯 OPTIMIZATION 6: Use custom hooks instead of multiple useState
  // Local notifications removed - using NotificationContext
  const {
    uiState,
    formState,
    quickViewState,
    updateUI,
    updateForm,
    updateQuickView,
  } = useUIState();

  // Wrapper function for backward compatibility
  const addNotification = useCallback(
    (type, title, message) => {
      showToast({ type, title, message });
    },
    [showToast]
  );

  // 🎯 OPTIMIZATION 7: Memoized reload function
  const reloadUserData = useCallback(async () => {
    try {
      console.log("🔄 Starting reload process");

      // Run operations in parallel instead of sequential
      const operations = [];

      if (mergeGuestCart) {
        operations.push(
          mergeGuestCart().catch((error) => {
            console.warn("⚠️ Guest cart merge failed:", error);
            return null;
          })
        );
      }

      if (loadCart) {
        operations.push(
          loadCart().catch((error) => {
            console.warn("⚠️ Cart loading failed:", error);
            return null;
          })
        );
      }

      if (loadWishlist) {
        operations.push(
          loadWishlist().catch((error) => {
            console.warn("⚠️ Wishlist loading failed:", error);
            return null;
          })
        );
      }

      // Wait for all operations to complete
      await Promise.allSettled(operations);
      console.log("✅ Reload process completed");
    } catch (error) {
      console.error("❌ Error during reload:", error);
    }
  }, [mergeGuestCart, loadCart, loadWishlist]);

  const addToCart = useCallback(
    async (product) => {
      try {
        if (import.meta.env.DEV) {
          console.log("🛒 Adding to cart:", product.name);
        }

        const result = await addToCartContext(product);

        if (result?.success) {
          addNotification(
            "success",
            "Thành công!",
            `Đã thêm ${product.name} vào giỏ hàng`
          );
        } else {
          addNotification(
            "error",
            "Lỗi!",
            result?.message || "Không thể thêm sản phẩm"
          );
        }
      } catch (error) {
        console.error("🛒 Add to cart error:", error);
        addNotification(
          "error",
          "Lỗi!",
          "Không thể thêm sản phẩm vào giỏ hàng"
        );
      }
    },
    [addToCartContext, addNotification]
  );

  // 🎯 OPTIMIZATION 9: Memoized auth handlers
  const handleLogin = useCallback(
    async (e) => {
      e.preventDefault();

      const { email, password } = formState.login;
      if (!email || !password) {
        addNotification("error", "Lỗi!", "Vui lòng điền đầy đủ thông tin");
        return;
      }

      try {
        console.log("🔍 Starting login process");
        const response = await login({ email, password });

        if (response?.success) {
          updateUI({ isLoginModalOpen: false });
          updateForm("login", { email: "", password: "" });

          addNotification(
            "success",
            "Đăng nhập thành công!",
            `Chào mừng ${response.user?.name || "bạn"}!`
          );

          // Reload user data after successful login
          await reloadUserData();

          // Handle redirect
          const urlParams = new URLSearchParams(window.location.search);
          const redirect = urlParams.get("redirect");
          if (redirect === "/checkout") {
            setTimeout(() => navigate("/checkout"), 500);
          }
        } else {
          // Check if error is due to unverified email
          const errorMessage = response?.message || "Thông tin đăng nhập không chính xác";
          if (errorMessage.includes("chưa xác thực email") || errorMessage.includes("Email chưa được xác thực")) {
            // Show verification popup instead of just error notification
            updateUI({ 
              showLoginVerificationPopup: true,
              loginVerifyEmail: formState.login.email 
            });
          } else {
            addNotification(
              "error",
              "Đăng nhập thất bại",
              errorMessage
            );
          }
        }
      } catch (error) {
        console.error("🔴 Login error:", error);
        addNotification(
          "error",
          "Lỗi đăng nhập",
          "Không thể kết nối đến server"
        );
      }
    },
    [
      formState.login,
      login,
      addNotification,
      updateUI,
      updateForm,
      reloadUserData,
      navigate,
    ]
  );

  // Handler for resending verification email from login
  const handleLoginResendVerification = useCallback(
    async () => {
      const email = uiState.loginVerifyEmail;
      console.log("🔄 Resending verification for email:", email);
      if (!email) {
        console.error("❌ No email found in loginVerifyEmail state");
        return;
      }
      
      try {
        const response = await userService.resendEmailVerification(email);
        console.log("📧 Resend response:", response);
        
        if (response && response.success) {
          addNotification(
            "success",
            "Email đã gửi!",
            response.message || "Vui lòng kiểm tra hộp thư email của bạn"
          );
          // Close popup after successful send
          updateUI({ showLoginVerificationPopup: false, loginVerifyEmail: "" });
        } else {
          // Backend returned 200 but success: false
          console.warn("⚠️ Backend returned success: false", response);
          addNotification(
            "error",
            "Không thể gửi email",
            response?.message || "Vui lòng thử lại sau"
          );
        }
      } catch (error) {
        console.error("❌ Resend verification error:", error);
        console.error("Error response:", error.response);
        addNotification(
          "error",
          "Lỗi",
          error.response?.data?.message || error.response?.data?.title || "Không thể gửi email xác thực"
        );
      }
    },
    [uiState.loginVerifyEmail, addNotification, updateUI]
  );

  const handleSignup = useCallback(
    async (e) => {
      e.preventDefault();

      const { firstName, lastName, email, password, confirmPassword } =
        formState.signup;

      if (!firstName || !lastName || !email || !password) {
        addNotification("error", "Lỗi!", "Vui lòng điền đầy đủ thông tin");
        return;
      }

      if (password !== confirmPassword) {
        addNotification("error", "Lỗi!", "Mật khẩu không khớp");
        return;
      }

      try {
        const response = await register({
          firstName,
          lastName,
          email,
          password,
          confirmPassword,
        });

        if (response?.success) {
          updateForm("signup", {
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            confirmPassword: "",
          });

          // ⚠️ Kiểm tra xem có cần xác thực email không
          if (response.requireEmailVerification) {
            // KHÔNG đóng modal, KHÔNG reload user, KHÔNG đăng nhập
            // SignupModal sẽ tự động hiện popup xác thực email
            addNotification(
              "info",
              "Xác thực email",
              "Vui lòng kiểm tra email và xác thực tài khoản"
            );
            return response; // Trả về response để SignupModal xử lý
          }

          // Nếu đã xác thực (trường hợp đặc biệt), mới đóng modal và đăng nhập
          updateUI({ isSignupModalOpen: false });

          addNotification(
            "success",
            "Đăng ký thành công!",
            `Chào mừng ${response.user?.name || "bạn"}!`
          );

          await reloadUserData();

          const urlParams = new URLSearchParams(window.location.search);
          const redirect = urlParams.get("redirect");
          if (redirect === "/checkout") {
            setTimeout(() => navigate("/checkout"), 500);
          }
        } else {
          addNotification(
            "error",
            "Đăng ký thất bại",
            response?.message || "Không thể tạo tài khoản"
          );
        }
        
        return response;
      } catch (error) {
        console.error("Signup error:", error);
        addNotification("error", "Lỗi đăng ký", "Không thể kết nối đến server");
      }
    },
    [
      formState.signup,
      register,
      addNotification,
      updateUI,
      updateForm,
      reloadUserData,
      navigate,
    ]
  );

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      updateUI({ isUserMenuOpen: false });

      // Reload data after logout
      await Promise.allSettled([loadCart?.(), loadWishlist?.()]);

      addNotification("info", "Hẹn gặp lại!", "Đã đăng xuất thành công");

      if (window.location.pathname === "/checkout") {
        navigate("/");
      }
    } catch (error) {
      console.error("Logout error:", error);
      addNotification("info", "Hẹn gặp lại!", "Đã đăng xuất thành công");

      if (window.location.pathname === "/checkout") {
        navigate("/");
      }
    }
  }, [logout, updateUI, loadCart, loadWishlist, addNotification, navigate]);

  // 🎯 OPTIMIZATION 10: Memoized handlers
  const handleQuickView = useCallback(
    (product) => {
      updateQuickView({ product, quantity: 1 });
      updateUI({ isQuickViewOpen: true });
    },
    [updateQuickView, updateUI]
  );

  const handleCheckout = useCallback(() => {
    if (!user) {
      addNotification(
        "warning",
        "Cần đăng nhập",
        "Vui lòng đăng nhập để tiếp tục thanh toán"
      );
      updateUI({ isLoginModalOpen: true });
      return;
    }

    closeCart();
    navigate("/checkout");
    addNotification(
      "info",
      "Chuyển đến trang thanh toán",
      "Đang chuyển hướng..."
    );
  }, [user, addNotification, updateUI, closeCart, navigate]);

  const handleChatClick = useCallback(async () => {
    // If current page is a product detail, try to fetch product info and pass to chat modal
    try {
      const path = window.location.pathname || "";
      const m = path.match(/\/product\/(\d+)/);
      if (m && m[1]) {
        const id = parseInt(m[1], 10);
        try {
            console.debug("handleChatClick: Fetching product by ID:", id);
            const resp = await productService.getProductById(id);
            console.debug("handleChatClick: productService.getProductById response:", resp);
            const prod = resp && (resp.product || resp.data) ? (resp.product || resp.data) : null;
          const image = prod?.mainImage || prod?.image || (prod?.images && prod.images[0]) || null;
          const price = prod?.price ?? null;
          updateUI({
            isChatModalOpen: true,
            chatProduct: prod
              ? { id: prod.id, name: prod.name, url: window.location.href, image, price }
              : null,
          });
          return;
        } catch (err) {
          // fallback to opening without product info
          console.debug("Could not fetch product for chat popup:", err);
        }
      }
    } catch (err) {
      console.debug("handleChatClick error:", err);
    }

    updateUI({ isChatModalOpen: true, chatProduct: null });
  }, [updateUI]);

  // Listen to global event 'openChatModal' as a fallback (FloatingButtons may dispatch this)
  useEffect(() => {
    const handler = (e) => {
      try {
        console.debug("openChatModal event received");
        handleChatClick();
      } catch (err) {
        console.debug("openChatModal handler error:", err);
      }
    };
    window.addEventListener("openChatModal", handler);
    return () => window.removeEventListener("openChatModal", handler);
  }, [handleChatClick]);

  const handleShareClick = useCallback(async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "sakukoHome - Cửa hàng nội thất",
          text: "Khám phá những sản phẩm nội thất tuyệt vời tại sakukoHome!",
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
  }, [addNotification]);

  // 🎯 OPTIMIZATION 11: Memoize props objects to prevent unnecessary re-renders
  const headerProps = useMemo(
    () => ({
      isMenuOpen: uiState.isMenuOpen,
      setIsMenuOpen: (value) => updateUI({ isMenuOpen: value }),
      selectedCategory: uiState.selectedCategory,
      setSelectedCategory: (value) => updateUI({ selectedCategory: value }),
      cartItems,
      wishlistItems,
      wishlistCount,
      user,
      isUserMenuOpen: uiState.isUserMenuOpen,
      setIsUserMenuOpen: (value) => updateUI({ isUserMenuOpen: value }),
      setIsLoginModalOpen: (value) => updateUI({ isLoginModalOpen: value }),
      setIsSignupModalOpen: (value) => updateUI({ isSignupModalOpen: value }),
      handleLogout,
      openCart,
      addToCart,
      onQuickView: handleQuickView,
    }),
    [
      uiState.isMenuOpen,
      uiState.selectedCategory,
      uiState.isUserMenuOpen,
      cartItems,
      wishlistItems,
      wishlistCount,
      user,
      updateUI,
      handleLogout,
      openCart,
      addToCart,
      handleQuickView,
    ]
  );

  const commonPageProps = useMemo(
    () => ({
      addToCart,
      toggleWishlist,
      wishlistItems,
      isInWishlist,
      onQuickView: handleQuickView,
      onNotification: addNotification,
    }),
    [
      addToCart,
      toggleWishlist,
      wishlistItems,
      isInWishlist,
      handleQuickView,
      addNotification,
    ]
  );

  return (
    <>
      <NotificationBar
        notifications={toastNotifications}
        onClose={dismissToast}
      />

      <MemoizedHeader {...headerProps} />

      <div className="pt-0">
        <ScrollToTop />
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/" element={<Home {...commonPageProps} />} />
            <Route
              path="/products"
              element={
                <ProductsPage
                  {...commonPageProps}
                  selectedCategory={uiState.selectedCategory}
                  setSelectedCategory={(value) =>
                    updateUI({ selectedCategory: value })
                  }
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
                  user={user}
                />
              }
            />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/about" element={<About />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            {/* <Route path="/demo/filters" element={<ProductFiltersDemo />} /> */}
          </Routes>
        </Suspense>
      </div>

      <MemoizedFooter />

      {/* 🎯 OPTIMIZATION 12: Conditional rendering for modals */}
      {uiState.isLoginModalOpen && (
        <LoginModal
          isOpen={uiState.isLoginModalOpen}
          onClose={() => updateUI({ isLoginModalOpen: false })}
          loginForm={formState.login}
          setLoginForm={(updates) => updateForm("login", updates)}
          handleLogin={handleLogin}
          setIsSignupModalOpen={(value) =>
            updateUI({ isSignupModalOpen: value })
          }
          isLoading={isAuthLoading}
          showVerificationPopup={uiState.showLoginVerificationPopup}
          verifyEmail={uiState.loginVerifyEmail}
          onResendVerification={handleLoginResendVerification}
          onCloseVerificationPopup={() =>
            updateUI({ showLoginVerificationPopup: false, loginVerifyEmail: "" })
          }
          onForgotPassword={() => {
            updateUI({ isLoginModalOpen: false, isForgotPasswordModalOpen: true });
          }}
        />
      )}

      {uiState.isSignupModalOpen && (
        <SignupModal
          isOpen={uiState.isSignupModalOpen}
          onClose={() => updateUI({ isSignupModalOpen: false })}
          signupForm={formState.signup}
          setSignupForm={(updates) => updateForm("signup", updates)}
          handleSignup={handleSignup}
          setIsLoginModalOpen={(value) => updateUI({ isLoginModalOpen: value })}
          isLoading={isAuthLoading}
        />
      )}

      {uiState.isForgotPasswordModalOpen && (
        <ForgotPasswordModal
          isOpen={uiState.isForgotPasswordModalOpen}
          onClose={() => updateUI({ isForgotPasswordModalOpen: false })}
          onSuccess={() => {
            addNotification(
              "success",
              "Đặt lại mật khẩu thành công!",
              "Bạn có thể đăng nhập với mật khẩu mới"
            );
            updateUI({ isForgotPasswordModalOpen: false, isLoginModalOpen: true });
          }}
        />
      )}

      {uiState.isQuickViewOpen && (
        <QuickViewProduct
          isOpen={uiState.isQuickViewOpen}
          onClose={() => updateUI({ isQuickViewOpen: false })}
          product={quickViewState.product}
          quantity={quickViewState.quantity}
          setQuantity={(value) => updateQuickView({ quantity: value })}
          addToCart={addToCart}
          toggleWishlist={toggleWishlist}
          wishlistItems={wishlistItems}
          isInWishlist={isInWishlist}
        />
      )}

      <ShoppingCart
        isOpen={isCartOpen}
        onClose={closeCart}
        onCheckout={handleCheckout}
      />

      <MemoizedFloatingButtons
        onMessageClick={handleChatClick}
        onShareClick={handleShareClick}
      />

      {uiState.isChatModalOpen && (
        <ChatModal
          isOpen={uiState.isChatModalOpen}
          onClose={() => updateUI({ isChatModalOpen: false, chatProduct: null })}
          productInfo={uiState.chatProduct}
        />
      )}
    </>
  );
};

const ProductDetailWrapper = React.memo(
  ({ addToCart, toggleWishlist, wishlistItems, isInWishlist, user }) => {
    const { id } = useParams();
    const navigate = useNavigate();

    const handleProductClick = useCallback(
      (product) => {
        navigate(`/product/${product.id}`);
      },
      [navigate]
    );

    return (
      <Suspense fallback={<LoadingFallback />}>
        <ProductDetailPage
          productId={parseInt(id, 10)}
          addToCart={addToCart}
          toggleWishlist={toggleWishlist}
          wishlistItems={wishlistItems}
          onProductClick={handleProductClick}
          currentUser={user}
        />
      </Suspense>
    );
  }
);

ProductDetailWrapper.displayName = "ProductDetailWrapper";

export default App;