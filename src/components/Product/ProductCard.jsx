import React from "react";
import { Star, Heart, Plus, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatPrice } from "../../utils/formatPrice";

const ProductCard = ({
  product,
  viewMode,
  addToCart,
  toggleWishlist,
  wishlistItems,
  onQuickView,
}) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/product/${product.id}`)}
      className={`cursor-pointer bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden group relative ${
        viewMode === "list" ? "flex" : ""
      }`}
    >
      {/* Product Image */}
      <div
        className={`relative overflow-hidden ${
          viewMode === "list" ? "w-48 h-48" : "aspect-square"
        }`}
      >
        <img
          src={product.image || product.mainImage}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />

        {/* Product Badge */}
        {product.badge && (
          <span className="absolute top-3 left-3 bg-gradient-to-r from-red-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
            {product.badge}
          </span>
        )}

        {/* Hover Action Buttons */}
        <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all duration-300">
          {/* Add to Cart */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product);
            }}
            className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:bg-red-500 hover:text-white group/btn"
            title="Thêm vào giỏ"
          >
            <Plus className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
          </button>

          {/* Add to Wishlist */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:bg-pink-500 hover:text-white group/btn"
            title="Thêm vào yêu thích"
          >
            <Heart
              className={`w-5 h-5 group-hover/btn:scale-110 transition-transform ${
                wishlistItems.includes(product.id)
                  ? "text-red-500 fill-current"
                  : ""
              }`}
            />
          </button>

          {/* Quick View */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:bg-blue-500 hover:text-white group/btn"
            title="Xem nhanh"
          >
            <Eye className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
          </button>
        </div>

        {/* Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"></div>
      </div>

      {/* Product Info */}
      <div className={`p-6 ${viewMode === "list" ? "flex-1" : ""}`}>
        <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2 group-hover:text-red-600 transition-colors">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center space-x-2 mb-3">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 transition-colors ${
                  i < Math.floor(product.rating)
                    ? "text-yellow-400 fill-current"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <span className="text-sm text-gray-600">
            {product.rating} ({product.reviewCount || product.reviews.length})
          </span>
        </div>

        {/* Price */}
        <div className="mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold text-red-500">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-gray-500 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          {product.originalPrice && (
            <span className="text-sm text-green-600 font-semibold">
              Tiết kiệm {formatPrice(product.originalPrice - product.price)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
