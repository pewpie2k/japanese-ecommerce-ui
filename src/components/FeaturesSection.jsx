import React from "react";
import { Box, Container, Typography, Grid, Fade, Paper } from "@mui/material";
import { LocalShipping, VerifiedUser, SupportAgent } from "@mui/icons-material";

export default function FeaturesSection() {
  const features = [
    {
      icon: <LocalShipping sx={{ fontSize: 50 }} />,
      title: "Free Shipping",
      description: "Nationwide free delivery for orders over ¥5,000",
      gradient: "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
    },
    {
      icon: <VerifiedUser sx={{ fontSize: 50 }} />,
      title: "Quality Guarantee",
      description: "30-day return & refund policy",
      gradient: "linear-gradient(45deg, #f093fb 0%, #f5576c 100%)",
    },
    {
      icon: <SupportAgent sx={{ fontSize: 50 }} />,
      title: "24/7 Support",
      description: "Contact us anytime for assistance",
      gradient: "linear-gradient(45deg, #4facfe 0%, #00f2fe 100%)",
    },
  ];
  return (
    <Box
      sx={{
        py: 8,
        mt: 8,
        background: "linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)",
      }}
    >
      <Container maxWidth="lg">
        <Typography
          variant="h4"
          textAlign="center"
          sx={{ mb: 6, fontWeight: 700 }}
        >
          Why Choose Us?
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Fade in timeout={500 * (index + 1)}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    textAlign: "center",
                    height: "100%",
                    background: "rgba(255,255,255,0.8)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    backdropFilter: "blur(20px)",
                    borderRadius: 4,
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-10px)",
                      boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "inline-flex",
                      p: 2,
                      borderRadius: 3,
                      background: feature.gradient,
                      color: "white",
                      mb: 3,
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    {feature.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    {feature.description}
                  </Typography>
                </Paper>
              </Fade>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
