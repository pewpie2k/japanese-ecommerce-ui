import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  Grid,
  Box,
  Typography,
  IconButton,
  Button,
  Chip,
  Stack,
  Zoom,
  Fade,
} from "@mui/material";
import {
  Close as CloseIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  ShoppingCart as ShoppingCartIcon,
  FlashOn as FlashOnIcon,
  LocalOffer as LocalOfferIcon,
} from "@mui/icons-material";

export default function QuickViewProduct({
  open = false,
  product,
  onClose,
  onAddToCart,
  onToggleFavorite,
  onBuyNow,
}) {
  const [setIsImageLoaded] = useState(false);

  if (!product) return null;

  const handleAddToCart = () => {
    if (onAddToCart) onAddToCart({ ...product, quantity: 1 });
  };

  const handleBuyNow = () => {
    if (onBuyNow) {
      onBuyNow({ ...product, quantity: 1 });
    } else {
      handleAddToCart();
      if (onClose) onClose();
    }
  };

  const handleToggleFavorite = () => {
    if (onToggleFavorite) onToggleFavorite(product.id);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          maxHeight: "95vh",
          overflow: "hidden",
        },
      }}
      TransitionComponent={Zoom}
      transitionDuration={400}
    >
      <DialogContent sx={{ p: 0, position: "relative" }}>
        {/* Close Button */}
        <IconButton
          onClick={onClose}
          sx={{
            position: "absolute",
            top: 16,
            right: 16,
            zIndex: 10,
            background: "rgba(255,255,255,0.9)",
            backdropFilter: "blur(10px)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            "&:hover": {
              background: "rgba(255,255,255,1)",
              transform: "scale(1.1)",
            },
          }}
        >
          <CloseIcon />
        </IconButton>

        <Grid container sx={{ minHeight: 600 }}>
          {/* Product Image */}
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                position: "relative",
                height: { xs: 400, md: 600 },
                background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
                overflow: "hidden",
              }}
            >
              <Fade in timeout={600}>
                <img
                  src={product.image}
                  alt={product.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                  onLoad={() => setIsImageLoaded(true)}
                />
              </Fade>

              {/* Badges */}
              <Box
                sx={{
                  position: "absolute",
                  top: 20,
                  left: 20,
                  display: "flex",
                  gap: 1,
                }}
              >
                {product.isNew && (
                  <Chip
                    icon={<FlashOnIcon sx={{ fontSize: "0.9rem" }} />}
                    label="MỚI"
                    size="medium"
                    sx={{
                      background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
                      color: "white",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                      border: "2px solid rgba(255,255,255,0.3)",
                    }}
                  />
                )}
                {product.discount && (
                  <Chip
                    icon={<LocalOfferIcon sx={{ fontSize: "0.9rem" }} />}
                    label={`-${product.discount}%`}
                    size="medium"
                    sx={{
                      background:
                        "linear-gradient(45deg, #f093fb 0%, #f5576c 100%)",
                      color: "white",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                      border: "2px solid rgba(255,255,255,0.3)",
                    }}
                  />
                )}
              </Box>

              {/* Favorite Button */}
              <IconButton
                onClick={handleToggleFavorite}
                sx={{
                  position: "absolute",
                  bottom: 20,
                  right: 20,
                  background: "rgba(255,255,255,0.95)",
                  backdropFilter: "blur(10px)",
                  boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
                  width: 56,
                  height: 56,
                  "&:hover": {
                    background: "rgba(255,255,255,1)",
                    transform: "scale(1.1)",
                  },
                }}
              >
                {product.isFavorite ? (
                  <FavoriteIcon sx={{ color: "#E53E3E", fontSize: "1.5rem" }} />
                ) : (
                  <FavoriteBorderIcon sx={{ fontSize: "1.5rem" }} />
                )}
              </IconButton>
            </Box>
          </Grid>

          {/* Product Info */}
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                p: { xs: 3, md: 4 },
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Name */}
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  mb: 3,
                  lineHeight: 1.2,
                  color: "text.primary",
                }}
              >
                {product.name}
              </Typography>

              {/* Description */}
              <Typography
                variant="body1"
                sx={{
                  color: "text.secondary",
                  mb: 4,
                  lineHeight: 1.7,
                  fontSize: "1.05rem",
                }}
              >
                {product.description}
              </Typography>

              {/* Price */}
              <Box sx={{ mb: 4 }}>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}
                >
                  <Typography
                    variant="h3"
                    sx={{
                      color: "#E53E3E",
                      fontWeight: 800,
                      fontSize: { xs: "2rem", md: "2.5rem" },
                    }}
                  >
                    ¥{product.price.toLocaleString()}
                  </Typography>
                  {product.originalPrice && (
                    <Typography
                      variant="h6"
                      sx={{
                        color: "#A0AEC0",
                        textDecoration: "line-through",
                        fontWeight: 500,
                      }}
                    >
                      ¥{product.originalPrice.toLocaleString()}
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* Action Buttons */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{ mt: "auto" }}
              >
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<ShoppingCartIcon />}
                  onClick={handleAddToCart}
                  sx={{
                    py: 2,
                    px: 4,
                    fontSize: "1rem",
                    fontWeight: 700,
                    borderWidth: 2,
                    borderRadius: 3,
                    textTransform: "uppercase",
                    "&:hover": {
                      borderWidth: 2,
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
                    },
                  }}
                >
                  Thêm vào giỏ
                </Button>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleBuyNow}
                  sx={{
                    py: 2,
                    px: 4,
                    fontSize: "1rem",
                    fontWeight: 700,
                    borderRadius: 3,
                    textTransform: "uppercase",
                    background:
                      "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
                    boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
                    "&:hover": {
                      background:
                        "linear-gradient(45deg, #764ba2 30%, #667eea 90%)",
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 25px rgba(102, 126, 234, 0.6)",
                    },
                  }}
                >
                  Mua ngay
                </Button>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
}
