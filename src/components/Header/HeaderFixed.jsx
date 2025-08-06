import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Youtube,
  Home,
  Package,
  Info,
  MessageCircle,
  Newspaper,
} from "lucide-react";

const Header = ({
  isMenuOpen = false,
  setIsMenuOpen = () => {},
  cartItems = [],
  user = null,
  isUserMenuOpen = false,
  setIsUserMenuOpen = () => {},
  setIsLoginModalOpen = () => {},
  handleLogout = () => {},
  openCart = () => {},
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  // Pro optimization: Use refs to avoid state updates causing re-renders
  const lastScrollY = useRef(0);
  const isScrolling = useRef(false);
  const hasScrolled = useRef(false);

  // ✨ FIXED: Hysteresis-based scroll detection with RAF optimization
  const handleScroll = useCallback(() => {
    if (isScrolling.current) return;

    isScrolling.current = true;

    requestAnimationFrame(() => {
      const currentScrollY = window.scrollY;
      const COMPACT_THRESHOLD = 80;
      const EXPAND_THRESHOLD = 40;
      const wasScrolled = hasScrolled.current;

      if (!wasScrolled && currentScrollY > COMPACT_THRESHOLD) {
        hasScrolled.current = true;
        setIsScrolled(true);
      } else if (wasScrolled && currentScrollY < EXPAND_THRESHOLD) {
        hasScrolled.current = false;
        setIsScrolled(false);
      }

      lastScrollY.current = currentScrollY;
      isScrolling.current = false;
    });
  }, []);

  // ⚡ Optimized scroll listener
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

    const initialScrollY = window.scrollY;
    lastScrollY.current = initialScrollY;
    hasScrolled.current = initialScrollY > 80;
    setIsScrolled(initialScrollY > 80);

    window.addEventListener("scroll", throttledScroll, { passive: true });
    return () => window.removeEventListener("scroll", throttledScroll);
  }, [handleScroll]);

  // Navigation function
  const navigateTo = (path) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  // Navigation items
  const navigationItems = [
    { id: "home", name: "Trang chủ", icon: Home, path: "/" },
    { id: "products", name: "Sản phẩm", icon: Package, path: "/products" },
    { id: "about", name: "Giới thiệu", icon: Info, path: "/about" },
    { id: "contact", name: "Liên hệ", icon: MessageCircle, path: "/contact" },
    { id: "news", name: "Tin tức", icon: Newspaper, path: "/news" },
  ];

  const cartItemsCount =
    cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <>
      {/* TOP BAR - FIXED: Stable animation */}
      <div
        className={`
          bg-gradient-to-r from-red-500 to-red-600 text-white overflow-hidden
          transition-all duration-300 ease-out will-change-transform
          ${
            isScrolled
              ? "h-0 opacity-0 pointer-events-none"
              : "h-10 opacity-100"
          }
        `}
      >
        <div className="container mx-auto px-4 h-full">
          <div className="flex justify-between items-center text-sm h-full">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 hover:text-red-200 transition-colors duration-200 cursor-pointer">
                <Phone size={14} />
                <span className="hidden sm:inline">1900-1234</span>
              </div>
              <div className="flex items-center space-x-2 hover:text-red-200 transition-colors duration-200 cursor-pointer">
                <Mail size={14} />
                <span className="hidden md:inline">info@sakurahome.vn</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="hidden md:flex items-center space-x-3">
                <a
                  href="https://www.facebook.com/nguyen.thanh.at.688733/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Facebook
                    size={16}
                    className="hover:text-red-200 cursor-pointer transition-all duration-200 hover:scale-110"
                  />
                </a>
                <Instagram
                  size={16}
                  className="hover:text-red-200 cursor-pointer transition-all duration-200 hover:scale-110"
                />
                <Youtube
                  size={16}
                  className="hover:text-red-200 cursor-pointer transition-all duration-200 hover:scale-110"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN HEADER - FIXED: Stable transitions */}
      <header
        className={`
          sticky top-0 z-50 bg-white/96 backdrop-blur-lg border-b will-change-transform
          transition-all duration-300 ease-out
          ${
            isScrolled
              ? "shadow-lg border-gray-200/60 py-3"
              : "shadow-sm border-gray-100/80 py-6"
          }
        `}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between gap-4">
            {/* LOGO SECTION - FIXED: Prevent layout shift */}
            <div className="flex items-center space-x-4 flex-shrink-0">
              <div className="flex items-center space-x-3">
                <div onClick={() => navigateTo("/")} className="cursor-pointer">
                  <img
                    src="/assets/sakura-home.svg"
                    alt="Logo"
                    className="w-16 h-16 transition-transform duration-300 ease-out hover:scale-105"
                  />
                </div>

                <div
                  className="cursor-pointer transition-opacity duration-300 ease-out"
                  onClick={() => navigateTo("/")}
                >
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
                      isScrolled ? "opacity-0 max-h-0" : "opacity-100 max-h-6"
                    }`}
                  >
                    Đồ Nhật Chính Hãng
                  </p>
                </div>
              </div>
            </div>

            {/* SEARCH SECTION - FIXED: Stable width */}
            <div
              className={`
                flex-1 transition-all duration-300 ease-out
                ${isScrolled ? "max-w-sm mx-2" : "max-w-2xl mx-6"}
              `}
            >
              <div
                className={`relative transition-transform duration-200 ${
                  isSearchFocused ? "scale-105" : "scale-100"
                }`}
              >
                <Search
                  className={`
                    absolute left-3 top-1/2 transform -translate-y-1/2 transition-colors duration-200
                    ${isSearchFocused ? "text-blue-500" : "text-gray-400"}
                  `}
                  size={isScrolled ? 16 : 18}
                />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Tìm kiếm sản phẩm Nhật Bản..."
                  className={`
                    w-full pr-4 rounded-full border-2 transition-all duration-200 
                    focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 
                    hover:border-gray-300 bg-gray-50/80 hover:bg-white focus:bg-white
                    ${
                      isScrolled
                        ? "py-2 pl-9 text-sm"
                        : "py-2.5 pl-10 text-base"
                    }
                  `}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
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

            {/* ACTION BUTTONS - FIXED: Consistent sizing */}
            <div className="flex items-center space-x-3 flex-shrink-0">
              {/* Cart Button */}
              <button
                onClick={openCart}
                className="relative p-3 rounded-full hover:bg-gray-100 transition-all duration-200 group"
              >
                <ShoppingCart
                  className="text-gray-600 group-hover:text-blue-600 transition-all duration-200 group-hover:scale-110"
                  size={isScrolled ? 22 : 24}
                />
                {cartItemsCount > 0 && (
                  <span
                    className={`
                      absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 
                      text-white rounded-full flex items-center justify-center font-medium
                      transition-all duration-300 ease-out min-w-[20px] h-5
                      ${isScrolled ? "text-xs" : "text-sm"}
                    `}
                  >
                    {cartItemsCount > 99 ? "99+" : cartItemsCount}
                  </span>
                )}
              </button>

              {/* User Menu */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center space-x-3 p-2 rounded-full hover:bg-gray-100 transition-all duration-200"
                  >
                    <img
                      src={user.avatar || "https://via.placeholder.com/32"}
                      alt={user.name}
                      className={`
                        rounded-full object-cover transition-all duration-300 ease-out
                        ${isScrolled ? "w-8 h-8" : "w-10 h-10"}
                      `}
                    />
                    {!isScrolled && (
                      <span className="text-base font-medium text-gray-700 max-w-24 truncate hidden md:block">
                        {user.name}
                      </span>
                    )}
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="font-medium text-gray-900 text-base truncate">
                          {user.name}
                        </p>
                        <p className="text-sm text-gray-500 truncate">
                          {user.email}
                        </p>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-3 text-base text-red-600 hover:bg-red-50 transition-colors duration-200"
                      >
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsLoginModalOpen(true)}
                    className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-blue-600 transition-colors duration-200 rounded-lg hover:bg-gray-50"
                  >
                    <User size={isScrolled ? 20 : 22} />
                    <span className="text-base font-medium hidden sm:inline">
                      Đăng Nhập
                    </span>
                  </button>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-3 rounded-full hover:bg-gray-100 transition-colors duration-200"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>

          {/* MAIN NAVIGATION BAR - FIXED: Simplified */}
          <nav
            className={`
              border-t border-gray-100/50 transition-all duration-300 ease-out
              ${isScrolled ? "mt-2 pt-2" : "mt-4 pt-3"}
            `}
          >
            <div className="hidden md:flex items-center justify-center gap-8">
              {navigationItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.path)}
                    className={`
                      flex items-center space-x-2 rounded-lg transition-all duration-200 font-medium
                      hover:scale-105 active:scale-95
                      ${
                        isScrolled
                          ? "px-3 py-1.5 text-sm"
                          : "px-4 py-2 text-base"
                      }
                      ${
                        isActive
                          ? "bg-blue-500 text-white shadow-lg"
                          : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                      }
                    `}
                  >
                    <IconComponent size={isScrolled ? 16 : 18} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Menu Overlay - FIXED: Stable animation */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={() => setIsMenuOpen(false)}
        >
          <div
            className="absolute right-0 top-0 w-80 max-w-[85vw] h-full bg-white shadow-2xl overflow-y-auto transform transition-transform duration-300 ease-out"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold text-gray-800">Menu</h3>
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Main Navigation */}
              <div className="space-y-3">
                {navigationItems.map((item) => {
                  const IconComponent = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <button
                      key={item.id}
                      onClick={() => navigateTo(item.path)}
                      className={`
                        w-full flex items-center space-x-4 p-4 rounded-xl transition-all duration-200
                        ${
                          isActive
                            ? "bg-blue-500 text-white shadow-lg"
                            : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                        }
                      `}
                    >
                      <IconComponent size={20} />
                      <span className="font-medium text-left">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
