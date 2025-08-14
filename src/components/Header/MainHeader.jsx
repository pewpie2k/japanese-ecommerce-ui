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

function Header({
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
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showWishlist, setShowWishlist] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Refs for smooth scroll handling
  const lastScrollY = useRef(0);
  const isScrolling = useRef(false);
  const searchTimeoutRef = useRef(null);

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
            pageSize: 5, // Limit suggestions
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

  // Optimized scroll handler with requestAnimationFrame
  const handleScroll = useCallback(() => {
    if (isScrolling.current) return;

    isScrolling.current = true;

    requestAnimationFrame(() => {
      const currentScrollY = window.scrollY;
      const threshold = 80;

      if (currentScrollY > threshold && !isScrolled) {
        setIsScrolled(true);
      } else if (currentScrollY <= threshold && isScrolled) {
        setIsScrolled(false);
      }

      lastScrollY.current = currentScrollY;
      isScrolling.current = false;
    });
  }, [isScrolled]);

  // Scroll listener with throttling
  useEffect(() => {
    let ticking = false;

    const throttledScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", throttledScroll, { passive: true });
    return () => window.removeEventListener("scroll", throttledScroll);
  }, [handleScroll]);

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
    <div className="header-wrapper">
      {/* TOP BAR - Slide animation */}
      <div
        className={`top-bar-container ${
          isScrolled ? "top-bar-hidden" : "top-bar-visible"
        }`}
      >
        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white">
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

      {/* MAIN HEADER - Compact on scroll */}
      <header
        className={`main-header ${
          isScrolled ? "main-header-compact" : "main-header-expanded"
        }`}
      >
        <div className="container mx-auto px-4">
          <div
            className={`flex items-center justify-between gap-4 transition-all duration-300 ease-out ${
              isScrolled ? "py-3" : "py-4"
            }`}
          >
            {/* LOGO - Scaling animation */}
            <div
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => navigate("/")}
            >
              <img
                src="/assets/sakura-home.svg"
                alt="Logo"
                className={`transition-all duration-300 ease-out ${
                  isScrolled ? "w-12 h-12" : "w-16 h-16"
                }`}
              />
              <div>
                <h1
                  className={`font-bold text-gray-800 transition-all duration-300 ease-out ${
                    isScrolled ? "text-2xl" : "text-3xl"
                  }`}
                  style={{ fontFamily: "Otsutome, sans-serif" }}
                >
                  Sakura Home
                </h1>
                <p
                  className={`text-gray-500 transition-all duration-300 ease-out ${
                    isScrolled ? "text-xs opacity-70" : "text-sm opacity-100"
                  }`}
                >
                  Đồ Nhật Chính Hãng
                </p>
              </div>
            </div>

            {/* SEARCH - Hide on products page, show on other pages */}
            {location.pathname !== "/products" && (
              <div
                className={`flex-1 transition-all duration-300 ease-out ${
                  isScrolled ? "max-w-sm mx-4" : "max-w-xl mx-8"
                }`}
              >
                <div
                  className={`relative group transition-all duration-200 ${
                    isSearchFocused
                      ? "transform scale-105"
                      : "transform scale-100"
                  }`}
                >
                  <input
                    type="text"
                    placeholder="Tìm kiếm sản phẩm..."
                    value={searchValue}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => {
                      // Delay hiding suggestions to allow clicks
                      setTimeout(() => setIsSearchFocused(false), 200);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSearchSubmit(e);
                      }
                    }}
                    className={`w-full bg-white text-gray-900 placeholder-gray-500 border border-gray-300 rounded-full transition-all duration-300 ease-out
                    focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 focus:bg-white
                    hover:border-gray-400 focus:shadow-lg shadow-sm ${
                      isScrolled
                        ? "py-2 px-4 pl-10 text-sm"
                        : "py-3 px-4 pl-12 text-base"
                    }`}
                  />

                  <Search
                    size={isScrolled ? 16 : 20}
                    className={`absolute top-1/2 transform -translate-y-1/2 transition-all duration-300 ease-out ${
                      isScrolled ? "left-3" : "left-4"
                    } ${isSearchFocused ? "text-red-500" : "text-gray-600"}`}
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

            {/* ACTION BUTTONS - Adaptive sizing */}
            <div className="flex items-center space-x-3 flex-shrink-0">
              {/* Wishlist Button */}
              <div className="relative">
                <button
                  onClick={() => setShowWishlist(true)}
                  className="action-button group"
                >
                  <Heart
                    size={isScrolled ? 20 : 24}
                    className="text-gray-700 group-hover:text-red-500 transition-all duration-200 group-hover:scale-110"
                  />
                  {wishlistCount > 0 && (
                    <span
                      className={`badge ${
                        isScrolled ? "badge-small" : "badge-normal"
                      }`}
                    >
                      {wishlistCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Cart Button */}
              <button onClick={openCart} className="action-button group">
                <ShoppingCart
                  size={isScrolled ? 20 : 24}
                  className="text-gray-700 group-hover:text-red-500 transition-all duration-200 group-hover:scale-110"
                />
                {cartItems.length > 0 && (
                  <span
                    className={`badge ${
                      isScrolled ? "badge-small" : "badge-normal"
                    }`}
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
                    size={isScrolled ? 20 : 24}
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

        {/* NAVIGATION - Smooth transitions */}
        <nav
          className={`border-t border-gray-200 transition-all duration-300 ease-out ${
            isScrolled ? "opacity-95" : "opacity-100"
          }`}
        >
          <div className="container mx-auto px-4">
            <div
              className={`flex items-center justify-center space-x-6 transition-all duration-300 ease-out ${
                isScrolled ? "py-2" : "py-3"
              }`}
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
                    } ${
                      isScrolled ? "nav-button-compact" : "nav-button-expanded"
                    }`}
                  >
                    <Icon
                      size={isScrolled ? 16 : 18}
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

      {/* Professional Header Styles */}
      <style jsx>{`
        .header-wrapper {
          position: sticky;
          top: 0;
          left: 0;
          right: 0;
          z-index: 40;
          background: white;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .top-bar-container {
          position: relative;
          transition: all 0.3s ease-out;
          transform: translateZ(0);
        }

        .top-bar-visible {
          transform: translateY(0);
          opacity: 1;
          max-height: 44px;
        }

        .top-bar-hidden {
          transform: translateY(-100%);
          opacity: 0;
          max-height: 0;
          overflow: hidden;
        }

        .main-header {
          background: white;
          transition: all 0.3s ease-out;
          transform: translateZ(0);
          position: relative;
        }

        .main-header-expanded {
          background: white;
          backdrop-filter: none;
        }

        .main-header-compact {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid rgba(229, 231, 235, 0.8);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }

        .action-button {
          position: relative;
          padding: 0.5rem;
          border-radius: 9999px;
          transition: all 0.2s ease-out;
        }

        .action-button:hover {
          background-color: rgba(243, 244, 246, 1);
          transform: scale(1.05);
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
          transition: all 0.2s ease-out;
          box-shadow: 0 2px 4px rgba(239, 68, 68, 0.3);
        }

        .badge-normal {
          width: 1.25rem;
          height: 1.25rem;
          font-size: 0.75rem;
          min-width: 1.25rem;
        }

        .badge-small {
          width: 1rem;
          height: 1rem;
          font-size: 0.625rem;
          min-width: 1rem;
        }

        .nav-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          border-radius: 0.5rem;
          font-weight: 500;
          transition: all 0.2s ease-out;
        }

        .nav-button:hover {
          transform: scale(1.05);
        }

        .nav-button:active {
          transform: scale(0.95);
        }

        .nav-button-expanded {
          padding: 0.5rem 1rem;
          font-size: 1rem;
        }

        .nav-button-compact {
          padding: 0.375rem 0.75rem;
          font-size: 0.875rem;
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
          background-color: rgba(243, 244, 246, 1);
          color: #111827;
        }
      `}</style>
    </div>
  );
}

export default Header;
