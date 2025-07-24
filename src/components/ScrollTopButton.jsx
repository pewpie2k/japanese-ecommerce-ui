import React from "react";
import { Box, Fab, Zoom, useScrollTrigger } from "@mui/material";
import { KeyboardArrowUp as KeyboardArrowUpIcon } from "@mui/icons-material";

export default function ScrollTopButton() {
  const trigger = useScrollTrigger({ disableHysteresis: true, threshold: 100 });
  const handleClick = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <Zoom in={trigger}>
      <Box
        onClick={handleClick}
        role="presentation"
        sx={{ position: "fixed", bottom: 16, right: 16 }}
      >
        <Fab
          size="medium"
          sx={{
            background: "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
            color: "white",
            "&:hover": {
              background: "linear-gradient(45deg, #764ba2 30%, #667eea 90%)",
              transform: "scale(1.1)",
            },
          }}
        >
          <KeyboardArrowUpIcon />
        </Fab>
      </Box>
    </Zoom>
  );
}
