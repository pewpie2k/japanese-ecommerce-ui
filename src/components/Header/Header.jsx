import React, { useState, useEffect } from "react";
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

const Header = ({
  cartItems = [],
  wishlistItems = [],
  openCart = () => {},
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  // Simple scroll detection
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
    <div className="fixed top-0 left-0 right-0 z-50">
      {/* TOP BAR - Simple show/hide */}
      {!isScrolled && (
        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white">
          <div className="container mx-auto px-4 py-2">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <Phone size={14} />
                  <span>1900-1234</span>
                </div>
                <div className="hidden md:flex items-center space-x-2">
                  <Mail size={14} />
                  <span>info@sakurahome.vn</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <a
                  href="https://www.facebook.com/nguyen.thanh.at.688733/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Facebook size={16} className="hover:text-red-200" />
                </a>
                <Instagram size={16} className="hover:text-red-200" />
                <Youtube size={16} className="hover:text-red-200" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAIN HEADER - Fixed height */}
      <header
        className="bg-white shadow-md"
        style={{ marginTop: isScrolled ? "0" : "44px" }}
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            {/* LOGO */}
            <div
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => navigate("/")}
            >
              <img
                src="/assets/sakura-home.svg"
                alt="Logo"
                className="w-16 h-16"
              />
              <div>
                <h1
                  className="font-bold text-gray-800 text-3xl"
                  style={{ fontFamily: "Otsutome, sans-serif" }}
                >
                  Sakura Home
                </h1>
                <p className="text-gray-500 text-sm">Đồ Nhật Chính Hãng</p>
              </div>
            </div>

            {/* SEARCH */}
            <div className="flex-1 max-w-xl mx-8">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Tìm kiếm sản phẩm..."
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  className="w-full px-4 py-3 pl-12 pr-4 bg-white/80 backdrop-blur-sm border border-white/30 rounded-full text-gray-900 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 focus:bg-white/90 shadow-sm transition-all duration-200"
                />
                <Search
                  size={20}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>

            {/* ACTIONS */}
            <div className="flex items-center space-x-4">
              <button className="p-2 hover:bg-gray-100 rounded-full relative">
                <Heart size={24} className="text-gray-700" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {wishlistItems.length}
                  </span>
                )}
              </button>

              <button
                onClick={openCart}
                className="p-2 hover:bg-gray-100 rounded-full relative"
              >
                <ShoppingCart size={24} className="text-gray-700" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </button>

              <button className="p-2 hover:bg-gray-100 rounded-full">
                <User size={24} className="text-gray-700" />
              </button>
            </div>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="border-t border-gray-200">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-center space-x-8 py-3">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.path)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
                      isActive
                        ? "bg-red-500 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Icon size={18} />
                    <span className="font-medium">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </header>
    </div>
  );
};

export default Header;
