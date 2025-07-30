import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  Chip,
  Rating,
  Divider,
  Tab,
  Tabs,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Paper,
  Stack,
  Alert,
  LinearProgress,
} from "@mui/material";
import {
  ShoppingCart,
  FavoriteBorder,
  Share,
  Verified,
  LocalShipping,
  Security,
  Schedule,
  Info,
  ExpandMore,
  Star,
  Person,
  CalendarToday,
  Scale,
  Straighten,
  Public,
  CheckCircle,
  Add,
  Remove,
} from "@mui/icons-material";

// Mock data dựa trên ProductDetailDto
const mockProductData = {
  id: 1,
  name: "Serum Vitamin C Klairs Freshly Juiced",
  description:
    "Serum Vitamin C Klairs với 5% Vitamin C tự nhiên, giúp làm sáng da, chống oxy hóa và cải thiện tông màu da hiệu quả.",
  price: 450000,
  originalPrice: 550000,
  imageUrl: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=500",
  images: [
    "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=500",
    "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=500",
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500",
  ],
  stock: 50,
  categoryName: "Serum & Tinh Chất",
  brandName: "Klairs",
  rating: 4.8,
  totalReviews: 324,

  // Thông tin từ ProductDetailDto
  origin: "Hàn Quốc",
  isAuthentic: true,
  authenticityInfo:
    "Sản phẩm chính hãng được nhập khẩu trực tiếp từ Klairs Korea. Có tem chống hàng giả và mã QR kiểm tra.",
  usageGuide:
    "Sử dụng 2-3 giọt serum sau bước toner, massage nhẹ nhàng lên mặt và cổ. Sử dụng 1-2 lần/ngày, tốt nhất là buổi tối.",
  expiryDate: "2026-12-31",
  weight: 35,
  dimensions: "3.5cm x 3.5cm x 10cm",
  metaTitle: "Serum Vitamin C Klairs - Làm sáng da chính hãng",
  metaDescription:
    "Serum Vitamin C Klairs chính hãng, làm sáng da, chống oxy hóa hiệu quả. Xuất xứ Hàn Quốc, cam kết 100% authentic.",

  reviews: [
    {
      id: 1,
      userName: "Minh Anh",
      rating: 5,
      comment: "Sản phẩm rất tốt, da sáng lên rõ rệt sau 2 tuần sử dụng",
      date: "2024-01-15",
      avatar:
        "https://images.unsplash.com/photo-1494790108755-2616b612b098?w=100",
    },
    {
      id: 2,
      userName: "Thu Thảo",
      rating: 4,
      comment: "Chất lượng ổn, giao hàng nhanh. Sẽ mua lại",
      date: "2024-01-10",
      avatar:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    },
  ],

  relatedProducts: [
    {
      id: 2,
      name: "Toner Klairs Supple Preparation",
      price: 320000,
      imageUrl:
        "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300",
      rating: 4.7,
    },
    {
      id: 3,
      name: "Moisturizer Klairs Rich Moist",
      price: 380000,
      imageUrl:
        "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=300",
      rating: 4.6,
    },
  ],
};

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`product-tabpanel-${index}`}
      aria-labelledby={`product-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const ProductDetailPage = () => {
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setProduct(mockProductData);
      setLoading(false);
    }, 1000);
  }, []);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleQuantityChange = (action) => {
    if (action === "increase" && quantity < product.stock) {
      setQuantity(quantity + 1);
    } else if (action === "decrease" && quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
        <Typography variant="h6" align="center" sx={{ mt: 2 }}>
          Đang tải thông tin sản phẩm...
        </Typography>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Không thể tải thông tin sản phẩm</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        {/* Product Images */}
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardMedia
              component="img"
              height="400"
              image={product.images[selectedImage]}
              alt={product.name}
              sx={{ objectFit: "cover" }}
            />
          </Card>

          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            {product.images.map((image, index) => (
              <Card
                key={index}
                sx={{
                  width: 80,
                  height: 80,
                  cursor: "pointer",
                  border: selectedImage === index ? 2 : 0,
                  borderColor: "primary.main",
                }}
                onClick={() => setSelectedImage(index)}
              >
                <CardMedia
                  component="img"
                  height="80"
                  image={image}
                  alt={`${product.name} ${index + 1}`}
                />
              </Card>
            ))}
          </Stack>
        </Grid>

        {/* Product Info */}
        <Grid item xs={12} md={6}>
          <Box>
            {/* Authenticity Badge */}
            {product.isAuthentic && (
              <Chip
                icon={<Verified />}
                label="Chính hãng 100%"
                color="success"
                variant="outlined"
                sx={{ mb: 2 }}
              />
            )}

            <Typography variant="h4" component="h1" gutterBottom>
              {product.name}
            </Typography>

            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
              sx={{ mb: 2 }}
            >
              <Rating value={product.rating} precision={0.1} readOnly />
              <Typography variant="body2" color="text.secondary">
                ({product.totalReviews} đánh giá)
              </Typography>
            </Stack>

            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
              sx={{ mb: 3 }}
            >
              <Typography variant="h5" color="primary" fontWeight="bold">
                {formatPrice(product.price)}
              </Typography>
              {product.originalPrice && (
                <Typography
                  variant="h6"
                  color="text.secondary"
                  sx={{ textDecoration: "line-through" }}
                >
                  {formatPrice(product.originalPrice)}
                </Typography>
              )}
              {product.originalPrice && (
                <Chip
                  label={`-${Math.round(
                    (1 - product.price / product.originalPrice) * 100
                  )}%`}
                  color="error"
                  size="small"
                />
              )}
            </Stack>

            {/* Product Details */}
            <List dense>
              <ListItem>
                <ListItemIcon>
                  <Public />
                </ListItemIcon>
                <ListItemText primary={`Xuất xứ: ${product.origin}`} />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Scale />
                </ListItemIcon>
                <ListItemText primary={`Trọng lượng: ${product.weight}g`} />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Straighten />
                </ListItemIcon>
                <ListItemText primary={`Kích thước: ${product.dimensions}`} />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CalendarToday />
                </ListItemIcon>
                <ListItemText
                  primary={`Hạn sử dụng: ${new Date(
                    product.expiryDate
                  ).toLocaleDateString("vi-VN")}`}
                />
              </ListItem>
            </List>

            <Divider sx={{ my: 2 }} />

            {/* Quantity Selector */}
            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
              sx={{ mb: 3 }}
            >
              <Typography variant="body1">Số lượng:</Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  border: 1,
                  borderColor: "divider",
                  borderRadius: 1,
                }}
              >
                <IconButton onClick={() => handleQuantityChange("decrease")}>
                  <Remove />
                </IconButton>
                <Typography sx={{ px: 2, minWidth: 40, textAlign: "center" }}>
                  {quantity}
                </Typography>
                <IconButton onClick={() => handleQuantityChange("increase")}>
                  <Add />
                </IconButton>
              </Box>
              <Typography variant="body2" color="text.secondary">
                ({product.stock} sản phẩm có sẵn)
              </Typography>
            </Stack>

            {/* Action Buttons */}
            <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<ShoppingCart />}
                sx={{ flex: 1 }}
              >
                Thêm vào giỏ hàng
              </Button>
              <IconButton color="primary">
                <FavoriteBorder />
              </IconButton>
              <IconButton color="primary">
                <Share />
              </IconButton>
            </Stack>

            {/* Guarantees */}
            <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <CheckCircle color="success" fontSize="small" />
                  <Typography variant="body2">
                    Cam kết chính hãng 100%
                  </Typography>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <LocalShipping color="primary" fontSize="small" />
                  <Typography variant="body2">
                    Miễn phí vận chuyển đơn từ 500k
                  </Typography>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Security color="info" fontSize="small" />
                  <Typography variant="body2">Đổi trả trong 30 ngày</Typography>
                </Stack>
              </Stack>
            </Paper>
          </Box>
        </Grid>
      </Grid>

      {/* Product Details Tabs */}
      <Box sx={{ mt: 6 }}>
        <Paper>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="Mô tả sản phẩm" />
            <Tab label="Hướng dẫn sử dụng" />
            <Tab label="Thông tin xác thực" />
            <Tab label={`Đánh giá (${product.reviews.length})`} />
          </Tabs>

          <TabPanel value={tabValue} index={0}>
            <Typography variant="body1" paragraph>
              {product.description}
            </Typography>

            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Thông tin chi tiết:
            </Typography>
            <List>
              <ListItem>
                <ListItemText primary={`Thương hiệu: ${product.brandName}`} />
              </ListItem>
              <ListItem>
                <ListItemText primary={`Danh mục: ${product.categoryName}`} />
              </ListItem>
              <ListItem>
                <ListItemText primary={`Xuất xứ: ${product.origin}`} />
              </ListItem>
            </List>
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" gutterBottom>
              Cách sử dụng:
            </Typography>
            <Typography variant="body1" paragraph>
              {product.usageGuide}
            </Typography>

            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>Lưu ý:</strong> Nên patch test trước khi sử dụng. Tránh
                vùng mắt. Sử dụng kem chống nắng khi dùng sản phẩm này vào ban
                ngày.
              </Typography>
            </Alert>
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <Stack spacing={3}>
              <Alert severity="success" icon={<Verified />}>
                <Typography variant="h6" gutterBottom>
                  Sản phẩm chính hãng được xác thực
                </Typography>
                <Typography variant="body2">
                  {product.authenticityInfo}
                </Typography>
              </Alert>

              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Thông tin bảo hành & cam kết:
                  </Typography>
                  <List>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <ListItemText primary="Nhập khẩu chính hãng từ nhà phân phối độc quyền" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <ListItemText primary="Tem chống hàng giả và mã QR kiểm tra" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <ListItemText primary="Đổi trả miễn phí nếu phát hiện hàng giả" />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Stack>
          </TabPanel>

          <TabPanel value={tabValue} index={3}>
            <Stack spacing={3}>
              {product.reviews.map((review) => (
                <Card key={review.id}>
                  <CardContent>
                    <Stack direction="row" spacing={2}>
                      <Avatar src={review.avatar} alt={review.userName} />
                      <Box sx={{ flex: 1 }}>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          sx={{ mb: 1 }}
                        >
                          <Typography variant="subtitle2">
                            {review.userName}
                          </Typography>
                          <Rating value={review.rating} size="small" readOnly />
                          <Typography variant="caption" color="text.secondary">
                            {new Date(review.date).toLocaleDateString("vi-VN")}
                          </Typography>
                        </Stack>
                        <Typography variant="body2">
                          {review.comment}
                        </Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </TabPanel>
        </Paper>
      </Box>

      {/* Related Products */}
      <Box sx={{ mt: 6 }}>
        <Typography variant="h5" gutterBottom>
          Sản phẩm liên quan
        </Typography>
        <Grid container spacing={3}>
          {product.relatedProducts.map((relatedProduct) => (
            <Grid item xs={12} sm={6} md={4} key={relatedProduct.id}>
              <Card
                sx={{
                  height: "100%",
                  cursor: "pointer",
                  "&:hover": { transform: "translateY(-4px)" },
                  transition: "transform 0.2s",
                }}
              >
                <CardMedia
                  component="img"
                  height="200"
                  image={relatedProduct.imageUrl}
                  alt={relatedProduct.name}
                />
                <CardContent>
                  <Typography variant="h6" noWrap gutterBottom>
                    {relatedProduct.name}
                  </Typography>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ mb: 1 }}
                  >
                    <Rating
                      value={relatedProduct.rating}
                      size="small"
                      readOnly
                    />
                    <Typography variant="caption">
                      ({relatedProduct.rating})
                    </Typography>
                  </Stack>
                  <Typography variant="h6" color="primary">
                    {formatPrice(relatedProduct.price)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Container>
  );
};

export default ProductDetailPage;
