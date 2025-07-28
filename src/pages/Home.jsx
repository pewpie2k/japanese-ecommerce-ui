import React, { useState } from "react";
import TopBar from "../components/Header/TopBar";
import MainHeader from "../components/Header/MainHeader";
import NavigationBar from "../components/Header/NavigationBar";
import HeroSection from "../components/HeroSection";
import FeatureSection from "../components/FeatureSection";
import ProductSection from "../components/Product/ProductSection";
import Newsletter from "../components/Newsletter";
import Footer from "../components/Footer";
import ScrollTopButton from "../components/ScrollTopButton";
import QuickViewProduct from "../components/QuickViewProduct";
import mockProducts from "../mockData"; // Giả sử bạn có mock data

const Home = () => {
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleAddToCart = (product) => {
    console.log("Add to cart:", product);
  };

  const handleToggleFavorite = (product) => {
    console.log("Toggle favorite:", product);
  };

  const handleQuickView = (product) => {
    setSelectedProduct(product);
    setQuickViewOpen(true);
  };

  return (
    <>
      <TopBar />
      <MainHeader />
      <NavigationBar />
      <HeroSection />
      <FeatureSection />
      <ProductSection
        products={mockProducts}
        onAddToCart={handleAddToCart}
        onToggleFavorite={handleToggleFavorite}
        onQuickView={handleQuickView}
      />
      <Newsletter />
      <Footer />
      <ScrollTopButton />
      <QuickViewProduct
        open={quickViewOpen}
        product={selectedProduct}
        onClose={() => setQuickViewOpen(false)}
        onAddToCart={handleAddToCart}
        onToggleFavorite={handleToggleFavorite}
        onBuyNow={() => console.log("Buy now")}
      />
    </>
  );
};

export default Home;
