import { useState } from "react";
import { CssBaseline } from "@mui/material";
import theme from "./theme/theme";
import { ThemeProvider } from "@mui/material/styles";
import { mockProducts, mockCategories } from "./constants/mockData";

import TopBar from "./components/Header/TopBar";
import NavigationBar from "./components/Header/NavigationBar";
import HeroSection from "./components/HeroSection";
import ProductSection from "./components/Product/ProductSection";
import FeaturesSection from "./components/FeatureSection";
import Footer from "./components/Footer";
import NotificationBar from "./components/NotificationBar";
import ScrollTopButton from "./components/ScrollTopButton";
import QuickViewProduct from "./components/QuickViewProduct";

function App() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const filteredProducts = mockProducts.filter((product) => {
    const matchCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    const matchSearch = product.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const showNotification = (message, type = "success") =>
    setNotification({ show: true, message, type });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <TopBar />
      <NavigationBar
        cartItems={2}
        onSearch={setSearchQuery}
        searchQuery={searchQuery}
      />
      <HeroSection />

      <ProductSection
        products={filteredProducts}
        onAddToCart={(product) => {
          showNotification(`${product.name} đã được thêm vào giỏ hàng!`);
        }}
        onToggleFavorite={() =>
          showNotification("Cập nhật mục yêu thích", "info")
        }
        onQuickView={(product) => setQuickViewProduct(product)}
      />

      {/* QUICK VIEW */}
      <QuickViewProduct
        open={Boolean(quickViewProduct)}
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(product) => {
          showNotification(`${product.name} đã được thêm vào giỏ hàng!`);
          setQuickViewProduct(null);
        }}
        onToggleFavorite={() => {
          showNotification("Cập nhật mục yêu thích", "info");
        }}
        onBuyNow={(product) => {
          showNotification(`Mua ngay: ${product.name}`);
          setQuickViewProduct(null);
        }}
      />

      <FeaturesSection />
      <Footer />
      <NotificationBar
        notification={notification}
        onClose={() => setNotification({ ...notification, show: false })}
      />
      <ScrollTopButton />
    </ThemeProvider>
  );
}

export default App;
