import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Chip,
  Paper,
  InputBase,
  Badge,
  Container,
  useMediaQuery,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  Tooltip,
} from "@mui/material";
import {
  Menu as MenuIcon,
  ShoppingCart as ShoppingCartIcon,
  AccountCircle,
  Search as SearchIcon,
  Notifications as NotificationsIcon,
  FavoriteBorder as FavoriteIcon,
  Close as CloseIcon,
  Person as PersonIcon,
  Settings as SettingsIcon,
  ExitToApp as LogoutIcon,
} from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";

export default function ProfessionalHeader({
  onMenuClick,
  cartItems = 0,
  onSearch,
  searchQuery = "",
  notificationCount = 0,
  favoriteCount = 0,
  user = null,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 50;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrolled]);

  // Profile menu items
  const profileMenuItems = [
    { icon: <PersonIcon />, text: "Tài khoản", action: () => {} },
    { icon: <SettingsIcon />, text: "Cài đặt", action: () => {} },
    { icon: <LogoutIcon />, text: "Đăng xuất", action: () => {} },
  ];

  const LogoSectionWithImage = () => (
    <Box
      sx={{ display: "flex", alignItems: "center", minWidth: "fit-content" }}
    >
      <IconButton
        edge="start"
        onClick={onMenuClick}
        sx={{
          mr: { xs: 1, md: 2 },
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          width: { xs: 40, md: 44 },
          height: { xs: 40, md: 44 },
          boxShadow: "0 4px 15px rgba(102, 126, 234, 0.3)",
          "&:hover": {
            background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
            transform: "scale(1.05)",
            boxShadow: "0 6px 20px rgba(102, 126, 234, 0.4)",
          },
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <MenuIcon sx={{ fontSize: { xs: 20, md: 24 } }} />
      </IconButton>

      {/* Logo SVG */}
      <Box sx={{ display: "flex", alignItems: "center", ml: { xs: 0, md: 1 } }}>
        <img
          src="/assets/sakura-home.svg"
          alt="Sakura Home Logo"
          style={{
            height: isMobile ? "32px" : "40px",
            width: "auto",
            cursor: "pointer",
            transition: "transform 0.2s ease",
            // Thêm filter để có thể thay đổi màu SVG nếu cần
            // filter: "brightness(0) saturate(100%) invert(27%) sepia(51%) saturate(2878%) hue-rotate(346deg) brightness(104%) contrast(97%)",
          }}
          onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
          onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
        />

        <Chip
          label="Premium"
          size="small"
          sx={{
            ml: 1,
            background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
            color: "white",
            fontSize: "0.7rem",
            height: { xs: 18, md: 20 },
            fontWeight: 600,
            "& .MuiChip-label": {
              px: { xs: 0.5, md: 1 },
            },
            boxShadow: "0 2px 8px rgba(255, 107, 107, 0.3)",
          }}
        />
      </Box>
    </Box>
  );

  const LogoSectionWithSVGComponent = () => (
    <Box
      sx={{ display: "flex", alignItems: "center", minWidth: "fit-content" }}
    >
      <IconButton
        edge="start"
        onClick={onMenuClick}
        sx={{
          mr: { xs: 1, md: 2 },
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          width: { xs: 40, md: 44 },
          height: { xs: 40, md: 44 },
          boxShadow: "0 4px 15px rgba(102, 126, 234, 0.3)",
          "&:hover": {
            background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
            transform: "scale(1.05)",
            boxShadow: "0 6px 20px rgba(102, 126, 234, 0.4)",
          },
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <MenuIcon sx={{ fontSize: { xs: 20, md: 24 } }} />
      </IconButton>

      <Box sx={{ display: "flex", alignItems: "center", ml: { xs: 0, md: 1 } }}>
        {/* SVG như React component - có thể thay đổi màu dễ dàng */}
        <Box
          sx={{
            height: { xs: 32, md: 40 },
            width: "auto",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            "& svg": {
              height: "100%",
              width: "auto",
              transition: "transform 0.2s ease",
            },
            "&:hover svg": {
              transform: "scale(1.05)",
            },
          }}
        >
          {/* <LogoSVG /> */} {/* Uncomment khi đã import */}
        </Box>

        <Chip
          label="Premium"
          size="small"
          sx={{
            ml: 1,
            background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
            color: "white",
            fontSize: "0.7rem",
            height: { xs: 18, md: 20 },
            fontWeight: 600,
            "& .MuiChip-label": {
              px: { xs: 0.5, md: 1 },
            },
            boxShadow: "0 2px 8px rgba(255, 107, 107, 0.3)",
          }}
        />
      </Box>
    </Box>
  );

  const SearchSection = () => (
    <Box
      sx={{
        flexGrow: 1,
        maxWidth: { xs: "none", md: 500 },
        mx: { xs: 1, md: 4 },
        minWidth: 0,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          display: "flex",
          alignItems: "center",
          background: scrolled
            ? "rgba(255, 255, 255, 0.95)"
            : "rgba(255, 255, 255, 0.9)",
          border: searchFocused ? "2px solid #E53E3E" : "2px solid transparent",
          borderRadius: 25,
          backdropFilter: "blur(10px)",
          boxShadow: searchFocused
            ? "0 8px 25px rgba(229, 62, 62, 0.2)"
            : "0 2px 10px rgba(0, 0, 0, 0.1)",
          "&:hover": {
            border: "2px solid #E53E3E",
            transform: "scale(1.01)",
            boxShadow: "0 6px 20px rgba(229, 62, 62, 0.15)",
          },
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <SearchIcon
          sx={{
            ml: { xs: 1.5, md: 2 },
            color: searchFocused ? "#E53E3E" : "#666",
            fontSize: { xs: 20, md: 24 },
            transition: "color 0.2s ease",
          }}
        />
        <InputBase
          placeholder={isMobile ? "Tìm kiếm..." : "Tìm kiếm sản phẩm..."}
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          sx={{
            ml: 1,
            flex: 1,
            py: { xs: 1.2, md: 1.5 },
            px: 1,
            fontSize: { xs: "0.9rem", md: "0.95rem" },
            "& input::placeholder": {
              color: "#999",
              opacity: 1,
            },
          }}
        />
      </Paper>
    </Box>
  );

  const ActionsSection = () => (
    <Box
      sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, md: 1 } }}
    >
      {/* Notifications - Hidden on mobile */}
      {!isMobile && (
        <Tooltip title="Thông báo" arrow>
          <IconButton
            sx={{
              background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
              color: "white",
              width: 44,
              height: 44,
              boxShadow: "0 4px 15px rgba(79, 172, 254, 0.3)",
              "&:hover": {
                background: "linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)",
                transform: "scale(1.1)",
                boxShadow: "0 6px 20px rgba(79, 172, 254, 0.4)",
              },
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            <Badge
              badgeContent={notificationCount}
              color="error"
              sx={{
                "& .MuiBadge-badge": {
                  fontSize: "0.7rem",
                  minWidth: 18,
                  height: 18,
                },
              }}
            >
              <NotificationsIcon sx={{ fontSize: 22 }} />
            </Badge>
          </IconButton>
        </Tooltip>
      )}

      {/* Favorites - Hidden on mobile */}
      {!isMobile && (
        <Tooltip title="Yêu thích" arrow>
          <IconButton
            sx={{
              background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
              color: "white",
              width: 44,
              height: 44,
              boxShadow: "0 4px 15px rgba(240, 147, 251, 0.3)",
              "&:hover": {
                background: "linear-gradient(135deg, #f5576c 0%, #f093fb 100%)",
                transform: "scale(1.1)",
                boxShadow: "0 6px 20px rgba(240, 147, 251, 0.4)",
              },
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            <Badge
              badgeContent={favoriteCount}
              color="error"
              sx={{
                "& .MuiBadge-badge": {
                  fontSize: "0.7rem",
                  minWidth: 18,
                  height: 18,
                },
              }}
            >
              <FavoriteIcon sx={{ fontSize: 22 }} />
            </Badge>
          </IconButton>
        </Tooltip>
      )}

      {/* Shopping Cart */}
      <Tooltip title="Giỏ hàng" arrow>
        <IconButton
          sx={{
            background:
              "linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%)",
            color: "#E53E3E",
            width: { xs: 40, md: 44 },
            height: { xs: 40, md: 44 },
            boxShadow: "0 4px 15px rgba(255, 154, 158, 0.4)",
            "&:hover": {
              background: "linear-gradient(135deg, #fecfef 0%, #ff9a9e 100%)",
              transform: "scale(1.1)",
              boxShadow: "0 6px 20px rgba(255, 154, 158, 0.5)",
            },
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <Badge
            badgeContent={cartItems}
            color="error"
            sx={{
              "& .MuiBadge-badge": {
                fontSize: "0.7rem",
                minWidth: { xs: 16, md: 18 },
                height: { xs: 16, md: 18 },
                background: "linear-gradient(45deg, #E53E3E, #ff6b6b)",
              },
            }}
          >
            <ShoppingCartIcon sx={{ fontSize: { xs: 20, md: 22 } }} />
          </Badge>
        </IconButton>
      </Tooltip>

      {/* Profile */}
      <Tooltip title={user ? user.name : "Tài khoản"} arrow>
        <IconButton
          onClick={() => setProfileMenuOpen(true)}
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            width: { xs: 40, md: 44 },
            height: { xs: 40, md: 44 },
            boxShadow: "0 4px 15px rgba(102, 126, 234, 0.3)",
            "&:hover": {
              background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
              transform: "scale(1.1)",
              boxShadow: "0 6px 20px rgba(102, 126, 234, 0.4)",
            },
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          {user?.avatar ? (
            <Avatar
              src={user.avatar}
              sx={{ width: { xs: 32, md: 36 }, height: { xs: 32, md: 36 } }}
            />
          ) : (
            <AccountCircle sx={{ fontSize: { xs: 20, md: 22 } }} />
          )}
        </IconButton>
      </Tooltip>
    </Box>
  );
  const LogoSection = LogoSectionWithImage;
  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          background: scrolled
            ? "rgba(255, 255, 255, 0.98)"
            : "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(20px)",
          borderBottom: scrolled
            ? "1px solid rgba(0, 0, 0, 0.12)"
            : "1px solid rgba(0, 0, 0, 0.06)",
          boxShadow: scrolled
            ? "0 8px 32px rgba(0, 0, 0, 0.12)"
            : "0 4px 20px rgba(0, 0, 0, 0.08)",
          transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
          zIndex: theme.zIndex.appBar,
        }}
      >
        <Container maxWidth="xl">
          <Toolbar
            sx={{
              py: { xs: 0.5, md: 1 },
              px: { xs: 1, sm: 2 },
              minHeight: { xs: 64, md: 72 },
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <LogoSection />
            <SearchSection />
            <ActionsSection />
          </Toolbar>
        </Container>
      </AppBar>

      {/* Profile Menu Drawer */}
      <Drawer
        anchor="right"
        open={profileMenuOpen}
        onClose={() => setProfileMenuOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: 280, sm: 320 },
            background: "linear-gradient(180deg, #667eea 0%, #764ba2 100%)",
            color: "white",
          },
        }}
      >
        <Box sx={{ p: 3 }}>
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 3,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Tài Khoản
            </Typography>
            <IconButton
              onClick={() => setProfileMenuOpen(false)}
              sx={{ color: "white" }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {/* User Info */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              mb: 3,
              p: 2,
              bgcolor: "rgba(255,255,255,0.1)",
              borderRadius: 2,
            }}
          >
            <Avatar src={user?.avatar} sx={{ width: 50, height: 50, mr: 2 }}>
              {user?.name?.charAt(0) || "U"}
            </Avatar>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {user?.name || "Khách hàng"}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                {user?.email || "guest@jashop.com"}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ bgcolor: "rgba(255,255,255,0.2)", mb: 2 }} />

          {/* Menu Items */}
          <List sx={{ p: 0 }}>
            {profileMenuItems.map((item, index) => (
              <ListItem
                key={index}
                onClick={item.action}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  cursor: "pointer",
                  "&:hover": {
                    backgroundColor: "rgba(255,255,255,0.1)",
                  },
                  transition: "background-color 0.2s ease",
                }}
              >
                <ListItemIcon sx={{ color: "white", minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  sx={{ "& .MuiTypography-root": { fontWeight: 500 } }}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  );
}
