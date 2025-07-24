import React, { useState } from "react";
import { ThemeProvider, CssBaseline, Container, Box } from "@mui/material";
import theme from "./theme/theme";
import { mockCategories, mockProducts } from "./constants/mockData";
import Header from "./components/Header";
import SideDrawer from "./components/SideDrawer";
import HeroSection from "./components/HeroSection";
import CategoryChips from "./components/CategoryChips";
import ProductGrid from "./components/ProductGrid";
import FeaturesSection from "./components/FeaturesSection";
import Footer from "./components/Footer";
import NotificationBar from "./components/NotificationBar";
import ScrollTopButton from "./components/ScrollTopButton";

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const filteredProducts = mockProducts.filter((product) => {
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const showNotification = (message, type = "success") =>
    setNotification({ show: true, message, type });

  return (
    <ThemeProvider theme={theme}>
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
        categories={mockCategories}
        selectedCategory={selectedCategory}
        onCategorySelect={(cat) => {
          setSelectedCategory(cat);
          setDrawerOpen(false);
        }}
      />
      <Container
        maxWidth="lg"
        sx={{ mt: { xs: 2, md: 6 }, mb: { xs: 3, md: 6 } }}
      >
        <Box sx={{ mb: { xs: 3, md: 6 } }}>
          <HeroSection />
        </Box>
        <CategoryChips
          categories={mockCategories}
          selectedCategory={selectedCategory}
          onCategorySelect={setSelectedCategory}
        />
        <ProductGrid
          products={filteredProducts}
          onAddToCart={(product) =>
            showNotification(`${product.name} added to cart!`)
          }
          onToggleFavorite={() =>
            showNotification("Favorites updated!", "info")
          }
        />
      </Container>
      <Box sx={{ background: "#f7fafc", py: { xs: 4, md: 8 } }}>
        <Container maxWidth="lg">
          <FeaturesSection />
        </Container>
      </Box>
      <Footer />
      <NotificationBar
        notification={notification}
        onClose={() => setNotification({ ...notification, show: false })}
      />
      <ScrollTopButton />
    </ThemeProvider>
  );
}
