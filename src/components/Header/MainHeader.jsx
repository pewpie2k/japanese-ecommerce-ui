import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingCart,
  User,
  Home,
  Package,
  Info,
  MessageCircle,
  Newspaper,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Youtube,
  Menu,
  X,
} from "lucide-react";
import WishlistModal from "../Wishlist/WishlistModal";
import UserMenu from "../Auth/UserMenu";
import { productService } from "../../services";

// UserMenu Portal Component for proper positioning
const UserMenuPortal = (props) => {
  const [position, setPosition] = useState(null);

  const calculatePosition = useCallback(() => {
    const button = document.getElementById("user-menu-trigger");
    if (button) {
      const rect = button.getBoundingClientRect();
      return {
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      };
    }
    return null;
  }, []);

  useEffect(() => {
    // Calculate position immediately
    const initialPosition = calculatePosition();
    setPosition(initialPosition);

    const updatePosition = () => {
      const newPosition = calculatePosition();
      setPosition(newPosition);
    };

    window.addEventListener("scroll", updatePosition);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, [calculatePosition]);

  // Don't render until position is calculated
  if (!position) return null;

  return (
    <div
      className="user-menu-portal"
      style={{
        position: "fixed",
        top: `${position.top}px`,
        right: `${position.right}px`,
        zIndex: 999999,
      }}
    >
      <UserMenu {...props} />
    </div>
  );
};

function MainHeader({
  cartItems = [],
  wishlistItems = [],
  wishlistCount = 0,
  openCart = () => {},
  user = null,
  isUserMenuOpen = false,
  setIsUserMenuOpen = () => {},
  setIsLoginModalOpen = () => {},
  setIsSignupModalOpen = () => {},
  handleLogout = () => {},
  addToCart = () => {},
  toggleWishlist = () => {},
  onQuickView = () => {},
}) {
  const navigate = useNavigate();
  const location = useLocation();

  // State management
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showWishlist, setShowWishlist] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Performance refs
  const searchTimeoutRef = useRef(null);
  const headerRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const animationFrameRef = useRef(null);
  const isZoomedRef = useRef(false);

  // CHECK ZOOM LEVEL - Disable animations during zoom
  useEffect(() => {
    const checkZoom = () => {
      const mediaQuery = window.matchMedia("(resolution: 1dppx)");
      isZoomedRef.current = !mediaQuery.matches;
    };

    checkZoom();
    window.addEventListener("resize", checkZoom);
    return () => window.removeEventListener("resize", checkZoom);
  }, []);

  // SMOOTH SCROLL PROGRESS - No more jitter
  const updateScrollProgress = useCallback(() => {
    if (isZoomedRef.current) return; // Skip animations during zoom

    const scrollY = window.pageYOffset;
    const maxScroll = 120;
    const targetProgress = Math.min(scrollY / maxScroll, 1);

    // Smooth interpolation with higher damping
    const currentProgress = scrollProgressRef.current;
    const difference = targetProgress - currentProgress;

    // Only update if change is significant (prevents micro-jitter)
    if (Math.abs(difference) > 0.002) {
      const smoothProgress = currentProgress + difference * 0.12; // Slower interpolation
      scrollProgressRef.current = smoothProgress;

      // Use CSS custom properties for better performance
      if (headerRef.current) {
        // Smooth easing function
        const eased =
          smoothProgress < 0.5
            ? 2 * smoothProgress * smoothProgress
            : 1 - Math.pow(-2 * smoothProgress + 2, 2) / 2;

        // Batch CSS updates
        const style = headerRef.current.style;
        style.setProperty("--scroll-progress", eased.toFixed(4));
        style.setProperty("--scroll-raw", smoothProgress.toFixed(4));
      }
    }

    // Continue animation loop
    animationFrameRef.current = requestAnimationFrame(updateScrollProgress);
  }, []);

  // OPTIMIZED SCROLL SETUP
  useEffect(() => {
    let sentinelElement = null;
    let intersectionObserver = null;

    // Create sentinel for Intersection Observer
    if (!isZoomedRef.current) {
      sentinelElement = document.createElement("div");
      sentinelElement.style.cssText = `
        height: 120px;
        position: absolute;
        top: 0;
        pointer-events: none;
        opacity: 0;
      `;
      document.body.appendChild(sentinelElement);

      // Intersection Observer for major state changes
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (headerRef.current) {
            headerRef.current.classList.toggle(
              "header-scrolled",
              !entry.isIntersecting
            );
          }
        },
        {
          threshold: [0, 1],
          rootMargin: "0px 0px -120px 0px",
        }
      );

      intersectionObserver.observe(sentinelElement);

      // Start smooth animation loop
      updateScrollProgress();
    } else {
      // Fallback for zoomed browsers - static header
      if (headerRef.current) {
        const style = headerRef.current.style;
        style.setProperty("--scroll-progress", "0");
        style.setProperty("--scroll-raw", "0");
      }
    }

    return () => {
      if (intersectionObserver) {
        intersectionObserver.disconnect();
      }
      if (sentinelElement && document.body.contains(sentinelElement)) {
        document.body.removeChild(sentinelElement);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [updateScrollProgress]);

  // DEBOUNCED SEARCH - Optimized
  const handleSearchChange = useCallback(async (value) => {
    setSearchValue(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (value.trim().length >= 2) {
      setIsSearching(true);

      searchTimeoutRef.current = setTimeout(async () => {
        try {
          const response = await productService.searchProducts(value.trim(), {
            pageSize: 5,
          });
          setSearchSuggestions(response.products || []);
        } catch (error) {
          console.error("Search error:", error);
          setSearchSuggestions([]);
        } finally {
          setIsSearching(false);
        }
      }, 300);
    } else {
      setSearchSuggestions([]);
      setIsSearching(false);
    }
  }, []);

  // SEARCH SUBMIT HANDLER
  const handleSearchSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (searchValue.trim()) {
        navigate(`/products?search=${encodeURIComponent(searchValue.trim())}`);
        setIsSearchFocused(false);
        setSearchSuggestions([]);
      }
    },
    [searchValue, navigate]
  );

  // Navigation items
  const navigationItems = [
    { id: "home", name: "Trang chủ", icon: Home, path: "/" },
    { id: "products", name: "Sản phẩm", icon: Package, path: "/products" },
    { id: "about", name: "Giới thiệu", icon: Info, path: "/about" },
    { id: "contact", name: "Liên hệ", icon: MessageCircle, path: "/contact" },
    { id: "news", name: "Tin tức", icon: Newspaper, path: "/news" },
  ];

  const cartItemsCount = cartItems?.length || 0;

  return (
    <>
      <div className="header-wrapper" ref={headerRef}>
        {/* TOP BAR */}
        <div className="top-bar">
          <div className="container mx-auto px-4 py-2">
            <div className="flex justify-between items-center text-sm text-white">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2 hover:text-red-200 transition-colors">
                  <Phone size={14} />
                  <span>1900-1234</span>
                </div>
                <div className="hidden md:flex items-center space-x-2 hover:text-red-200 transition-colors">
                  <Mail size={14} />
                  <span>info@sakurahome.vn</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <a
                  href="https://www.facebook.com/nguyen.thanh.at.688733/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-red-200 transition-all duration-200 hover:scale-110"
                >
                  <Facebook size={16} />
                </a>
                <Instagram
                  size={16}
                  className="hover:text-red-200 transition-all duration-200 hover:scale-110"
                />
                <Youtube
                  size={16}
                  className="hover:text-red-200 transition-all duration-200 hover:scale-110"
                />
              </div>
            </div>
          </div>
        </div>

        {/* MAIN HEADER */}
        <header className="main-header">
          <div className="container mx-auto px-4">
            <div className="header-content">
              {/* LOGO */}
              <div className="logo-section" onClick={() => navigate("/")}>
                <div className="logo-image">
                  <img
                    src="/assets/sakura-home.svg"
                    alt="Sakura Home"
                    style={{ width: "100%", height: "100%" }}
                  />
                </div>
                <div className="logo-text">
                  <h1 className="logo-title">Sakura Home</h1>
                  <p className="logo-subtitle">Đồ Nhật Chính Hãng</p>
                </div>
              </div>

              {/* SEARCH */}
              {location.pathname !== "/products" && (
                <div className="search-section">
                  <div className="search-container">
                    <input
                      type="text"
                      placeholder="Tìm kiếm sản phẩm..."
                      value={searchValue}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      onFocus={() => setIsSearchFocused(true)}
                      onBlur={() =>
                        setTimeout(() => setIsSearchFocused(false), 200)
                      }
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleSearchSubmit(e)
                      }
                      className="search-input"
                    />
                    <Search
                      size={20}
                      className={`search-icon ${
                        isSearchFocused ? "focused" : ""
                      }`}
                    />
                    {searchValue && (
                      <button
                        onClick={() => setSearchValue("")}
                        className="search-clear"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* ACTION BUTTONS */}
              <div className="actions-section">
                {/* Wishlist */}
                <div className="action-button-wrapper">
                  <button
                    onClick={() => setShowWishlist(true)}
                    className="action-button"
                  >
                    <Heart size={22} className="action-icon" />
                    {wishlistCount > 0 && (
                      <span className="badge">{wishlistCount}</span>
                    )}
                  </button>
                </div>

                {/* Cart */}
                <button onClick={openCart} className="action-button">
                  <ShoppingCart size={22} className="action-icon" />
                  {cartItems.length > 0 && (
                    <span className="badge">{cartItems.length}</span>
                  )}
                </button>

                {/* User Menu - Button only with portal approach */}
                <div className="action-button-wrapper">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="action-button"
                    id="user-menu-trigger"
                  >
                    <User size={22} className="action-icon user-icon" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* NAVIGATION */}
          <nav className="navigation">
            <div className="container mx-auto px-4">
              <div className="nav-content">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <button
                      key={item.id}
                      onClick={() => navigate(item.path)}
                      className={`nav-button ${isActive ? "active" : ""}`}
                    >
                      <Icon size={18} />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>
        </header>
      </div>

      {/* UserMenu Portal - Positioned below user button */}
      {isUserMenuOpen && (
        <UserMenuPortal
          isOpen={isUserMenuOpen}
          user={user}
          onClose={() => setIsUserMenuOpen(false)}
          setIsLoginModalOpen={setIsLoginModalOpen}
          setIsSignupModalOpen={setIsSignupModalOpen}
          handleLogout={handleLogout}
        />
      )}

      {/* Wishlist Modal */}
      <WishlistModal
        isOpen={showWishlist}
        onClose={() => setShowWishlist(false)}
        wishlistItems={wishlistItems}
        addToCart={addToCart}
        removeFromWishlist={toggleWishlist}
        onQuickView={onQuickView}
      />

      <style jsx>{`
        /* ROOT CSS VARIABLES - The key to smooth animations */
        .header-wrapper {
          --scroll-progress: 0;
          --scroll-raw: 0;

          /* Pre-calculated values using CSS calc() - No JS calculations needed */
          --top-height: calc(44px * (1 - var(--scroll-progress)));
          --top-opacity: calc(1 - var(--scroll-progress));
          --main-opacity: calc(
            0.88 + (1 - 0.88) * (1 - var(--scroll-progress) * 0.25)
          );
          --blur-amount: calc(var(--scroll-progress) * 10px);
          --logo-size: calc(64px - var(--scroll-progress) * 10px);
          --title-size: calc(30px - var(--scroll-progress) * 4px);
          --subtitle-size: calc(14px - var(--scroll-progress) * 2px);
          --padding-y: calc(16px - var(--scroll-progress) * 3px);
          --shadow-offset: calc(2px + var(--scroll-progress) * 5px);
          --shadow-blur: calc(8px + var(--scroll-progress) * 12px);
          --shadow-opacity: calc(0.08 + var(--scroll-progress) * 0.1);

          position: sticky;
          top: 0;
          z-index: 50;

          /* CRITICAL: Force hardware acceleration */
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          will-change: auto; /* Only when needed */

          /* Containment for performance */
          contain: layout style paint;
        }

        /* TOP BAR - Pure CSS transitions, no JavaScript */
        .top-bar {
          height: var(--top-height);
          opacity: var(--top-opacity);
          overflow: hidden;
          background: linear-gradient(135deg, #ef4444, #dc2626);

          /* CRITICAL: No transition property - uses CSS variables */
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          contain: layout style paint;
        }

        /* MAIN HEADER - Glass effect with hardware acceleration */
        .main-header {
          background-color: rgba(255, 255, 255, var(--main-opacity));

          /* Optimized backdrop filters */
          backdrop-filter: blur(var(--blur-amount)) saturate(1.05);
          -webkit-backdrop-filter: blur(var(--blur-amount)) saturate(1.05);

          box-shadow: 0 var(--shadow-offset) var(--shadow-blur)
            rgba(0, 0, 0, var(--shadow-opacity));

          border-bottom: 1px solid rgba(229, 231, 235, 0.5);

          /* CRITICAL: Hardware acceleration */
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          contain: layout style paint;

          /* Prevent subpixel rendering issues */
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .header-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: var(--padding-y) 0;

          /* CRITICAL: Prevent layout shifts */
          min-height: 80px;
          contain: layout;
        }

        /* LOGO SECTION - Smooth scaling without flicker */
        .logo-section {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          flex-shrink: 0;

          /* Smooth hover effect */
          transition: transform 0.15s cubic-bezier(0.4, 0, 0.2, 1);
          transform: translate3d(0, 0, 0);
        }

        .logo-section:hover {
          transform: scale(1.02) translate3d(0, 0, 0);
        }

        .logo-image {
          width: var(--logo-size);
          height: var(--logo-size);

          /* CRITICAL: Prevent image scaling flicker */
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          contain: layout;
        }

        .logo-title {
          font-family: "Otsutome", sans-serif;
          font-weight: 700;
          color: #1f2937;
          font-size: var(--title-size);
          line-height: 1.2;
          margin: 0;

          /* Prevent font rendering flicker */
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          contain: layout;
        }

        .logo-subtitle {
          color: #6b7280;
          font-size: var(--subtitle-size);
          line-height: 1.2;
          margin: 0;
          opacity: calc(0.75 + 0.25 * (1 - var(--scroll-progress)));

          /* Prevent font rendering flicker */
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          contain: layout;
        }

        /* SEARCH SECTION - Responsive scaling */
        .search-section {
          flex: 1;
          max-width: calc(600px - var(--scroll-progress) * 150px);
          margin: 0 calc(2rem - var(--scroll-progress) * 0.5rem);
          contain: layout;
        }

        .search-container {
          position: relative;
          width: 100%;
          contain: layout;
        }

        .search-input {
          width: 100%;
          padding: calc(12px - var(--scroll-progress) * 2px) 3rem
            calc(12px - var(--scroll-progress) * 2px) 3rem;

          border: 2px solid #e5e7eb;
          border-radius: 9999px;

          font-size: calc(16px - var(--scroll-progress) * 1px);
          color: #111827;

          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(6px);

          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          outline: none;

          /* Prevent input flicker */
          transform: translate3d(0, 0, 0);
          contain: layout;
        }

        .search-input:focus {
          border-color: #ef4444;
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.08);
          background: rgba(255, 255, 255, 1);
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%) translate3d(0, 0, 0);
          color: #6b7280;
          transition: color 0.2s ease;
          pointer-events: none;
          contain: layout;
        }

        .search-icon.focused {
          color: #ef4444;
        }

        .search-clear {
          position: absolute;
          right: 1rem;
          top: 50%;
          transform: translateY(-50%) translate3d(0, 0, 0);
          color: #9ca3af;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.25rem;
          border-radius: 50%;
          transition: all 0.15s ease;
          contain: layout;
        }

        .search-clear:hover {
          color: #6b7280;
          background-color: rgba(243, 244, 246, 0.8);
          transform: translateY(-50%) scale(1.1) translate3d(0, 0, 0);
        }

        /* ACTIONS SECTION - Optimized buttons */
        .actions-section {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-shrink: 0;
          contain: layout;
        }

        /* USER MENU PORTAL - Positioned dynamically */
        .user-menu-portal {
          /* Position set dynamically via inline styles */
          pointer-events: auto; /* Allow clicks */
          z-index: 999999;
        }

        /* FIX: Special container for UserMenu with highest z-index */
        .user-menu-container {
          position: relative;
          z-index: 99999; /* Extremely high z-index to ensure visibility */
          /* Remove contain to allow overflow */
        }

        .action-button-wrapper {
          position: relative;
          contain: layout;
        }

        .action-button {
          position: relative;
          padding: 0.75rem;
          border-radius: 50%;
          border: 1.5px solid rgba(255, 255, 255, 0.4);

          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(8px);

          transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;

          /* CRITICAL: Hardware acceleration for buttons */
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          contain: layout style;
        }

        .action-button:hover {
          transform: scale(1.05) translate3d(0, 0, 0);
          background: rgba(243, 244, 246, 0.96);
          border-color: rgba(239, 68, 68, 0.2);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
        }

        .action-icon {
          color: #374151;
          transition: all 0.15s ease;
          transform: translate3d(0, 0, 0);
        }

        .action-button:hover .action-icon {
          color: #ef4444;
          transform: scale(1.1) translate3d(0, 0, 0);
        }

        .action-button:hover .user-icon {
          color: #3b82f6;
        }

        .badge {
          position: absolute;
          top: -3px;
          right: -3px;

          width: 22px !important;
          height: 22px !important;
          min-width: 22px !important;
          min-height: 22px !important;
          max-width: 22px !important;
          max-height: 22px !important;

          border-radius: 50% !important;
          border: 2px solid white;

          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          flex-shrink: 0 !important;

          font-size: 12px !important;
          font-weight: 600;
          line-height: 1 !important;
          text-align: center !important;

          padding: 0 !important;
          margin: 0 !important;
          box-sizing: border-box !important;

          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          box-shadow: 0 2px 6px rgba(239, 68, 68, 0.3);

          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          contain: layout style;
        }

        /* NAVIGATION - Lower z-index to not interfere with UserMenu */
        .navigation {
          background: rgba(255, 255, 255, calc(var(--main-opacity) * 0.98));
          backdrop-filter: blur(calc(var(--blur-amount) + 3px)) saturate(1.02);
          -webkit-backdrop-filter: blur(calc(var(--blur-amount) + 3px))
            saturate(1.02);

          border-top: 1px solid rgba(229, 231, 235, 0.5);
          contain: layout style paint;

          /* FIX: Lower z-index relative to header */
          position: relative;
          z-index: -1;
        }

        .nav-content {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          padding: calc(12px - var(--scroll-progress) * 2px) 0;
          contain: layout;
        }

        .nav-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;

          padding: calc(8px - var(--scroll-progress) * 1px)
            calc(16px - var(--scroll-progress) * 2px);

          border-radius: 0.5rem;
          border: none;
          cursor: pointer;

          font-size: calc(15px - var(--scroll-progress) * 1px);
          font-weight: 500;
          color: #374151;
          line-height: 1.2;

          background: rgba(255, 255, 255, 0.6);
          backdrop-filter: blur(4px);

          transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);

          /* CRITICAL: Hardware acceleration */
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          contain: layout style;
        }

        .nav-button:hover {
          background: rgba(243, 244, 246, 0.85);
          color: #111827;
          transform: scale(1.03) translate3d(0, 0, 0);
        }

        .nav-button.active {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          box-shadow: 0 3px 10px rgba(239, 68, 68, 0.25);
        }

        .nav-button:active {
          transform: scale(0.97) translate3d(0, 0, 0);
        }

        /* RESPONSIVE DESIGN */
        @media (max-width: 768px) {
          .search-section {
            display: none;
          }

          .header-content {
            gap: 0.5rem;
          }

          .logo-text {
            display: none;
          }

          .actions-section {
            gap: 0.5rem;
          }

          .nav-content {
            gap: 0.5rem;
            flex-wrap: nowrap;
            overflow-x: auto;
            scroll-behavior: smooth;
            -webkit-overflow-scrolling: touch;
          }

          .nav-button span {
            display: none;
          }

          .nav-button {
            padding: 0.6rem;
            border-radius: 50%;
            flex-shrink: 0;
          }
        }

        /* ACCESSIBILITY */
        @media (prefers-reduced-motion: reduce) {
          .header-wrapper * {
            transition: none !important;
            animation: none !important;
          }

          .header-wrapper {
            --scroll-progress: 0 !important;
          }
        }

        /* ZOOM HANDLING - Prevents flicker during browser zoom */
        @media (min-resolution: 1.1dppx) {
          .header-wrapper {
            --scroll-progress: 0 !important;
            --blur-amount: 8px !important;
          }

          .top-bar {
            height: 44px !important;
            opacity: 1 !important;
          }

          .main-header {
            background-color: rgba(255, 255, 255, 0.95) !important;
          }
        }

        /* HIGH DPI DISPLAYS */
        @media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
          .header-wrapper {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
        }

        /* PRINT STYLES */
        @media print {
          .header-wrapper {
            position: relative !important;
            --scroll-progress: 0 !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
          }
        }
      `}</style>
    </>
  );
}

export default MainHeader;
