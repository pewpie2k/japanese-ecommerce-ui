import React, { useState, useEffect, useRef, useCallback } from "react";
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
  ChevronDown,
} from "lucide-react";
const Header = ({
  isMenuOpen = false,
  setIsMenuOpen = () => {},
  selectedCategory = "all",
  setSelectedCategory = () => {},
  currentPage = "home",
  setCurrentPage = () => {},
  cartItems = [],
  user = null,
  isUserMenuOpen = false,
  setIsUserMenuOpen = () => {},
  setIsLoginModalOpen = () => {},
  setIsSignupModalOpen = () => {},
  handleLogout = () => {},
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [isProductMenuOpen, setIsProductMenuOpen] = useState(false);

  // Pro optimization: Use refs to avoid state updates causing re-renders
  const lastScrollY = useRef(0);
  const scrollTimer = useRef(null);
  const isScrolling = useRef(false);
  const hasScrolled = useRef(false);
  const productMenuRef = useRef(null);

  // ✨ PRO FIX: Hysteresis-based scroll detection with RAF optimization
  const handleScroll = useCallback(() => {
    if (isScrolling.current) return;

    isScrolling.current = true;

    requestAnimationFrame(() => {
      const currentScrollY = window.scrollY;

      // HYSTERESIS THRESHOLDS - Khác nhau cho expand/compact để tránh flickering
      const COMPACT_THRESHOLD = 80; // Compact khi scroll xuống qua 80px
      const EXPAND_THRESHOLD = 40; // Expand khi scroll lên dưới 40px

      // Current state
      const wasScrolled = hasScrolled.current;

      // Logic với hysteresis
      if (!wasScrolled && currentScrollY > COMPACT_THRESHOLD) {
        // Chuyển sang compact mode
        hasScrolled.current = true;
        setIsScrolled(true);
      } else if (wasScrolled && currentScrollY < EXPAND_THRESHOLD) {
        // Chuyển sang expand mode
        hasScrolled.current = false;
        setIsScrolled(false);
      }

      lastScrollY.current = currentScrollY;
      isScrolling.current = false;
    });
  }, []);

  // ⚡ Throttled scroll listener với passive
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

    // Initial state - check ngay khi mount
    const initialScrollY = window.scrollY;
    lastScrollY.current = initialScrollY;
    hasScrolled.current = initialScrollY > 80;
    setIsScrolled(initialScrollY > 80);

    // Passive listener for max performance
    window.addEventListener("scroll", throttledScroll, {
      passive: true,
      capture: false,
    });

    return () => {
      window.removeEventListener("scroll", throttledScroll);
      if (scrollTimer.current) {
        clearTimeout(scrollTimer.current);
      }
    };
  }, [handleScroll]);

  // Handle click outside for product menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        productMenuRef.current &&
        !productMenuRef.current.contains(event.target)
      ) {
        setIsProductMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Navigation items
  const navigationItems = [
    { id: "home", name: "Trang chủ", icon: Home },
    { id: "products", name: "Sản phẩm", icon: Package, hasDropdown: true },
    { id: "about", name: "Giới thiệu", icon: Info },
    { id: "contact", name: "Liên hệ", icon: MessageCircle },
    { id: "news", name: "Tin tức", icon: Newspaper },
  ];

  // Product categories for dropdown
  const productCategories = [
    { id: "all", name: "Tất Cả Sản Phẩm", icon: "🏠", color: "bg-red-500" },
    { id: "food", name: "Đồ Ăn", icon: "🍱", color: "bg-orange-500" },
    { id: "beauty", name: "Làm Đẹp", icon: "💄", color: "bg-pink-500" },
    { id: "home", name: "Gia Dụng", icon: "🏡", color: "bg-green-500" },
    { id: "fashion", name: "Thời Trang", icon: "👗", color: "bg-blue-500" },
    { id: "electronics", name: "Điện Tử", icon: "📱", color: "bg-purple-500" },
  ];

  const cartItemsCount = cartItems?.length || 0;

  return (
    <>
      {/* TOP BAR - Faster animation with GPU acceleration */}
      <div
        className={`
          bg-gradient-to-r from-red-500 to-red-600 text-white overflow-hidden
          transition-all duration-300 ease-out
          ${
            isScrolled
              ? "-translate-y-full opacity-0 pointer-events-none"
              : "translate-y-0 opacity-100"
          }
        `}
        style={{ height: "40px" }}
      >
        <div className="container mx-auto px-4 py-2.5 h-full">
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

      {/* MAIN HEADER - Optimized with faster transitions */}
      <header
        className={`
          sticky top-0 z-50 bg-white/96 backdrop-blur-lg border-b 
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
            {/* LOGO SECTION - Faster scaling */}
            <div className="flex items-center space-x-4 flex-shrink-0">
              <div className="flex items-center space-x-3">
                <div onClick={() => setCurrentPage("home")}>
                  <img
                    src="/assets/sakura-home.svg"
                    alt="Logo"
                    className={`transition-all duration-300 ease-out ${
                      isScrolled ? "w-16 h-16" : "w-16 h-16"
                    }`}
                  />
                </div>

                <div
                  className={`transition-all duration-300 ease-out cursor-pointer ${
                    typeof window !== "undefined" &&
                    isScrolled &&
                    window.innerWidth < 640
                      ? "opacity-0 -translate-x-2"
                      : "opacity-100 translate-x-0"
                  }`}
                  onClick={() => setCurrentPage("home")}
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
                    className={`text-gray-500 transition-all duration-300 ease-out overflow-hidden ${
                      isScrolled
                        ? "opacity-0 max-h-0 -translate-y-2"
                        : "opacity-100 max-h-6 translate-y-0"
                    }`}
                  >
                    Đồ Nhật Chính Hãng
                  </p>
                </div>
              </div>
            </div>

            {/* SEARCH SECTION - Smoother transitions */}
            <div
              className={`
                flex-1 transition-all duration-300 ease-out
                ${isScrolled ? "max-w-sm mx-2" : "max-w-2xl mx-6"}
              `}
            >
              <div
                className={`relative group transition-all duration-200 ${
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

            {/* ACTION BUTTONS - Optimized sizing */}
            <div className="flex items-center space-x-3 flex-shrink-0">
              {/* Cart Button */}
              <button className="relative p-3 rounded-full hover:bg-gray-100 transition-all duration-200 group">
                <ShoppingCart
                  className="text-gray-600 group-hover:text-blue-600 transition-all duration-200 group-hover:scale-110"
                  size={isScrolled ? 22 : 28}
                />
                {cartItemsCount > 0 && (
                  <span
                    className={`
                      absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 
                      text-white rounded-full flex items-center justify-center font-medium
                      transition-all duration-300 ease-out
                      ${
                        isScrolled
                          ? "w-5 h-5 text-xs min-w-[20px]"
                          : "w-6 h-6 text-sm min-w-[24px]"
                      }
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
                        ${isScrolled ? "w-8 h-8" : "w-12 h-12"}
                      `}
                    />
                    {!isScrolled && (
                      <span className="text-base font-medium text-gray-700 max-w-24 truncate hidden md:block">
                        {user.name}
                      </span>
                    )}
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in slide-in-from-top-2 duration-200">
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
                    <User size={isScrolled ? 20 : 24} />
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

          {/* MAIN NAVIGATION BAR */}
          <nav
            className={`
              border-t border-gray-100/50 transition-all duration-300 ease-out
              ${isScrolled ? "mt-2 pt-2 opacity-95" : "mt-4 pt-3 opacity-100"}
            `}
          >
            <div className="hidden md:flex items-center justify-center gap-8">
              {navigationItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = currentPage === item.id;

                if (item.hasDropdown) {
                  return (
                    <div
                      key={item.id}
                      className="relative"
                      ref={productMenuRef}
                    >
                      <button
                        onClick={() => setIsProductMenuOpen(!isProductMenuOpen)}
                        onMouseEnter={() => setIsProductMenuOpen(true)}
                        className={`
                          flex items-center space-x-2 rounded-lg transition-all duration-200 font-medium
                          hover:scale-105 active:scale-95
                          ${
                            isScrolled
                              ? "px-3 py-1.5 text-sm"
                              : "px-4 py-2 text-base"
                          }
                          ${
                            isActive || isProductMenuOpen
                              ? "bg-blue-500 text-white shadow-lg"
                              : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                          }
                        `}
                      >
                        <IconComponent size={isScrolled ? 16 : 18} />
                        <span>{item.name}</span>
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-200 ${
                            isProductMenuOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {/* Dropdown Menu */}
                      {isProductMenuOpen && (
                        <div
                          className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 py-3 z-50"
                          onMouseLeave={() => setIsProductMenuOpen(false)}
                        >
                          <div className="grid grid-cols-2 gap-2 px-3">
                            {productCategories.map((category) => (
                              <button
                                key={category.id}
                                onClick={() => {
                                  setSelectedCategory(category.id);
                                  setCurrentPage("products");
                                  setIsProductMenuOpen(false);
                                }}
                                className={`
                                  flex items-center space-x-3 p-3 rounded-lg transition-all duration-200
                                  hover:scale-105 active:scale-95 text-left
                                  ${
                                    selectedCategory === category.id &&
                                    currentPage === "products"
                                      ? `${category.color} text-white shadow-lg`
                                      : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                                  }
                                `}
                              >
                                <span className="text-lg">{category.icon}</span>
                                <span className="font-medium text-sm">
                                  {category.name}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentPage(item.id)}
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

            {/* Mobile Navigation - Show current page categories if on products */}
            {currentPage === "products" && (
              <div className="md:hidden mt-3">
                <div className="flex items-center justify-center gap-1 overflow-x-auto pb-1">
                  {productCategories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`
                        flex items-center space-x-1.5 rounded-full transition-all duration-200 whitespace-nowrap
                        hover:scale-105 active:scale-95 font-medium
                        ${
                          isScrolled
                            ? "px-2.5 py-1.5 text-xs"
                            : "px-4 py-2 text-sm"
                        }
                        ${
                          selectedCategory === category.id
                            ? `${category.color} text-white shadow-lg`
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-800"
                        }
                      `}
                    >
                      <span className={isScrolled ? "text-xs" : "text-sm"}>
                        {category.icon}
                      </span>
                      <span>{category.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={() => setIsMenuOpen(false)}
          style={{
            animation: "fadeIn 200ms ease-out",
          }}
        >
          <div
            className="absolute right-0 top-0 w-80 max-w-[85vw] h-full bg-white shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
            style={{
              animation: "slideInFromRight 200ms ease-out",
            }}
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
              <div className="space-y-3 mb-8">
                {navigationItems.map((item) => {
                  const IconComponent = item.icon;
                  const isActive = currentPage === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setCurrentPage(item.id);
                        if (!item.hasDropdown) {
                          setIsMenuOpen(false);
                        }
                      }}
                      className={`
                        w-full flex items-center space-x-4 p-4 rounded-xl transition-all duration-200
                        hover:scale-105 active:scale-95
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

              {/* Product Categories (if on products page) */}
              {currentPage === "products" && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    Danh mục sản phẩm
                  </h4>
                  <div className="space-y-2">
                    {productCategories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => {
                          setSelectedCategory(category.id);
                          setIsMenuOpen(false);
                        }}
                        className={`
                          w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200
                          hover:scale-105 active:scale-95
                          ${
                            selectedCategory === category.id
                              ? `${category.color} text-white shadow-lg`
                              : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                          }
                        `}
                      >
                        <span className="text-lg">{category.icon}</span>
                        <span className="font-medium text-left text-sm">
                          {category.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideInFromRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        /* Hide scrollbar for category navigation */
        .overflow-x-auto {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .overflow-x-auto::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </>
  );
};

export default Header;
