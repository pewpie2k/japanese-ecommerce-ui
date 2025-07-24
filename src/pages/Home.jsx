import { useState } from "react";
import { products, categories } from "../constants/mockData";
import Header from "../components/Header";
import SideDrawer from "../components/SideDrawer";
import HeroSection from "../components/HeroSection";
import CategoryChips from "../components/CategoryChips";
import ProductGrid from "../components/ProductGrid";
import FeaturesSection from "../components/FeaturesSection";
import Footer from "../components/Footer";
import Notification from "../components/NotificationBar";
import { CssBaseline, Container, Box } from "@mui/material";

function Home() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const filteredProducts = products.filter(
    (product) =>
      (selectedCategory === "all" || product.category === selectedCategory) &&
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Notification
  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    setTimeout(
      () => setNotification({ show: false, message: "", type: "success" }),
      3000
    );
  };

  return (
    <>
      <CssBaseline />
      <Header
        onMenuClick={() => setDrawerOpen(true)}
        cartItems={2}
        onSearch={setSearchQuery}
        searchQuery={searchQuery}
      />
      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategorySelect={(cat) => {
          setSelectedCategory(cat);
          setDrawerOpen(false);
        }}
      />
      <Container maxWidth="lg">
        <Box mt={4}>
          <HeroSection />
          <CategoryChips
            categories={categories}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
          />
          <ProductGrid
            products={filteredProducts}
            onAddToCart={(product) =>
              showNotification(`${product.name} has been added to cart!`)
            }
            onToggleFavorite={() => {}}
          />
        </Box>
      </Container>
      <FeaturesSection />
      <Footer />
      <Notification
        notification={notification}
        onClose={() => setNotification({ show: false })}
      />
    </>
  );
}
export default Home;
