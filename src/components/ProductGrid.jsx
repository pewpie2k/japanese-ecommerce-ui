import React from "react";
import {
  Grid,
  Card,
  Box,
  CardMedia,
  CardContent,
  Typography,
  CardActions,
  Button,
  Slide,
  Chip,
  IconButton,
} from "@mui/material";
import {
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  ShoppingCart as ShoppingCartIcon,
  Star as StarIcon,
} from "@mui/icons-material";

export default function ProductGrid({
  products,
  onAddToCart,
  onToggleFavorite,
}) {
  if (!products.length) {
    return (
      <Box textAlign="center" py={8}>
        <Box sx={{ fontSize: "4rem", mb: 2, opacity: 0.3 }}>🔍</Box>
        <Typography variant="h6" sx={{ mb: 1 }}>
          No products found
        </Typography>
        <Typography color="text.secondary">
          Try changing the search keywords or filter.
        </Typography>
      </Box>
    );
  }

  return (
    <Grid container spacing={3}>
      {products.map((product, index) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
          <Slide direction="up" in timeout={200 * (index + 1)}>
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                position: "relative",
                overflow: "visible",
              }}
            >
              <Box sx={{ position: "relative", overflow: "hidden" }}>
                <CardMedia
                  component="img"
                  height="220"
                  image={product.image}
                  alt={product.name}
                  sx={{
                    transition: "transform 0.3s ease",
                    "&:hover": { transform: "scale(1.1)" },
                  }}
                />
                <Box
                  sx={{
                    position: "absolute",
                    top: 12,
                    left: 12,
                    display: "flex",
                    gap: 1,
                  }}
                >
                  {product.isNew && (
                    <Chip
                      label="NEW"
                      size="small"
                      sx={{
                        background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
                        color: "white",
                        fontWeight: 600,
                      }}
                    />
                  )}
                  {product.discount && (
                    <Chip
                      label={`-${product.discount}%`}
                      size="small"
                      sx={{
                        background:
                          "linear-gradient(45deg, #f093fb 0%, #f5576c 100%)",
                        color: "white",
                        fontWeight: 600,
                      }}
                    />
                  )}
                </Box>
                <IconButton
                  sx={{
                    position: "absolute",
                    top: 12,
                    right: 12,
                    background: "rgba(255,255,255,0.9)",
                    backdropFilter: "blur(10px)",
                    "&:hover": {
                      background: "rgba(255,255,255,1)",
                      transform: "scale(1.1)",
                    },
                  }}
                  onClick={() =>
                    onToggleFavorite && onToggleFavorite(product.id)
                  }
                >
                  {product.isFavorite ? (
                    <FavoriteIcon sx={{ color: "#E53E3E" }} />
                  ) : (
                    <FavoriteBorderIcon />
                  )}
                </IconButton>
              </Box>
              <CardContent sx={{ flexGrow: 1, p: 3 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: "#667eea",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  {product.category}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    mt: 1,
                    mb: 2,
                    fontWeight: 600,
                    fontSize: "1.1rem",
                    lineHeight: 1.3,
                  }}
                >
                  {product.name}
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <Box sx={{ display: "flex", mr: 1 }}>
                    {[...Array(5)].map((_, i) => (
                      <StarIcon
                        key={i}
                        sx={{
                          fontSize: "1rem",
                          color:
                            i < Math.round(product.rating)
                              ? "#FFD700"
                              : "#E2E8F0",
                        }}
                      />
                    ))}
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    ({product.reviews})
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography
                    variant="h6"
                    sx={{ color: "#E53E3E", fontWeight: 700 }}
                  >
                    ¥{product.price.toLocaleString()}
                  </Typography>
                  {product.originalPrice && (
                    <Typography
                      variant="body2"
                      sx={{ color: "#A0AEC0", textDecoration: "line-through" }}
                    >
                      ¥{product.originalPrice.toLocaleString()}
                    </Typography>
                  )}
                </Box>
              </CardContent>
              <CardActions sx={{ p: 3, pt: 0 }}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<ShoppingCartIcon />}
                  onClick={() => onAddToCart(product)}
                  sx={{
                    background:
                      "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
                    py: 1.2,
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    "&:hover": {
                      background:
                        "linear-gradient(45deg, #764ba2 30%, #667eea 90%)",
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  Add to cart
                </Button>
              </CardActions>
            </Card>
          </Slide>
        </Grid>
      ))}
    </Grid>
  );
}
