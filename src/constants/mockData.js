// Mock data cho Nihon Store
export const heroSlides = [
  {
    image:
      "https://images.unsplash.com/photo-1528164344705-47542687000d?w=1200&h=600&fit=crop",
    title: "Khám Phá Văn Hóa Nhật Bản",
    subtitle: "Những sản phẩm chính hãng từ xứ sở hoa anh đào",
    cta: "Mua Ngay",
  },
  {
    image:
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1200&h=600&fit=crop",
    title: "Đồ Ăn Nhật Bản Cao Cấp",
    subtitle: "Trải nghiệm hương vị đích thực Nhật Bản",
    cta: "Khám Phá",
  },
  {
    image:
      "https://images.unsplash.com/photo-1578662015955-e9b5b11c5b74?w=1200&h=600&fit=crop",
    title: "Đồ Dùng Gia Đình Nhật",
    subtitle: "Chất lượng vượt trội, thiết kế tinh tế",
    cta: "Xem Thêm",
  },
];

export const categories = [
  { id: "all", name: "Tất Cả", icon: "🌸" },
  { id: "food", name: "Đồ Ăn", icon: "🍜" },
  { id: "beauty", name: "Làm Đẹp", icon: "💄" },
  { id: "home", name: "Gia Dụng", icon: "🏠" },
  { id: "fashion", name: "Thời Trang", icon: "👘" },
  { id: "electronics", name: "Điện Tử", icon: "📱" },
];

export const products = [
  {
    id: 1,
    name: "Mì Ramen Ichiran Instant",
    price: 450000,
    originalPrice: 520000,
    image:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=400&fit=crop",
    category: "food",
    rating: 4.8,
    reviews: 234,
    badge: "Bán Chạy",
  },
  {
    id: 2,
    name: "Kem Dưỡng Shiseido White Lucent",
    price: 1200000,
    originalPrice: 1400000,
    image:
      "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&h=400&fit=crop",
    category: "beauty",
    rating: 4.9,
    reviews: 89,
    badge: "Mới",
  },
  {
    id: 3,
    name: "Dao Nhật Santoku Professional",
    price: 2800000,
    originalPrice: 3200000,
    image:
      "https://images.unsplash.com/photo-1594736797933-d0201ba2fe65?w=400&h=400&fit=crop",
    category: "home",
    rating: 4.7,
    reviews: 156,
    badge: "Giảm Giá",
  },
  {
    id: 4,
    name: "Kimono Truyền Thống",
    price: 3500000,
    originalPrice: 4000000,
    image:
      "https://images.unsplash.com/photo-1578662996308-2c9473eaab08?w=400&h=400&fit=crop",
    category: "fashion",
    rating: 4.6,
    reviews: 78,
    badge: "Cao Cấp",
  },
  {
    id: 5,
    name: "Máy Ảnh Fujifilm X-T4",
    price: 28000000,
    originalPrice: 32000000,
    image:
      "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=400&fit=crop",
    category: "electronics",
    rating: 4.9,
    reviews: 123,
    badge: "Siêu Phẩm",
  },
  {
    id: 6,
    name: "Trà Matcha Kyoto Premium",
    price: 680000,
    originalPrice: 750000,
    image:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=400&h=400&fit=crop",
    category: "food",
    rating: 4.8,
    reviews: 267,
    badge: "Organic",
  },
];

export const features = [
  {
    id: 1,
    icon: "Shield",
    title: "Chính Hãng 100%",
    description: "Nhập khẩu trực tiếp từ Nhật Bản, cam kết chất lượng",
    gradient: "from-red-400 to-red-600",
    bgGradient: "from-red-500/5 to-pink-500/5",
  },
  {
    id: 2,
    icon: "Zap",
    title: "Miễn Phí Vận Chuyển",
    description: "Đơn hàng từ 500.000đ, giao hàng nhanh chóng",
    gradient: "from-blue-400 to-blue-600",
    bgGradient: "from-blue-500/5 to-cyan-500/5",
  },
  {
    id: 3,
    icon: "Clock",
    title: "Hỗ Trợ 24/7",
    description: "Tư vấn nhiệt tình, giải đáp mọi thắc mắc",
    gradient: "from-green-400 to-green-600",
    bgGradient: "from-green-500/5 to-emerald-500/5",
  },
  {
    id: 4,
    icon: "RefreshCw",
    title: "Đổi Trả Dễ Dàng",
    description: "Trong vòng 7 ngày, không cần lý do",
    gradient: "from-purple-400 to-purple-600",
    bgGradient: "from-purple-500/5 to-pink-500/5",
  },
];

export const stats = [
  { value: "10K+", label: "Khách Hàng", color: "text-red-600" },
  { value: "5K+", label: "Sản Phẩm", color: "text-blue-600" },
  { value: "99%", label: "Hài Lòng", color: "text-green-600" },
  { value: "24/7", label: "Hỗ Trợ", color: "text-purple-600" },
];

export const footerLinks = {
  quickLinks: [
    { name: "Về Chúng Tôi", href: "#" },
    { name: "Sản Phẩm", href: "#" },
    { name: "Tin Tức", href: "#" },
    { name: "Liên Hệ", href: "#" },
  ],
  customerService: [
    { name: "Hướng Dẫn Mua Hàng", href: "#" },
    { name: "Chính Sách Đổi Trả", href: "#" },
    { name: "Câu Hỏi Thường Gặp", href: "#" },
    { name: "Bảo Mật Thông Tin", href: "#" },
  ],
};

export const contactInfo = {
  address: "123 Đường ABC, Quận 1, TP.HCM",
  phone: "1900-1234",
  email: "info@nihonstore.vn",
};
