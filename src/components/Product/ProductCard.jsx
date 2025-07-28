import React from "react";
import { Plus, Heart, Eye } from "lucide-react";
import {
  Box,
  Card,
  CardMedia,
  CardContent,
  Typography,
  IconButton,
  Stack,
  Chip,
} from "@mui/material";
import { formatPrice } from "../../utils/formatPrice";

const ProductCard = ({
  product,
  onAddToCart,
  onToggleFavorite,
  onQuickView,
}) => {
  return (
    <Card>
      <Box position="relative">
        <CardMedia
          component="img"
          height="200"
          image={product.image}
          alt={product.name}
        />
        <IconButton
          onClick={() => onToggleFavorite(product)}
          sx={{ position: "absolute", top: 8, right: 8 }}
        >
          <Heart size={20} />
        </IconButton>
        <IconButton
          onClick={() => onQuickView(product)}
          sx={{ position: "absolute", bottom: 8, right: 8 }}
        >
          <Eye size={20} />
        </IconButton>
      </Box>
      <CardContent>
        <Typography variant="h6" noWrap>
          {product.name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {formatPrice(product.price)}
        </Typography>
        <Stack direction="row" spacing={1} mt={1}>
          {product.tags?.map((tag) => (
            <Chip key={tag} label={tag} size="small" />
          ))}
        </Stack>
        <IconButton
          onClick={() => onAddToCart(product)}
          color="primary"
          sx={{ mt: 1 }}
        >
          <Plus />
        </IconButton>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
