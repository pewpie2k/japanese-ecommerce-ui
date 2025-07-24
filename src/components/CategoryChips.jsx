import React from "react";
import { Box, Typography, Chip, Fade } from "@mui/material";

export default function CategoryChips({
  categories,
  selectedCategory,
  onCategorySelect,
}) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        Product Categories
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {categories.map((cat, index) => (
          <Fade in timeout={300 * (index + 1)} key={cat.id}>
            <Chip
              label={cat.name}
              clickable
              onClick={() => onCategorySelect(cat.id)}
              sx={{
                py: 2,
                px: 1,
                fontSize: "0.9rem",
                fontWeight: 500,
                background:
                  selectedCategory === cat.id
                    ? "linear-gradient(45deg, #667eea 30%, #764ba2 90%)"
                    : "rgba(255,255,255,0.8)",
                color: selectedCategory === cat.id ? "white" : "#2D3748",
                border:
                  selectedCategory === cat.id ? "none" : "2px solid #E2E8F0",
                "&:hover": {
                  background:
                    selectedCategory === cat.id
                      ? "linear-gradient(45deg, #764ba2 30%, #667eea 90%)"
                      : "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
                  color: "white",
                  transform: "translateY(-2px)",
                },
                transition: "all 0.2s ease",
              }}
            />
          </Fade>
        ))}
      </Box>
    </Box>
  );
}
