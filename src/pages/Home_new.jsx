import React from "react";
import HeroSection from "../components/Layout/HeroSection.jsx";
import FeatureSection from "../components/Layout/FeatureSection.jsx";
import Newsletter from "../components/Layout/Newsletter.jsx";
import FeaturedProducts from "../components/Product/FeaturedProducts.jsx";

const Home = ({ addToCart, toggleWishlist, wishlistItems, onQuickView }) => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSection />

      {/* Featured Products */}
      <FeaturedProducts
        addToCart={addToCart}
        toggleWishlist={toggleWishlist}
        wishlistItems={wishlistItems}
        onQuickView={onQuickView}
      />

      {/* Features Section */}
      <FeatureSection />

      {/* Newsletter */}
      <Newsletter />
    </div>
  );
};

export default Home;
