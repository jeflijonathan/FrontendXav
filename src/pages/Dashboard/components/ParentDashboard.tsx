import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Grid,
    LinearProgress,
    Stack,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import TableChartIcon from "@mui/icons-material/TableChart";
import EmailIcon from "@mui/icons-material/Email";
import PersonIcon from "@mui/icons-material/Person";
import SchoolIcon from "@mui/icons-material/School";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ParentService from "@api/parent/service";
import type { ParentMeProfileModel } from "@api/parent/model";

const ParentDashboard: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const navigate = useNavigate();
    const parentService = useMemo(() => new ParentService(), []);

    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState<ParentMeProfileModel | null>(null);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        let active = true;
        setLoading(true);
        parentService
            .getMyProfile()
            .then((res) => {
                if (active) setProfile(res);
            })
            .catch((err: any) => {
                if (active) setError(err?.message || "Gagal memuat data portal orang tua.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [parentService]);

    return (
        <Stack spacing={2.5} sx={{ mb: 3 }}>
            <Card
                variant="outlined"
                sx={{
                    p: 2.5,
                    borderRadius: 3,
                    bgcolor: isDark ? "#141416" : "#ffffff",
                    borderColor: isDark ? "#27272a" : "#e2e8f0",
                }}
            >
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2}
                    sx={{ alignItems: { md: "center" }, justifyContent: "space-between" }}
                >
                    <Box>
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                            Portal Orang Tua / Wali Siswa
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Pantau kehadiran putra/putri Anda secara real-time, kelola surat izin, dan perbarui profil Anda.
                        </Typography>
                    </Box>
                    <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap" }} useFlexGap>
                        <Button
                            variant="contained"
                            startIcon={<TableChartIcon />}
                            onClick={() => navigate("/buku-induk-kehadiran")}
                            sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                        >
                            Pantau Kehadiran Anak
                        </Button>
                        <Button
                            variant="outlined"
                            startIcon={<EmailIcon />}
                            onClick={() => navigate("/surat-izin")}
                            sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                        >
                            Kirim &amp; Riwayat Surat Izin
                        </Button>
                        <Button
                            variant="outlined"
                            color="secondary"
                            startIcon={<PersonIcon />}
                            onClick={() => navigate("/dashboard-profile")}
                            sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                        >
                            Profil Saya
                        </Button>
                    </Stack>
                </Stack>
            </Card>

            {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                    <CircularProgress size={28} />
                </Box>
            ) : error ? (
                <Alert severity="error">{error}</Alert>
            ) : !profile?.children?.length ? (
                <Alert severity="info">
                    Belum ada data putra/putri yang tertaut dengan akun Anda. Hubungi Tata Usaha / Admin sekolah untuk menautkan data siswa.
                </Alert>
            ) : (
                <Grid container spacing={2}>
                    {profile.children.map((child) => {
                        const att = child.attendance_summary;
                        const isLow = att.total > 0 && att.percentage < 95;
                        return (
                            <Grid key={child.id} size={{ xs: 12, md: profile.children.length === 1 ? 12 : 6 }}>
                                <Card
                                    variant="outlined"
                                    sx={{
                                        p: 2.5,
                                        borderRadius: 3,
                                        bgcolor: isDark ? "#141416" : "#ffffff",
                                        borderColor: isLow
                                            ? "warning.main"
                                            : isDark
                                            ? "#27272a"
                                            : "#e2e8f0",
                                    }}
                                >
                                    <Stack spacing={2}>
                                        <Stack
                                            direction="row"
                                            spacing={1.5}
                                            sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}
                                        >
                                            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                                                <Avatar sx={{ bgcolor: "primary.main", width: 44, height: 44 }}>
                                                    <SchoolIcon />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                                                        {child.name}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        NIS: {child.nis}
                                                        {child.nisn ? ` • NISN: ${child.nisn}` : ""} • Kelas:{" "}
                                                        <strong>{child.class_name}</strong>
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                            <Chip
                                                size="small"
                                                icon={isLow ? <WarningAmberIcon /> : <CheckCircleIcon />}
                                                color={isLow ? "warning" : "success"}
                                                label={`Kehadiran: ${att.percentage}%`}
                                                sx={{ fontWeight: 800 }}
                                            />
                                        </Stack>

                                        <Box>
                                            <LinearProgress
                                                variant="determinate"
                                                value={Math.min(100, Math.max(0, att.percentage))}
                                                color={isLow ? "warning" : "success"}
                                                sx={{ height: 8, borderRadius: 4 }}
                                            />
                                        </Box>

                                        {isLow && (
                                            <Alert severity="warning" sx={{ py: 0.5 }}>
                                                Persentase kehadiran anak Anda di bawah <strong>95%</strong>. Mohon pantau kehadiran atau hubungi wali kelas / pembimbing konseling.
                                            </Alert>
                                        )}

                                        <Grid container spacing={1.5}>
                                            {[
                                                { label: "Hadir (H)", val: att.hadir, color: "success.main" },
                                                { label: "Izin (I)", val: att.izin, color: "info.main" },
                                                { label: "Sakit (S)", val: att.sakit, color: "warning.main" },
                                                { label: "Alpa (A)", val: att.alpa, color: "error.main" },
                                            ].map((stat) => (
                                                <Grid key={stat.label} size={{ xs: 6, sm: 3 }}>
                                                    <Box
                                                        sx={{
                                                            p: 1.25,
                                                            borderRadius: 2,
                                                            border: "1px solid",
                                                            borderColor: "divider",
                                                            textAlign: "center",
                                                        }}
                                                    >
                                                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                                            {stat.label}
                                                        </Typography>
                                                        <Typography variant="h6" sx={{ fontWeight: 900, color: stat.color }}>
                                                            {stat.val}
                                                        </Typography>
                                                    </Box>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    </Stack>
                                </Card>
                            </Grid>
                        );
                    })}
                </Grid>
            )}
        </Stack>
    );
};

export default ParentDashboard;
