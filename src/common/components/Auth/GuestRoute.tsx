import React from "react";
import { Navigate } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import useAuthStore from "@common/store/useAuthStore";

interface GuestRouteProps {
  children: React.ReactNode;
}

/**
 * Mencegah user yang sudah login kembali ke halaman login / landing page.
 * Jika sesi masih aktif, otomatis diarahkan ke /dashboard tanpa perlu login ulang.
 */
export const GuestRoute: React.FC<GuestRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  if (isLoading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "background.default",
        }}
      >
        <CircularProgress size={36} />
      </Box>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default GuestRoute;
