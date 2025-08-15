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

  // Debug props (reduced frequency)
  if (import.meta.env.DEV && Math.random() < 0.02) {
    console.log("🔍 MainHeader wishlist debug:", {
      wishlistItems: wishlistItems?.length || 0,
      wishlistCount,
      cartItems: cartItems?.length || 0,
    });
  }

  const [scrollProgress, setScrollProgress] = useState(0);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showWishlist, setShowWishlist] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Refs for smooth scroll handling
  const ticking = useRef(false);
  const searchTimeoutRef = useRef(null);
  const lastScrollY = useRef(0);

  // Handle search input with debounce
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

  // Handle search submit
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

  // IMPROVED SMOOTH SCROLL HANDLER - Fixed flicker
  const handleScroll = useCallback(() => {
    const currentScrollY = window.scrollY;

    // Only update if scroll position actually changed significantly
    if (Math.abs(currentScrollY - lastScrollY.current) < 1) return;

    lastScrollY.current = currentScrollY;

    const maxScroll = 120;
    const rawProgress = Math.min(currentScrollY / maxScroll, 1);

    // Smoother easing with reduced sensitivity
    const easedProgress =
      rawProgress < 0.01
        ? 0
        : rawProgress > 0.99
        ? 1
        : rawProgress * rawProgress * (3 - 2 * rawProgress);

    setScrollProgress(easedProgress);
  }, []);

  // Improved throttled scroll listener
  useEffect(() => {
    const throttledScrollHandler = () => {
      if (!ticking.current) {
        ticking.current = true;
        requestAnimationFrame(() => {
          handleScroll();
          ticking.current = false;
        });
      }
    };

    // Add initial call to set correct state
    handleScroll();

    window.addEventListener("scroll", throttledScrollHandler, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", throttledScrollHandler);
    };
  }, [handleScroll]);

  // Navigation items
  const navigationItems = [
    { id: "home", name: "Trang chủ", icon: Home, path: "/" },
    { id: "products", name: "Sản phẩm", icon: Package, path: "/products" },
    { id: "about", name: "Giới thiệu", icon: Info, path: "/about" },
    { id: "contact", name: "Liên hệ", icon: MessageCircle, path: "/contact" },
    { id: "news", name: "Tin tức", icon: Newspaper, path: "/news" },
  ];

  // Calculate derived values - IMPROVED with smoother transitions
  const topBarHeight = Math.max(0, Math.round(44 * (1 - scrollProgress)));
  const topBarOpacity = Math.max(0, 1 - scrollProgress);
  const mainOpacity = Math.max(0.75, Math.min(1, 1 - scrollProgress * 0.25));
  const blur = Math.min(16, Math.round(scrollProgress * 16));
  const compactMode = scrollProgress > 0.25;

  // Smooth size transitions
  const logoSize = Math.round(64 - scrollProgress * 16);
  const titleFontSize = Math.round(30 - scrollProgress * 6);
  const subtitleFontSize = Math.round(14 - scrollProgress * 2);
  const iconSize = Math.round(24 - scrollProgress * 4);
  const compactIconSize = Math.round(20 - scrollProgress * 4);

  const cartItemsCount = cartItems?.length || 0;

  return (
    <div className="header-wrapper">
      {/* TOP BAR - Fixed transitions */}
      <div
        className="top-bar-container"
        style={{
          height: `${topBarHeight}px`,
          overflow: "hidden",
        }}
      >
        <div
          className="top-bar-content bg-gradient-to-r from-red-500 to-red-600 text-white"
          style={{
            opacity: topBarOpacity,
            transform: `translateY(${Math.round(-scrollProgress * 20)}px)`,
          }}
        >
          <div className="container mx-auto px-4 py-2">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2 hover:text-red-200 transition-colors duration-200">
                  <Phone size={14} />
                  <span>1900-1234</span>
                </div>
                <div className="hidden md:flex items-center space-x-2 hover:text-red-200 transition-colors duration-200">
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
      </div>

      {/* MAIN HEADER - Fixed glass effect */}
      <header
        className="main-header"
        style={{
          backgroundColor: `rgba(255, 255, 255, ${mainOpacity})`,
          backdropFilter: blur > 0 ? `blur(${blur}px) saturate(1.1)` : "none",
          WebkitBackdropFilter:
            blur > 0 ? `blur(${blur}px) saturate(1.1)` : "none",
          boxShadow: `0 ${Math.round(2 + scrollProgress * 8)}px ${Math.round(
            8 + scrollProgress * 24
          )}px rgba(0,0,0,${0.08 + scrollProgress * 0.12})`,
          borderBottom: `1px solid rgba(229, 231, 235, ${Math.max(
            0.4,
            mainOpacity * 0.6
          )})`,
        }}
      >
        <div className="container mx-auto px-4">
          <div
            className="flex items-center justify-between gap-4"
            style={{
              padding: `${Math.round(16 - scrollProgress * 4)}px 0`,
            }}
          >
            {/* LOGO - Improved transitions */}
            <div
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => navigate("/")}
            >
              <img
                src="/assets/sakura-home.svg"
                alt="Logo"
                style={{
                  width: `${logoSize}px`,
                  height: `${logoSize}px`,
                }}
              />
              <div>
                <h1
                  className="font-bold text-gray-800"
                  style={{
                    fontFamily: "Otsutome, sans-serif",
                    fontSize: `${titleFontSize}px`,
                  }}
                >
                  Sakura Home
                </h1>
                <p
                  className="text-gray-500"
                  style={{
                    fontSize: `${subtitleFontSize}px`,
                    opacity: Math.max(0.6, 1 - scrollProgress * 0.4),
                  }}
                >
                  Đồ Nhật Chính Hãng
                </p>
              </div>
            </div>

            {/* SEARCH - Improved */}
            {location.pathname !== "/products" && (
              <div
                className="flex-1"
                style={{
                  maxWidth: `${Math.round(576 - scrollProgress * 192)}px`,
                  marginLeft: `${Math.round(32 - scrollProgress * 16)}px`,
                  marginRight: `${Math.round(32 - scrollProgress * 16)}px`,
                }}
              >
                <div className="relative group">
                  <input
                    type="text"
                    placeholder="Tìm kiếm sản phẩm..."
                    value={searchValue}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => {
                      setTimeout(() => setIsSearchFocused(false), 200);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSearchSubmit(e);
                      }
                    }}
                    className="w-full text-gray-900 placeholder-gray-500 border border-gray-300 rounded-full 
                    focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500
                    hover:border-gray-400 focus:shadow-lg shadow-sm transition-all duration-200"
                    style={{
                      padding: `${Math.round(
                        12 - scrollProgress * 4
                      )}px 16px ${Math.round(
                        12 - scrollProgress * 4
                      )}px ${Math.round(48 - scrollProgress * 8)}px`,
                      fontSize: `${Math.round(16 - scrollProgress * 2)}px`,
                      backgroundColor: `rgba(255, 255, 255, ${Math.max(
                        0.9,
                        mainOpacity
                      )})`,
                      backdropFilter: blur > 0 ? "blur(8px)" : "none",
                    }}
                  />

                  <Search
                    size={Math.round(20 - scrollProgress * 4)}
                    className={`absolute top-1/2 transform -translate-y-1/2 transition-colors duration-200 ${
                      isSearchFocused ? "text-red-500" : "text-gray-600"
                    }`}
                    style={{
                      left: `${Math.round(16 - scrollProgress * 4)}px`,
                    }}
                  />

                  {searchValue && (
                    <button
                      onClick={() => setSearchValue("")}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ACTION BUTTONS - Improved */}
            <div className="flex items-center space-x-3 flex-shrink-0">
              {/* Wishlist Button */}
              <div className="relative">
                <button
                  onClick={() => setShowWishlist(true)}
                  className="action-button group"
                >
                  <Heart
                    size={compactMode ? compactIconSize : iconSize}
                    className="text-gray-700 group-hover:text-red-500 transition-all duration-200 group-hover:scale-110"
                  />
                  {wishlistCount > 0 && (
                    <span
                      className="badge"
                      style={{
                        width: `${Math.round(20 - scrollProgress * 4)}px`,
                        height: `${Math.round(20 - scrollProgress * 4)}px`,
                        fontSize: `${Math.round(12 - scrollProgress * 2)}px`,
                        minWidth: `${Math.round(20 - scrollProgress * 4)}px`,
                      }}
                    >
                      {wishlistCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Cart Button */}
              <button onClick={openCart} className="action-button group">
                <ShoppingCart
                  size={compactMode ? compactIconSize : iconSize}
                  className="text-gray-700 group-hover:text-red-500 transition-all duration-200 group-hover:scale-110"
                />
                {cartItems.length > 0 && (
                  <span
                    className="badge"
                    style={{
                      width: `${Math.round(20 - scrollProgress * 4)}px`,
                      height: `${Math.round(20 - scrollProgress * 4)}px`,
                      fontSize: `${Math.round(12 - scrollProgress * 2)}px`,
                      minWidth: `${Math.round(20 - scrollProgress * 4)}px`,
                    }}
                  >
                    {cartItems.length}
                  </span>
                )}
              </button>

              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="action-button group"
                >
                  <User
                    size={compactMode ? compactIconSize : iconSize}
                    className="text-gray-700 group-hover:text-blue-500 transition-all duration-200 group-hover:scale-110"
                  />
                </button>

                <UserMenu
                  isOpen={isUserMenuOpen}
                  user={user}
                  onClose={() => setIsUserMenuOpen(false)}
                  setIsLoginModalOpen={setIsLoginModalOpen}
                  setIsSignupModalOpen={setIsSignupModalOpen}
                  handleLogout={handleLogout}
                />
              </div>
            </div>
          </div>
        </div>

        {/* NAVIGATION - Improved */}
        <nav
          className="border-t"
          style={{
            backgroundColor: `rgba(255, 255, 255, ${mainOpacity * 0.95})`,
            borderTopColor: `rgba(229, 231, 235, ${Math.max(
              0.5,
              mainOpacity * 0.8
            )})`,
            backdropFilter:
              blur > 0
                ? `blur(${Math.min(blur + 4, 20)}px) saturate(1.05)`
                : "none",
            WebkitBackdropFilter:
              blur > 0
                ? `blur(${Math.min(blur + 4, 20)}px) saturate(1.05)`
                : "none",
          }}
        >
          <div className="container mx-auto px-4">
            <div
              className="flex items-center justify-center space-x-6"
              style={{
                padding: `${Math.round(12 - scrollProgress * 4)}px 0`,
              }}
            >
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.path)}
                    className={`nav-button group ${
                      isActive ? "nav-button-active" : "nav-button-normal"
                    }`}
                    style={{
                      padding: `${Math.round(
                        8 - scrollProgress * 2
                      )}px ${Math.round(16 - scrollProgress * 4)}px`,
                      fontSize: `${Math.round(16 - scrollProgress * 2)}px`,
                    }}
                  >
                    <Icon
                      size={Math.round(18 - scrollProgress * 2)}
                      className="transition-all duration-200"
                    />
                    <span className="font-medium transition-all duration-200">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </header>

      {/* Wishlist Modal */}
      <WishlistModal
        isOpen={showWishlist}
        onClose={() => setShowWishlist(false)}
        wishlistItems={wishlistItems}
        addToCart={addToCart}
        removeFromWishlist={toggleWishlist}
        onQuickView={onQuickView}
      />

      {/* IMPROVED CSS STYLES - Fixed flicker */}
      <style jsx>{`
        .header-wrapper {
          position: sticky;
          top: 0;
          left: 0;
          right: 0;
          z-index: 40;
          transform: translate3d(0, 0, 0); /* Force GPU layer */
          backface-visibility: hidden;
        }

        .top-bar-container {
          position: relative;
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          transition: height 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .top-bar-content {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 44px;
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .main-header {
          position: relative;
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .action-button {
          position: relative;
          padding: 0.5rem;
          border-radius: 9999px;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          background-color: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
        }

        .action-button:hover {
          background-color: rgba(243, 244, 246, 0.9);
          transform: scale(1.05) translate3d(0, 0, 0);
          backdrop-filter: blur(12px);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        .badge {
          position: absolute;
          top: -4px;
          right: -4px;
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 2px 8px rgba(239, 68, 68, 0.4);
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
        }

        .nav-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          border-radius: 0.5rem;
          font-weight: 500;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          background-color: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(4px);
          transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
        }

        .nav-button:hover {
          transform: scale(1.05) translate3d(0, 0, 0);
          backdrop-filter: blur(8px);
          background-color: rgba(255, 255, 255, 0.2);
        }

        .nav-button:active {
          transform: scale(0.95) translate3d(0, 0, 0);
        }

        .nav-button-active {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
        }

        .nav-button-normal {
          color: #374151;
        }

        .nav-button-normal:hover {
          background-color: rgba(243, 244, 246, 0.8);
          color: #111827;
        }

        /* Remove any conflicting transitions */
        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        /* Smooth scrollbar */
        ::-webkit-scrollbar {
          width: 6px;
        }

        ::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.1);
        }

        ::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.2);
          border-radius: 3px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </div>
  );
}

export default MainHeader;
