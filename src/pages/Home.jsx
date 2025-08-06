import React from "react";
import HeroSection from "../components/Layout/HeroSection.jsx";
import FeatureSection from "../components/Layout/FeatureSection.jsx";
import Newsletter from "../components/Layout/Newsletter.jsx";
import FeaturedProducts from "../components/Product/FeaturedProducts.jsx";

const Home = ({
  addToCart,
  toggleWishlist,
  wishlistItems,
  isInWishlist,
  onQuickView,
  onNotification,
}) => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSection />

      {/* Featured Products */}
      <FeaturedProducts
        addToCart={addToCart}
        toggleWishlist={toggleWishlist}
        wishlistItems={wishlistItems}
        isInWishlist={isInWishlist}
        onQuickView={onQuickView}
        onNotification={onNotification}
      />

      {/* Features Section */}
      <FeatureSection />

      {/* Newsletter */}
      <Newsletter />
    </div>
  );
};

export default Home;
