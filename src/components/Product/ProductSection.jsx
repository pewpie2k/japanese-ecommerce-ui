import React from "react";
import { Grid, List, Filter } from "lucide-react";
import { categories } from "../../constants/mockData";
import ProductCard from "./ProductCard";

const ProductSection = ({
  selectedCategory,
  viewMode,
  setViewMode,
  filteredProducts,
  addToCart,
  toggleWishlist,
  wishlistItems,
  onQuickView,
}) => {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Sản Phẩm{" "}
              {selectedCategory !== "all" &&
                categories.find((c) => c.id === selectedCategory)?.name}
            </h2>
            <p className="text-gray-600">
              Khám phá những sản phẩm chất lượng cao từ Nhật Bản
            </p>
          </div>

          {/* View Controls */}
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <div className="flex bg-white rounded-lg p-1 border border-gray-200">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded ${
                  viewMode === "grid"
                    ? "bg-red-500 text-white"
                    : "text-gray-600"
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded ${
                  viewMode === "list"
                    ? "bg-red-500 text-white"
                    : "text-gray-600"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
            <button className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50">
              <Filter className="w-4 h-4" />
              <span>Lọc</span>
            </button>
          </div>
        </div>

        {/* Products Grid */}
        <div
          className={`grid gap-6 ${
            viewMode === "grid"
              ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              : "grid-cols-1"
          }`}
        >
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              viewMode={viewMode}
              addToCart={addToCart}
              toggleWishlist={toggleWishlist}
              wishlistItems={wishlistItems}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductSection;
