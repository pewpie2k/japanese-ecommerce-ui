// MainHeader.jsx - Fixed Badge Positioning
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

  if (!position) return null;

  return (
    <div
      className="user-menu-portal"
      style={{
        position: "fixed",
        top: `${position.top}px`,
        right: `${position.right}px`,
        zIndex: 2000,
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
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Performance refs
  const searchTimeoutRef = useRef(null);
  const headerRef = useRef(null);

  // Calculate cart count
  const cartItemsCount =
    cartItems?.reduce((total, item) => total + (item.quantity || 1), 0) || 0;

  // Scroll handling for shrinking header
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.pageYOffset > 50;
      setIsScrolled(scrolled);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Debounced search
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

  // Search submit handler
  const handleSearchSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (searchValue.trim()) {
        navigate(`/products?search=${encodeURIComponent(searchValue.trim())}`);
        setIsSearchFocused(false);
        setSearchSuggestions([]);
        setIsMobileMenuOpen(false);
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

  return (
    <>
      <div
        className={`header-wrapper ${isScrolled ? "scrolled" : ""}`}
        ref={headerRef}
      >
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

              {/* MOBILE MENU TOGGLE */}
              <button
                className="mobile-menu-toggle md:hidden"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>

              {/* SEARCH - Hidden on mobile by default, shown in mobile menu */}
              <div
                className={`search-section ${
                  isMobileMenuOpen ? "block" : "hidden md:block"
                }`}
              >
                {location.pathname !== "/products" && (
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
                )}
              </div>
              {/* ACTIONS SECTION */}
              <div className="actions-section">
                {/* Wishlist Button */}
                <div className="action-button-container">
                  <button
                    onClick={() => setShowWishlist(true)}
                    className="action-button"
                  >
                    <Heart size={22} className="action-icon" />
                    {wishlistCount > 0 && (
                      <span className="action-badge wishlist-badge">
                        {wishlistCount > 99 ? "99+" : wishlistCount}
                      </span>
                    )}
                  </button>
                </div>

                {/* Cart Button */}
                <div className="action-button-container">
                  <button
                    onClick={openCart}
                    className="action-button cart-button"
                  >
                    <ShoppingCart size={22} className="action-icon" />
                    {cartItemsCount > 0 && (
                      <span className="action-badge cart-badge">
                        {cartItemsCount > 99 ? "99+" : cartItemsCount}
                      </span>
                    )}
                  </button>
                </div>

                {/* User Menu Button */}
                <div className="action-button-container">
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
          <nav
            className={`navigation ${
              isMobileMenuOpen ? "block" : "hidden md:block"
            }`}
          >
            <div className="container mx-auto px-4">
              <div className="nav-content">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        navigate(item.path);
                        setIsMobileMenuOpen(false);
                      }}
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

      {/* UserMenu Portal */}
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
        /* 🔥 HEADER WRAPPER - Fixed overflow issues */
        .header-wrapper {
          position: sticky;
          top: 0;
          z-index: 50;
          background-color: #ffffff;
          border-bottom: 1px solid #e5e7eb;
          transition: all 0.3s ease;
          padding-top: 10px;
          min-height: 70px;
          /* 🎯 KEY FIX: Ensure proper overflow handling */
          overflow: visible;
        }

        .header-wrapper.scrolled {
          --logo-size: 48px;
          --title-size: 24px;
          --subtitle-size: 12px;
          --padding-y: 8px;
          padding-top: 5px;
          min-height: 60px;
        }

        /* 🔥 MAIN HEADER - Fixed container */
        .main-header {
          background-color: #ffffff;
          /* 🎯 KEY FIX: Ensure container doesn't clip children */
          overflow: visible;
          position: relative;
        }

        .header-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: var(--padding-y, 16px) 0;
          min-height: 70px;
          /* 🎯 KEY FIX: Allow children to overflow */
          overflow: visible;
          position: relative;
        }

        /* LOGO SECTION - Unchanged */
        .logo-section {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          transition: transform 0.2s ease;
        }

        .logo-section:hover {
          transform: scale(1.02);
        }

        .logo-image {
          width: var(--logo-size, 64px);
          height: var(--logo-size, 64px);
          transition: all 0.3s ease;
        }

        .logo-title {
          font-family: "Otsutome", sans-serif;
          font-weight: 700;
          color: #1f2937;
          font-size: var(--title-size, 30px);
          line-height: 1.2;
          margin: 0;
          transition: font-size 0.3s ease;
        }

        .logo-subtitle {
          color: #6b7280;
          font-size: var(--subtitle-size, 14px);
          line-height: 1.2;
          margin: 0;
          transition: font-size 0.3s ease;
        }

        /* SEARCH SECTION - Unchanged */
        .search-section {
          flex: 1;
          max-width: 600px;
          margin: 0 2rem;
        }

        .search-container {
          position: relative;
          width: 100%;
        }

        .search-input {
          width: 100%;
          padding: 12px 3rem;
          border: 2px solid #e5e7eb;
          border-radius: 9999px;
          font-size: 16px;
          color: #111827;
          background: #ffffff;
          transition: all 0.2s ease;
          outline: none;
        }

        .search-input:focus {
          border-color: #ef4444;
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.08);
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #6b7280;
          transition: color 0.2s ease;
          pointer-events: none;
        }

        .search-icon.focused {
          color: #ef4444;
        }

        .search-clear {
          position: absolute;
          right: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #9ca3af;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.25rem;
          border-radius: 50%;
          transition: all 0.2s ease;
        }

        .search-clear:hover {
          color: #6b7280;
          background-color: #f3f4f6;
        }

        /* 🔥 ACTIONS SECTION - COMPLETELY REWRITTEN */
        .actions-section {
          display: flex;
          align-items: center;
          gap: 1rem;
          /* 🎯 KEY FIX: Ensure proper positioning context */
          position: relative;
          z-index: 100;
        }

        /* 🔥 ACTION BUTTON CONTAINER - New wrapper for proper positioning */
        .action-button-container {
          position: relative;
          display: inline-block;
          /* 🎯 KEY FIX: Prevent any clipping */
          overflow: visible;
        }

        /* 🔥 ACTION BUTTON - Fixed sizing and positioning */
        .action-button {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          padding: 10px;
          border-radius: 50%;
          border: 1.5px solid #e5e7eb;
          background: #ffffff;
          transition: all 0.2s ease;
          cursor: pointer;
          overflow: visible;
        }

        .action-button:hover {
          transform: scale(1.05);
          border-color: #ef4444;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.15);
        }

        .action-icon {
          color: #374151;
          transition: color 0.2s ease;
          flex-shrink: 0;
        }

        .action-button:hover .action-icon {
          color: #ef4444;
        }

        .action-button:hover .user-icon {
          color: #3b82f6;
        }

        .action-badge {
          position: absolute;
          top: -6px;
          right: -6px;
          min-width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 2px solid #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          line-height: 1;
          z-index: 200;
          pointer-events: none;
          transition: all 0.2s ease;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .cart-badge {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: #ffffff;
        }

        /* 🔥 WISHLIST BADGE - Specific styling */
        .wishlist-badge {
          background: linear-gradient(135deg, #ec4899 0%, #db2777 100%);
          color: #ffffff;
        }

        /* 🔥 BADGE ANIMATION - When count changes */
        .action-badge {
          animation: badge-appear 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        @keyframes badge-appear {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          70% {
            transform: scale(1.2);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        /* 🔥 CART BUTTON - Specific enhancements */
        .cart-button:hover {
          border-color: #ef4444;
        }

        .cart-button:hover .cart-badge {
          transform: scale(1.1);
        }

        /* NAVIGATION - Unchanged */
        .navigation {
          background: #ffffff;
          border-top: 1px solid #e5e7eb;
          z-index: 900;
        }

        .nav-content {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          padding: 12px 0;
        }

        .nav-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 8px 16px;
          border-radius: 0.5rem;
          border: none;
          cursor: pointer;
          font-size: 15px;
          font-weight: 500;
          color: #374151;
          background: #ffffff;
          transition: all 0.2s ease;
        }

        .nav-button:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .nav-button.active {
          background: #ef4444;
          color: #ffffff;
        }

        /* MOBILE MENU TOGGLE */
        .mobile-menu-toggle {
          padding: 0.5rem;
          background: none;
          border: none;
          cursor: pointer;
          color: #374151;
        }

        /* 🔥 RESPONSIVE DESIGN - Enhanced for badge visibility */
        @media (max-width: 768px) {
          .header-content {
            gap: 0.5rem;
          }

          .logo-text {
            display: none;
          }

          .search-section {
            margin: 0;
            padding: 1rem 0;
          }

          .actions-section {
            gap: 0.75rem;
          }

          /* 🎯 Mobile badge adjustments */
          .action-button {
            width: 40px;
            height: 40px;
            padding: 8px;
          }

          .action-badge {
            top: -4px;
            right: -4px;
            min-width: 18px;
            height: 18px;
            font-size: 10px;
            border-width: 1.5px;
          }

          .navigation {
            display: none;
          }

          .navigation.block {
            display: block;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: #ffffff;
            border-top: 1px solid #e5e7eb;
            z-index: 900;
          }

          .nav-content {
            flex-direction: column;
            gap: 0.5rem;
            padding: 1rem;
          }

          .nav-button {
            justify-content: flex-start;
            width: 100%;
            padding: 12px 16px;
          }
        }

        /* 🔥 ACCESSIBILITY & REDUCED MOTION */
        @media (prefers-reduced-motion: reduce) {
          .header-wrapper,
          .logo-section,
          .action-button,
          .nav-button,
          .action-badge {
            transition: none;
            animation: none;
          }
        }

        /* 🔥 HIGH DPI DISPLAYS */
        @media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
          .action-badge {
            border-width: 1px;
          }
        }

        /* 🔥 DARK MODE SUPPORT (nếu cần) */
        // @media (prefers-color-scheme: dark) {
        //   .action-badge {
        //     border-color: #1f2937;
        //     box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        //   }
        // }

        /* 🔥 FOCUS STATES cho accessibility */
        .action-button:focus-visible {
          outline: 2px solid #3b82f6;
          outline-offset: 2px;
        }

        /* 🔥 PRINT STYLES - Hide badges in print */
        @media print {
          .action-badge {
            display: none;
          }
        }
      `}</style>
    </>
  );
}

export default MainHeader;
