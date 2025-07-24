import React from "react";
import { Snackbar, Alert } from "@mui/material";

export default function NotificationBar({ notification, onClose }) {
  return (
    <Snackbar
      open={notification.show}
      autoHideDuration={4000}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
    >
      <Alert
        onClose={onClose}
        severity={notification.type}
        variant="filled"
        sx={{
          borderRadius: 3,
          fontWeight: 500,
          "& .MuiAlert-icon": { fontSize: "1.2rem" },
        }}
      >
        {notification.message}
      </Alert>
    </Snackbar>
  );
}
