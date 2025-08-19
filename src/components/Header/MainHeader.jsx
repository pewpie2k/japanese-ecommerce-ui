import React, { useState, useRef, useCallback, useEffect } from "react";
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

  React.useEffect(() => {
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

  const searchTimeoutRef = useRef(null);

  // Add scroll state
  const [isTopBarVisible, setIsTopBarVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 20);
      if (currentScrollY === 0) {
        setIsTopBarVisible(true);
      } else if (currentScrollY > 20) {
        setIsTopBarVisible(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // DEBOUNCED SEARCH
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

  const navigationItems = [
    { id: "home", name: "Trang chủ", icon: Home, path: "/" },
    { id: "products", name: "Sản phẩm", icon: Package, path: "/products" },
    { id: "about", name: "Giới thiệu", icon: Info, path: "/about" },
    { id: "contact", name: "Liên hệ", icon: MessageCircle, path: "/contact" },
    { id: "news", name: "Tin tức", icon: Newspaper, path: "/news" },
  ];

  return (
    <>
      <div className="header-wrapper">
        {/* TOP BAR */}
        <div
          className={`top-bar ${isTopBarVisible ? "fade-in-down" : "fade-out"}`}
        >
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
            <div className={`header-content${isScrolled ? " scrolled" : ""}`}>
              {/* LOGO */}
              <div
                className={`logo-section${isScrolled ? " scrolled" : ""}`}
                onClick={() => navigate("/")}
              >
                <div className="logo-image">
                  <img
                    src="/assets/sakura-home.svg"
                    alt="Sakura Home"
                    style={{ width: "64px", height: "64px" }}
                  />
                </div>
                <div className="logo-text">
                  <h1 className="logo-title">Sakura Home</h1>
                  <p className="logo-subtitle">Đồ Nhật Chính Hãng</p>
                </div>
              </div>

              {/* SEARCH */}
              {location.pathname !== "/products" && (
                <div
                  className={`search-section${isScrolled ? " scrolled" : ""}`}
                >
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
              <div
                className={`actions-section${isScrolled ? " scrolled" : ""}`}
              >
                {/* Wishlist */}
                <div
                  className={`action-button-wrapper${
                    isScrolled ? " scrolled" : ""
                  }`}
                >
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
                <button
                  className={`action-button${isScrolled ? " scrolled" : ""}`}
                  onClick={openCart}
                >
                  <ShoppingCart size={22} className="action-icon" />
                  {cartItems.length > 0 && (
                    <span className="badge">{cartItems.length}</span>
                  )}
                </button>

                {/* User Menu */}
                <div
                  className={`action-button-wrapper${
                    isScrolled ? " scrolled" : ""
                  }`}
                >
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
        .header-wrapper {
          position: sticky;
          top: 0;
          z-index: 50;
          background: #fff;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }
        .top-bar {
          height: 36px;
          opacity: 1;
          background: linear-gradient(135deg, #ef4444, #dc2626);
          transition: opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), visibility 0.6s,
            transform 0.6s cubic-bezier(0.4, 0, 0.2, 1),
            height 0.6s cubic-bezier(0.4, 0, 0.2, 1),
            filter 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .top-bar.fade-in-down {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
          height: 36px;
          filter: blur(0px);
        }
        .top-bar.fade-out {
          opacity: 0;
          visibility: hidden;
          transform: translateY(-16px);
          height: 0;
          overflow: hidden;
          filter: blur(8px);
        }
        .main-header {
          background-color: rgba(255, 255, 255, 0.95);
          border-bottom: 1px solid rgba(229, 231, 235, 0.5);
        }
        .header-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 16px 0;
          min-height: 80px;
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .header-content.scrolled {
          // no scale for whole header-content
        }
        .logo-section {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          flex-shrink: 0;
          transition: transform 0.15s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .logo-section:hover {
          transform: scale(1.02);
        }
        .logo-image {
          width: 64px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .logo-image img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }
        .logo-title {
          font-family: "Otsutome", sans-serif;
          font-weight: 700;
          color: #1f2937;
          font-size: 30px;
          line-height: 1.2;
          margin: 0;
          transition: font-size 0.3s;
        }
        .logo-subtitle {
          color: #6b7280;
          font-size: 14px;
          line-height: 1.2;
          margin: 0;
          opacity: 1;
        }
        .search-section {
          flex: 1;
          max-width: 600px;
          margin: 0 2rem;
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .search-section.scrolled {
          transform: scale(0.85);
        }
        .search-container {
          position: relative;
          width: 100%;
        }
        .search-input {
          width: 100%;
          padding: 12px 3rem 12px 3rem;
          border: 2px solid #e5e7eb;
          border-radius: 9999px;
          font-size: 16px;
          color: #111827;
          background: rgba(255, 255, 255, 0.96);
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          outline: none;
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
          transition: all 0.15s ease;
        }
        .search-clear:hover {
          color: #6b7280;
          background-color: rgba(243, 244, 246, 0.8);
          transform: translateY(-50%) scale(1.1);
        }
        .actions-section {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-shrink: 0;
        }
        .user-menu-portal {
          pointer-events: auto;
          z-index: 999999;
        }
        .action-button-wrapper {
          position: relative;
        }
        .action-button {
          position: relative;
          padding: 0.75rem;
          border-radius: 50%;
          border: 1.5px solid rgba(255, 255, 255, 0.4);
          background: rgba(255, 255, 255, 0.92);
          transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
        }
        .action-button:hover {
          transform: scale(1.05);
          background: rgba(243, 244, 246, 0.96);
          border-color: rgba(239, 68, 68, 0.2);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
        }
        .action-icon {
          color: #374151;
          transition: all 0.15s ease;
        }
        .action-button:hover .action-icon {
          color: #ef4444;
          transform: scale(1.1);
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
        }
        .navigation {
          background: rgba(255, 255, 255, 0.98);
          border-top: 1px solid rgba(229, 231, 235, 0.5);
          position: relative;
          z-index: 1;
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
          line-height: 1.2;
          background: rgba(255, 255, 255, 0.6);
          transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .nav-button:hover {
          background: rgba(243, 244, 246, 0.85);
          color: #111827;
          transform: scale(1.03);
        }
        .nav-button.active {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          box-shadow: 0 3px 10px rgba(239, 68, 68, 0.25);
        }
        .nav-button:active {
          transform: scale(0.97);
        }
        @media (max-width: 768px) {
          .header-wrapper {
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
          }
          .main-header {
            border-bottom: none;
          }
          .header-content {
            gap: 0.5rem;
            padding: 10px 0;
            min-height: 56px;
          }
          .logo-section {
            gap: 0.5rem;
          }
          .logo-image {
            width: 40px;
            height: 40px;
          }
          .logo-image img {
            width: 40px;
            height: 40px;
            object-fit: contain;
          }
          .logo-title {
            display: none;
          }
          .logo-subtitle {
            display: none;
          }
          .search-section {
            max-width: 100vw;
            margin: 0 0.5rem;
            flex: 1 1 100%;
            display: block;
            transform: scale(1) !important;
          }
          .search-input {
            font-size: 14px;
            padding: 8px 2.5rem 8px 2.5rem;
          }
          .actions-section {
            gap: 0.3rem;
          }
          .action-button,
          .action-button-wrapper {
            padding: 0.5rem;
            min-width: 36px;
            min-height: 36px;
          }
          .badge {
            width: 18px !important;
            height: 18px !important;
            font-size: 10px !important;
          }
          .nav-content {
            gap: 0.3rem;
            padding: 8px 0;
            flex-wrap: nowrap;
            overflow-x: auto;
          }
          .nav-button span {
            display: none;
          }
          .nav-button {
            padding: 0.5rem;
            border-radius: 50%;
            font-size: 0;
            min-width: 36px;
            min-height: 36px;
          }
        }
        @media (max-width: 480px) {
          .header-content {
            min-height: 48px;
            padding: 6px 0;
          }
          .logo-image {
            width: 32px;
            height: 32px;
          }
          .logo-image img {
            width: 32px;
            height: 32px;
            object-fit: contain;
          }
          .search-input {
            font-size: 13px;
            padding: 6px 2rem 6px 2rem;
          }
          .action-button,
          .action-button-wrapper {
            min-width: 32px;
            min-height: 32px;
            padding: 0.3rem;
          }
        }
      `}</style>
    </>
  );
}

export default MainHeader;
