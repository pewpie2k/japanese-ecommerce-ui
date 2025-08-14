import React, { useState, useEffect } from "react";
import {
  Grid,
  List,
  Search,
  ChevronDown,
  X,
  SlidersHorizontal,
} from "lucide-react";
import ProductCard from "../components/Product/ProductCard";
import { productService, categoryService } from "../services/index.js";
import { transformProducts, transformCategories } from "../utils/dataTransform";

const ProductsPage = ({
  selectedCategory,
  setSelectedCategory,
  addToCart,
  toggleWishlist,
  wishlistItems,
  isInWishlist,
  onQuickView,
  onNotification,
}) => {
  // States
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [priceRange, setPriceRange] = useState([0, 10000000]);
  const [showFilters, setShowFilters] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  // Data states
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log("🔍 ProductsPage: Fetching data...");

        const [productsResponse, categoriesResponse] = await Promise.all([
          productService.getProducts(),
          categoryService.getCategories(),
        ]);

        console.log("✅ ProductsPage: Got responses:", {
          productsResponse,
          categoriesResponse,
        });

        const transformedProducts = transformProducts(
          productsResponse.products || []
        );
        const transformedCategories = transformCategories(
          categoriesResponse.categories || []
        );

        setProducts(transformedProducts);
        setCategories(transformedCategories);
      } catch (error) {
        console.error("❌ ProductsPage: Error fetching data:", error);
      } finally {
        setProductsLoading(false);
        setCategoriesLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter and sort products
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPrice =
      product.price >= priceRange[0] && product.price <= priceRange[1];

    return matchesCategory && matchesSearch && matchesPrice;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      case "newest":
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      case "name":
      default:
        return a.name.localeCompare(b.name);
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = sortedProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchTerm, sortBy, priceRange]);

  // Category options with "All"
  const categoryOptions = [
    { id: "all", name: "Tất cả sản phẩm", slug: "all" },
    ...categories,
  ];

  // Sort options
  const sortOptions = [
    { value: "name", label: "Tên A-Z" },
    { value: "price-low", label: "Giá thấp đến cao" },
    { value: "price-high", label: "Giá cao đến thấp" },
    { value: "newest", label: "Mới nhất" },
  ];

  // Price ranges
  const priceRanges = [
    { label: "Tất cả", value: [0, 10000000] },
    { label: "Dưới 100k", value: [0, 100000] },
    { label: "100k - 500k", value: [100000, 500000] },
    { label: "500k - 1 triệu", value: [500000, 1000000] },
    { label: "1 triệu - 2 triệu", value: [1000000, 2000000] },
    { label: "Trên 2 triệu", value: [2000000, 10000000] },
  ];

  // Skeleton loader component
  const SkeletonProductCard = ({ viewMode }) => (
    <div
      className={`
      bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-pulse
      ${viewMode === "list" ? "flex" : ""}
    `}
    >
      {viewMode === "list" ? (
        <>
          <div className="w-48 h-48 bg-gray-200 flex-shrink-0"></div>
          <div className="flex-1 p-6 space-y-4">
            <div className="h-5 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            <div className="flex space-x-2">
              <div className="h-8 w-24 bg-gray-200 rounded"></div>
              <div className="h-8 w-8 bg-gray-200 rounded"></div>
              <div className="h-8 w-8 bg-gray-200 rounded"></div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="aspect-square bg-gray-200"></div>
          <div className="p-4 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="flex space-x-2">
              <div className="h-8 w-16 bg-gray-200 rounded"></div>
              <div className="h-8 w-8 bg-gray-200 rounded"></div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  if (productsLoading || categoriesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header Section */}
        <div className="bg-white shadow-sm border-b flex-shrink-0">
          <div className="container mx-auto px-4 py-8">
            <div className="text-center mb-8">
              <div className="h-10 bg-gray-200 rounded w-80 mx-auto mb-4 animate-pulse"></div>
              <div className="h-6 bg-gray-200 rounded w-96 mx-auto animate-pulse"></div>
            </div>

            {/* Search Bar Skeleton */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl p-8 shadow-sm border border-gray-200">
              <div className="h-16 bg-gray-200 rounded-2xl animate-pulse mb-6"></div>
              <div className="flex gap-3 justify-center">
                {Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <div
                      key={i}
                      className="h-12 w-32 bg-gray-200 rounded-2xl animate-pulse"
                    ></div>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className="flex-1 container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {Array(12)
              .fill(0)
              .map((_, index) => (
                <SkeletonProductCard
                  key={`skeleton-${index}`}
                  viewMode="grid"
                />
              ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Professional Header with Integrated Search & Filters */}
      <div className="bg-white shadow-sm border-b flex-shrink-0">
        <div className="container mx-auto px-4 py-8">
          {/* Page Title */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-3">
              Sản Phẩm Nhật Bản
            </h1>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Khám phá bộ sưu tập đồ Nhật chính hãng với chất lượng cao và thiết
              kế tinh tế
            </p>
          </div>

          {/* Professional Search & Filter Panel */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl p-8 shadow-sm border border-gray-200">
            {/* Main Search Row */}
            <div className="flex flex-col lg:flex-row gap-6 items-center mb-6">
              {/* Search Box */}
              <div className="flex-1 relative w-full lg:w-auto">
                <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
                <input
                  type="text"
                  placeholder="Tìm kiếm theo tên sản phẩm, thương hiệu, mô tả..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-14 pr-14 py-4 bg-white border-2 border-gray-200 rounded-2xl focus:border-red-500 focus:ring-4 focus:ring-red-100 focus:outline-none transition-all shadow-sm text-lg"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Quick Category Filters */}
              <div className="flex items-center gap-3 flex-wrap">
                {categoryOptions.slice(0, 4).map((category) => (
                  <button
                    key={category.slug}
                    onClick={() => setSelectedCategory(category.slug)}
                    className={`px-6 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 transform hover:scale-105 ${
                      selectedCategory === category.slug
                        ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-200"
                        : "bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {category.name}
                  </button>
                ))}

                {/* Advanced Filters Toggle */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 transform hover:scale-105 ${
                    showFilters
                      ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-200"
                      : "bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <SlidersHorizontal className="w-5 h-5" />
                  <span>Bộ lọc nâng cao</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      showFilters ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Advanced Filters - Collapsible */}
            {showFilters && (
              <div className="border-t-2 border-gray-200 pt-6 animate-in slide-in-from-top-2 duration-300">
                <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
                  <SlidersHorizontal className="w-5 h-5 mr-2 text-red-500" />
                  Bộ lọc chi tiết
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Categories Dropdown */}
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">
                      Danh mục sản phẩm
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full bg-white border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-red-500 focus:ring-4 focus:ring-red-100 focus:outline-none transition-all text-gray-700 font-medium"
                    >
                      {categoryOptions.map((category) => (
                        <option key={category.slug} value={category.slug}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Sort Options */}
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">
                      Sắp xếp theo
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full bg-white border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-red-500 focus:ring-4 focus:ring-red-100 focus:outline-none transition-all text-gray-700 font-medium"
                    >
                      {sortOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Price Range */}
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">
                      Khoảng giá
                    </label>
                    <select
                      value={priceRanges.findIndex(
                        (range) =>
                          range.value[0] === priceRange[0] &&
                          range.value[1] === priceRange[1]
                      )}
                      onChange={(e) =>
                        setPriceRange(
                          priceRanges[parseInt(e.target.value)].value
                        )
                      }
                      className="w-full bg-white border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-red-500 focus:ring-4 focus:ring-red-100 focus:outline-none transition-all text-gray-700 font-medium"
                    >
                      {priceRanges.map((range, index) => (
                        <option key={index} value={index}>
                          {range.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Items per page */}
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">
                      Số sản phẩm hiển thị
                    </label>
                    <select
                      value={itemsPerPage}
                      onChange={(e) =>
                        setItemsPerPage(parseInt(e.target.value))
                      }
                      className="w-full bg-white border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-red-500 focus:ring-4 focus:ring-red-100 focus:outline-none transition-all text-gray-700 font-medium"
                    >
                      <option value={12}>12 sản phẩm</option>
                      <option value={24}>24 sản phẩm</option>
                      <option value={36}>36 sản phẩm</option>
                      <option value={48}>48 sản phẩm</option>
                    </select>
                  </div>
                </div>

                {/* Clear Filters */}
                <div className="flex justify-between items-center mt-8 pt-6 border-t-2 border-gray-200">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm font-semibold text-gray-700">
                      Tìm thấy{" "}
                      <span className="text-2xl font-bold text-red-600">
                        {filteredProducts.length}
                      </span>{" "}
                      sản phẩm
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedCategory("all");
                      setSortBy("name");
                      setPriceRange([0, 10000000]);
                    }}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold transition-all transform hover:scale-105"
                  >
                    Xóa tất cả bộ lọc
                  </button>
                </div>
              </div>
            )}

            {/* Results Summary & View Toggle */}
            <div className="flex justify-between items-center pt-6">
              <div className="text-lg font-semibold text-gray-700">
                Hiển thị {Math.min(itemsPerPage, filteredProducts.length)} trong{" "}
                {filteredProducts.length} sản phẩm
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center bg-white rounded-2xl border-2 border-gray-200 overflow-hidden shadow-sm">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-3 transition-all duration-300 ${
                    viewMode === "grid"
                      ? "bg-red-500 text-white shadow-md"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Grid className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-3 transition-all duration-300 ${
                    viewMode === "list"
                      ? "bg-red-500 text-white shadow-md"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Products Display & Content */}
      <div className="flex-1 container mx-auto px-4 py-12">
        {paginatedProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl shadow-sm border border-gray-200">
            <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-16 h-16 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">
              Không tìm thấy sản phẩm
            </h3>
            <p className="text-gray-600 mb-6 text-lg">
              Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm khác
            </p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setSortBy("name");
                setPriceRange([0, 10000000]);
                setSearchTerm("");
              }}
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-8 py-4 rounded-2xl transition-all transform hover:scale-105 font-semibold text-lg shadow-lg"
            >
              Xem tất cả sản phẩm
            </button>
          </div>
        ) : (
          <>
            {/* Products Grid/List */}
            <div
              className={`
              ${
                viewMode === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                  : "space-y-6"
              }
            `}
            >
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  addToCart={addToCart}
                  toggleWishlist={toggleWishlist}
                  wishlistItems={wishlistItems}
                  isInWishlist={isInWishlist}
                  onQuickView={onQuickView}
                  onNotification={onNotification}
                  viewMode={viewMode}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center mt-16 space-x-3">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="px-6 py-3 border-2 border-gray-300 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-all font-semibold"
                >
                  ← Trước
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-4 py-3 border-2 rounded-xl transition-all font-semibold ${
                        currentPage === page
                          ? "border-red-500 bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg"
                          : "border-gray-300 hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="px-6 py-3 border-2 border-gray-300 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-all font-semibold"
                >
                  Sau →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
