import React from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  InputAdornment,
  Alert,
  Divider,
} from "@mui/material";
import { Visibility, VisibilityOff, FamilyRestroom, Lock, Badge } from "@mui/icons-material";
import { Link } from "react-router-dom";
import AuthLayout from "@common/layouts/AuthLayout";
import AuthBrandPanel from "../components/AuthBrandPanel";
import useLoginOrangTua from "./hook/useLoginOrangTua";

export const LoginOrangTua: React.FC = () => {
  const {
    form: {
      register,
      formState: { errors },
    },
    isLoading,
    serverError,
    showPassword,
    toggleShowPassword,
    onSubmit,
  } = useLoginOrangTua();

  const formContent = (
    <Box sx={{ width: "100%", maxWidth: 440, mx: "auto" }}>
      {/* Portal Switcher Navigation */}
      <Box
        sx={{
          display: "flex",
          p: 0.5,
          mb: 4,
          borderRadius: 2.5,
          bgcolor: (theme) => (theme.palette.mode === "dark" ? "#18181b" : "grey.100"),
          border: "1px solid",
          borderColor: (theme) => (theme.palette.mode === "dark" ? "#27272a" : "grey.200"),
        }}
      >
        <Button
          fullWidth
          component={Link}
          to="/login/pegawai"
          size="small"
          color="inherit"
          sx={{
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 500,
            color: "text.secondary",
          }}
        >
          Pegawai & Guru
        </Button>
        <Button
          fullWidth
          component={Link}
          to="/login/siswa"
          size="small"
          color="inherit"
          sx={{
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 500,
            color: "text.secondary",
          }}
        >
          Siswa
        </Button>
        <Button
          fullWidth
          variant="contained"
          size="small"
          sx={{
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 700,
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          }}
        >
          Orang Tua
        </Button>
      </Box>

      {/* Header */}
      <Box sx={{ mb: 3.5 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "text.primary", mb: 1 }}>
          Masuk Akun Orang Tua
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Masukkan <strong>Username</strong> dan kata sandi untuk memantau kehadiran anak serta mengirim surat izin.
        </Typography>
      </Box>

      {serverError && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {serverError}
        </Alert>
      )}

      {/* Form */}
      <form onSubmit={onSubmit} noValidate>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          <TextField
            {...register("username")}
            label="Username Orang Tua"
            placeholder="Masukkan username akun orang tua"
            fullWidth
            size="medium"
            error={Boolean(errors.username)}
            helperText={errors.username?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <FamilyRestroom color="primary" />
                  </InputAdornment>
                ),
              },
            }}
          />

          <TextField
            {...register("password")}
            type={showPassword ? "text" : "password"}
            label="Kata Sandi"
            placeholder="Masukkan kata sandi akun"
            fullWidth
            size="medium"
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="primary" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={toggleShowPassword} edge="end" size="small">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={isLoading}
            sx={{
              mt: 1,
              py: 1.5,
              borderRadius: 2.5,
              textTransform: "none",
              fontWeight: 700,
              fontSize: "1rem",
              boxShadow: "0 4px 12px rgba(25, 118, 210, 0.25)",
            }}
          >
            {isLoading ? "Memproses Masuk..." : "Masuk ke Portal Orang Tua"}
          </Button>
        </Box>
      </form>

      <Divider sx={{ my: 4 }}>
        <Typography variant="caption" color="text.secondary">
          Bukan Orang Tua?
        </Typography>
      </Divider>

      <Box sx={{ textAlign: "center" }}>
        <Button
          component={Link}
          to="/login/pegawai"
          variant="outlined"
          color="inherit"
          fullWidth
          startIcon={<Badge color="primary" />}
          sx={{
            py: 1.2,
            borderRadius: 2.5,
            textTransform: "none",
            fontWeight: 600,
            borderColor: "divider",
          }}
        >
          Masuk Melalui Portal Pegawai (NIY)
        </Button>
      </Box>
    </Box>
  );

  return (
    <AuthLayout
      brandContent={<AuthBrandPanel portalType="siswa" />}
      formContent={formContent}
    />
  );
};

export default LoginOrangTua;
