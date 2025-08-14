import React, { useState } from "react";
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
  Paper,
  Stack,
  Alert,
  LinearProgress,
} from "@mui/material";
import {
  ShoppingCart,
  FavoriteBorder,
  Favorite,
  Share,
  Verified,
  LocalShipping,
  Security,
  CheckCircle,
  Add,
  Remove,
  Public,
  Scale,
  Straighten,
  CalendarToday,
} from "@mui/icons-material";
import { formatPrice, getProductBadges } from "../../utils/dataTransform";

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

const ProductDetailPage = ({
  product,
  addToCart,
  toggleWishlist,
  wishlistItems,
}) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [tabValue, setTabValue] = useState(0);

  if (!product) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Không thể tải thông tin sản phẩm</Alert>
      </Container>
    );
  }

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

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
  };

  const handleToggleWishlist = () => {
    toggleWishlist(product.id);
  };

  const isInWishlist = wishlistItems.includes(product.id);
  const badges = getProductBadges(product);

  // Fallback cho images nếu không có từ API
  const productImages =
    product.images && product.images.length > 0
      ? product.images.map((img) => img.imageUrl || img)
      : [product.mainImage || product.image];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        {/* Product Images */}
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardMedia
              component="img"
              height="400"
              image={productImages[selectedImage]}
              alt={product.name}
              sx={{ objectFit: "cover" }}
            />
          </Card>

          {productImages.length > 1 && (
            <Stack
              direction="row"
              spacing={1}
              sx={{ mt: 2, overflowX: "auto" }}
            >
              {productImages.map((image, index) => (
                <Card
                  key={index}
                  sx={{
                    width: 80,
                    height: 80,
                    cursor: "pointer",
                    border: selectedImage === index ? 2 : 0,
                    borderColor: "primary.main",
                    flexShrink: 0,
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
          )}
        </Grid>

        {/* Product Info */}
        <Grid item xs={12} md={6}>
          <Box>
            {/* Badges */}
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              {product.isAuthentic && (
                <Chip
                  icon={<Verified />}
                  label="Chính hãng 100%"
                  color="success"
                  variant="outlined"
                />
              )}
              {badges.slice(0, 2).map((badge, index) => (
                <Chip
                  key={index}
                  label={badge.text}
                  color={badge.text.includes("-") ? "error" : "primary"}
                  size="small"
                />
              ))}
            </Stack>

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
                ({product.reviewCount} đánh giá)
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
              {product.originalPrice &&
                product.originalPrice > product.price && (
                  <>
                    <Typography
                      variant="h6"
                      color="text.secondary"
                      sx={{ textDecoration: "line-through" }}
                    >
                      {formatPrice(product.originalPrice)}
                    </Typography>
                    <Chip
                      label={`-${Math.round(
                        ((product.originalPrice - product.price) /
                          product.originalPrice) *
                          100
                      )}%`}
                      color="error"
                      size="small"
                    />
                  </>
                )}
            </Stack>

            {/* Product Details */}
            <List dense>
              {product.brand && (
                <ListItem>
                  <ListItemIcon>
                    <Verified />
                  </ListItemIcon>
                  <ListItemText
                    primary={`Thương hiệu: ${
                      product.brand.name || product.brandName
                    }`}
                  />
                </ListItem>
              )}
              {product.categoryInfo && (
                <ListItem>
                  <ListItemIcon>
                    <Public />
                  </ListItemIcon>
                  <ListItemText
                    primary={`Danh mục: ${
                      product.categoryInfo.name || product.categoryName
                    }`}
                  />
                </ListItem>
              )}
              {product.origin && (
                <ListItem>
                  <ListItemIcon>
                    <Public />
                  </ListItemIcon>
                  <ListItemText primary={`Xuất xứ: ${product.origin}`} />
                </ListItem>
              )}
              {product.weight && (
                <ListItem>
                  <ListItemIcon>
                    <Scale />
                  </ListItemIcon>
                  <ListItemText primary={`Trọng lượng: ${product.weight}g`} />
                </ListItem>
              )}
              {product.dimensions && (
                <ListItem>
                  <ListItemIcon>
                    <Straighten />
                  </ListItemIcon>
                  <ListItemText primary={`Kích thước: ${product.dimensions}`} />
                </ListItem>
              )}
            </List>

            <Divider sx={{ my: 2 }} />

            {/* Stock Status */}
            <Alert
              severity={product.isInStock ? "success" : "error"}
              sx={{ mb: 2 }}
            >
              {product.isInStock
                ? `Còn ${product.stock} sản phẩm có sẵn`
                : "Hết hàng"}
            </Alert>

            {/* Quantity Selector */}
            {product.isInStock && (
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
                  <IconButton
                    onClick={() => handleQuantityChange("decrease")}
                    disabled={quantity <= 1}
                  >
                    <Remove />
                  </IconButton>
                  <Typography sx={{ px: 2, minWidth: 40, textAlign: "center" }}>
                    {quantity}
                  </Typography>
                  <IconButton
                    onClick={() => handleQuantityChange("increase")}
                    disabled={quantity >= product.stock}
                  >
                    <Add />
                  </IconButton>
                </Box>
              </Stack>
            )}

            {/* Action Buttons */}
            <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<ShoppingCart />}
                sx={{ flex: 1 }}
                onClick={handleAddToCart}
                disabled={!product.isInStock}
              >
                {product.isInStock ? "Thêm vào giỏ hàng" : "Hết hàng"}
              </Button>
              <IconButton
                color="primary"
                onClick={handleToggleWishlist}
                sx={{
                  color: isInWishlist ? "error.main" : "primary.main",
                }}
              >
                {isInWishlist ? <Favorite /> : <FavoriteBorder />}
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
            <Tab label={`Đánh giá (${product.reviewCount || 0})`} />
          </Tabs>

          <TabPanel value={tabValue} index={0}>
            <Typography variant="body1" paragraph>
              {product.description || product.shortDescription}
            </Typography>

            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Thông tin chi tiết:
            </Typography>
            <List>
              {product.brand && (
                <ListItem>
                  <ListItemText
                    primary={`Thương hiệu: ${product.brand.name}`}
                  />
                </ListItem>
              )}
              {product.categoryInfo && (
                <ListItem>
                  <ListItemText
                    primary={`Danh mục: ${product.categoryInfo.name}`}
                  />
                </ListItem>
              )}
              {product.condition && (
                <ListItem>
                  <ListItemText
                    primary={`Tình trạng: ${
                      product.condition === 1 ? "Mới" : "Cũ"
                    }`}
                  />
                </ListItem>
              )}
            </List>
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" gutterBottom>
              Cách sử dụng:
            </Typography>
            <Typography variant="body1" paragraph>
              {product.usageGuide ||
                "Thông tin hướng dẫn sử dụng sẽ được cập nhật sớm."}
            </Typography>

            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>Lưu ý:</strong> Đọc kỹ hướng dẫn sử dụng trước khi sử
                dụng sản phẩm. Liên hệ với chúng tôi nếu có bất kỳ thắc mắc nào.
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
                  {product.authenticityInfo ||
                    "Sản phẩm được đảm bảo chính hãng 100% từ nhà phân phối uy tín."}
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
              {product.reviews && product.reviews.length > 0 ? (
                product.reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent>
                      <Stack direction="row" spacing={2}>
                        <Avatar
                          src={review.avatar || review.user?.avatar}
                          alt={review.userName || review.user?.firstName}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                            sx={{ mb: 1 }}
                          >
                            <Typography variant="subtitle2">
                              {review.userName ||
                                `${review.user?.firstName} ${review.user?.lastName}`}
                            </Typography>
                            <Rating
                              value={review.rating}
                              size="small"
                              readOnly
                            />
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {new Date(
                                review.date || review.createdAt
                              ).toLocaleDateString("vi-VN")}
                            </Typography>
                          </Stack>
                          <Typography variant="body2">
                            {review.comment}
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Alert severity="info">
                  Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên
                  đánh giá!
                </Alert>
              )}
            </Stack>
          </TabPanel>
        </Paper>
      </Box>

      {/* Related Products */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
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
                    image={relatedProduct.imageUrl || relatedProduct.mainImage}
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
                        ({relatedProduct.reviewCount || 0})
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
      )}
    </Container>
  );
};

export default ProductDetailPage;
