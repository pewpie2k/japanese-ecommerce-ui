import React from "react";
import { Box, Container, Typography, Button, Fade } from "@mui/material";

export default function HeroSection() {
  return (
    <Box
      sx={{
        position: "relative",
        height: { xs: 400, md: 500 },
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        borderRadius: 4,
        overflow: "hidden",
        mt: 12,
        mb: 6,
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background:
            "radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 107, 107, 0.3) 0%, transparent 50%)",
        }}
      />
      <Container
        maxWidth="md"
        sx={{ textAlign: "center", position: "relative", zIndex: 1 }}
      >
        <Fade in timeout={1000}>
          <Typography
            variant="h3"
            sx={{
              color: "white",
              mb: 3,
              fontSize: { xs: "2.5rem", md: "3.5rem" },
              textShadow: "0 4px 20px rgba(0,0,0,0.3)",
            }}
          >
            Experience Japanese
            <Box
              component="span"
              sx={{
                display: "block",
                background: "linear-gradient(45deg, #FFD700, #FFA500)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Elegance
            </Box>
          </Typography>
        </Fade>
        <Fade in timeout={1500}>
          <Typography
            variant="h6"
            sx={{ color: "rgba(255,255,255,0.9)", mb: 4 }}
          >
            Discover genuine Japanese products with the highest quality.
          </Typography>
        </Fade>
        <Fade in timeout={2000}>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Button
              variant="contained"
              size="large"
              sx={{
                background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
                px: 4,
                py: 1.5,
                fontSize: "1.1rem",
                "&:hover": {
                  background: "linear-gradient(45deg, #4ECDC4, #FF6B6B)",
                  transform: "scale(1.05)",
                },
              }}
            >
              Shop Now
            </Button>
            <Button
              variant="outlined"
              size="large"
              sx={{
                borderColor: "white",
                color: "white",
                px: 4,
                py: 1.5,
                fontSize: "1.1rem",
                "&:hover": {
                  backgroundColor: "rgba(255,255,255,0.1)",
                  borderColor: "white",
                },
              }}
            >
              Explore
            </Button>
          </Box>
        </Fade>
      </Container>
    </Box>
  );
}
