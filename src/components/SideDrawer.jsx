import React from "react";
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";

export default function SideDrawer({
  open,
  onClose,
  categories,
  selectedCategory,
  onCategorySelect,
}) {
  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 280,
          background: "linear-gradient(180deg, #667eea 0%, #764ba2 100%)",
          color: "white",
        },
      }}
    >
      <Box sx={{ p: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Categories
          </Typography>
          <IconButton onClick={onClose} sx={{ color: "white" }}>
            <CloseIcon />
          </IconButton>
        </Box>
        <List sx={{ p: 0 }}>
          {categories.map((cat) => (
            <ListItemButton
              key={cat.id}
              selected={selectedCategory === cat.id}
              onClick={() => onCategorySelect(cat.id)}
              sx={{
                borderRadius: 2,
                mb: 1,
                "&.Mui-selected": { background: "rgba(255,255,255,0.2)" },
                "&:hover": { background: "rgba(255,255,255,0.1)" },
              }}
            >
              <ListItemText
                primary={cat.name}
                sx={{ "& .MuiTypography-root": { fontWeight: 500 } }}
              />
            </ListItemButton>
          ))}
        </List>
      </Box>
    </Drawer>
  );
}
