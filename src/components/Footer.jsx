import React from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Button,
  InputBase,
} from "@mui/material";

export default function Footer() {
  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #2D3748 0%, #1A202C 100%)",
        color: "white",
        py: 8,
        mt: 8,
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Typography
              variant="h5"
              sx={{
                mb: 3,
                fontWeight: 800,
                background: "linear-gradient(45deg, #FFD700, #FFA500)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              JA SHOP
            </Typography>
            <Typography
              sx={{ mb: 3, lineHeight: 1.7, color: "rgba(255,255,255,0.8)" }}
            >
              Bringing the beauty of Japanese tradition and modernity to the
              world.
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              {["Facebook", "Instagram", "Twitter"].map((social) => (
                <Button
                  key={social}
                  variant="outlined"
                  size="small"
                  sx={{
                    borderColor: "rgba(255,255,255,0.3)",
                    color: "rgba(255,255,255,0.8)",
                    "&:hover": {
                      borderColor: "#FFD700",
                      color: "#FFD700",
                      transform: "translateY(-2px)",
                    },
                    transition: "all 0.2s ease",
                  }}
                >
                  {social}
                </Button>
              ))}
            </Box>
          </Grid>
          <Grid item xs={12} md={2}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Categories
            </Typography>
            {[
              "Traditional Crafts",
              "Modern Design",
              "Home & Living",
              "Fashion",
            ].map((item) => (
              <Typography
                key={item}
                sx={{
                  mb: 1,
                  color: "rgba(255,255,255,0.7)",
                  cursor: "pointer",
                  "&:hover": { color: "#FFD700", transform: "translateX(5px)" },
                  transition: "all 0.2s ease",
                }}
              >
                {item}
              </Typography>
            ))}
          </Grid>
          <Grid item xs={12} md={3}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Customer Support
            </Typography>
            {["Contact", "Shipping Info", "Returns & Refunds", "FAQ"].map(
              (item) => (
                <Typography
                  key={item}
                  sx={{
                    mb: 1,
                    color: "rgba(255,255,255,0.7)",
                    cursor: "pointer",
                    "&:hover": {
                      color: "#FFD700",
                      transform: "translateX(5px)",
                    },
                    transition: "all 0.2s ease",
                  }}
                >
                  {item}
                </Typography>
              )
            )}
          </Grid>
          <Grid item xs={12} md={3}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Newsletter
            </Typography>
            <Typography sx={{ mb: 2, color: "rgba(255,255,255,0.7)" }}>
              Get updates on new products and special offers
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <InputBase
                placeholder="Your email"
                sx={{
                  flex: 1,
                  background: "rgba(255,255,255,0.1)",
                  color: "white",
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  "&::placeholder": { color: "rgba(255,255,255,0.5)" },
                }}
              />
              <Button
                variant="contained"
                sx={{
                  background: "linear-gradient(45deg, #FFD700, #FFA500)",
                  color: "#2D3748",
                  fontWeight: 600,
                  "&:hover": {
                    background: "linear-gradient(45deg, #FFA500, #FFD700)",
                    transform: "scale(1.05)",
                  },
                }}
              >
                Subscribe
              </Button>
            </Box>
          </Grid>
        </Grid>
        <Box
          sx={{
            textAlign: "center",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            mt: 6,
            pt: 4,
          }}
        >
          <Typography sx={{ color: "rgba(255,255,255,0.6)" }}>
            © 2025 JA SHOP. All rights reserved. | Designed by Modern UI Team
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
