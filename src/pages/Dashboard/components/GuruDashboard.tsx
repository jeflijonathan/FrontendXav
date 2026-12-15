import React, { useEffect, useMemo, useState } from "react";
import {
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Grid,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import EventNoteIcon from "@mui/icons-material/EventNote";
import ClassIcon from "@mui/icons-material/Class";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import ScheduleIcon from "@mui/icons-material/Schedule";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import GradingIcon from "@mui/icons-material/Grading";
import SchoolInformationService from "@api/schoolinformation/service";
import { AttendanceService } from "@api/attendance/service";
import type { TeachingSlot } from "@api/attendance/model";

const DAY_MAP_ID: Record<number, string> = {
    0: "Minggu",
    1: "Senin",
    2: "Selasa",
    3: "Rabu",
    4: "Kamis",
    5: "Jumat",
    6: "Sabtu",
};

const GuruDashboard: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const navigate = useNavigate();

    const schoolService = useMemo(() => new SchoolInformationService(), []);
    const attendanceService = useMemo(() => new AttendanceService(), []);

    const [loading, setLoading] = useState(true);
    const [periodeLabel, setPeriodeLabel] = useState("-");
    const [slots, setSlots] = useState<TeachingSlot[]>([]);

    const todayName = DAY_MAP_ID[new Date().getDay()] || "Senin";

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        schoolService.getAll(
            {
                onSuccess: async (res: any) => {
                    const list = Array.isArray(res?.data) ? res.data : [];
                    const active = list.find((s: any) => s.status) || list[0];
                    if (!active?.id) {
                        if (mounted) setLoading(false);
                        return;
                    }
                    if (mounted) setPeriodeLabel(active.periode || active.name_school || "-");
                    const teachingSlots = await attendanceService.getTeachingSlots(active.id);
                    if (mounted) {
                        setSlots(teachingSlots || []);
                        setLoading(false);
                    }
                },
                onError: () => {
                    if (mounted) setLoading(false);
                },
            },
            { params: { limit: 20 } }
        );
        return () => {
            mounted = false;
        };
    }, [schoolService, attendanceService]);

    const todaySlots = useMemo(
        () =>
            slots
                .filter((s) => (s.day || "").trim().toLowerCase() === todayName.toLowerCase())
                .sort((a, b) => Number(a.jp) - Number(b.jp)),
        [slots, todayName]
    );

    const uniqueClasses = useMemo(
        () => Array.from(new Set(slots.map((s) => s.class_name).filter(Boolean))),
        [slots]
    );

    const uniqueSubjects = useMemo(
        () => Array.from(new Set(slots.map((s) => s.subject_name).filter(Boolean))),
        [slots]
    );

    const kpiCards = [
        {
            label: `Jadwal Hari Ini (${todayName})`,
            value: todaySlots.length,
            sub: "Sesi / JP mengajar hari ini",
            icon: <ScheduleIcon sx={{ color: "#2563eb" }} />,
            bg: isDark ? "rgba(37,99,235,0.14)" : "#eff6ff",
        },
        {
            label: "Kelas Diampu",
            value: uniqueClasses.length,
            sub: "Rombongan belajar aktif",
            icon: <ClassIcon sx={{ color: "#059669" }} />,
            bg: isDark ? "rgba(5,150,105,0.14)" : "#ecfdf5",
        },
        {
            label: "Mata Pelajaran",
            value: uniqueSubjects.length,
            sub: "Mapel yang diajarkan",
            icon: <MenuBookIcon sx={{ color: "#d97706" }} />,
            bg: isDark ? "rgba(217,119,6,0.14)" : "#fffbeb",
        },
        {
            label: "Total Jam / Minggu",
            value: slots.length,
            sub: `Periode ${periodeLabel}`,
            icon: <EventNoteIcon sx={{ color: "#7c3aed" }} />,
            bg: isDark ? "rgba(124,58,237,0.14)" : "#f5f3ff",
        },
    ];

    return (
        <Card
            variant="outlined"
            sx={{
                mb: 3.5,
                p: { xs: 2, md: 3 },
                borderRadius: 3.5,
                bgcolor: isDark ? "#141416" : "#ffffff",
                borderColor: isDark ? "#27272a" : "#e2e8f0",
            }}
        >
            <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", md: "center" }}
                spacing={2}
                sx={{ mb: 2.5 }}
            >
                <Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                            Dashboard Guru Pengajar
                        </Typography>
                        <Chip label={`Periode ${periodeLabel}`} size="small" color="primary" variant="outlined" />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                        Ringkasan jadwal mengajar hari ini, kelas diampu, dan akses cepat presensi serta nilai.
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Button
                        variant="contained"
                        size="small"
                        startIcon={<QrCodeScannerIcon />}
                        onClick={() => navigate("/presensi-siswa")}
                        sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                    >
                        Catat Presensi
                    </Button>
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<GradingIcon />}
                        onClick={() => navigate("/nilai-akademik")}
                        sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                    >
                        Nilai Akademik
                    </Button>
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<ScheduleIcon />}
                        onClick={() => navigate("/jadwal-guru-mengajar")}
                        sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                    >
                        Jadwal Mengajar
                    </Button>
                </Stack>
            </Stack>

            {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                    <CircularProgress size={30} />
                </Box>
            ) : (
                <>
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                        {kpiCards.map((c, idx) => (
                            <Grid key={idx} size={{ xs: 12, sm: 6, md: 3 }}>
                                <Box
                                    sx={{
                                        p: 2,
                                        borderRadius: 2.5,
                                        border: "1px solid",
                                        borderColor: isDark ? "#27272a" : "#e2e8f0",
                                        bgcolor: isDark ? "#18181b" : "#f8fafc",
                                        height: "100%",
                                    }}
                                >
                                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                                            {c.label}
                                        </Typography>
                                        <Box sx={{ p: 0.75, borderRadius: 1.5, bgcolor: c.bg, display: "flex" }}>
                                            {c.icon}
                                        </Box>
                                    </Stack>
                                    <Typography variant="h4" sx={{ fontWeight: 800 }}>
                                        {c.value}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {c.sub}
                                    </Typography>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>

                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.25 }}>
                        Jadwal Mengajar Hari Ini ({todayName})
                    </Typography>

                    {todaySlots.length === 0 ? (
                        <Box
                            sx={{
                                p: 2.5,
                                borderRadius: 2,
                                border: "1px dashed",
                                borderColor: isDark ? "#3f3f46" : "#cbd5e1",
                                textAlign: "center",
                            }}
                        >
                            <Typography variant="body2" color="text.secondary">
                                Tidak ada jadwal mengajar pada hari {todayName}.
                            </Typography>
                        </Box>
                    ) : (
                        <TableContainer
                            sx={{
                                borderRadius: 2,
                                border: "1px solid",
                                borderColor: isDark ? "#27272a" : "#e2e8f0",
                            }}
                        >
                            <Table size="small">
                                <TableHead>
                                    <TableRow sx={{ bgcolor: isDark ? "#18181b" : "#f8fafc" }}>
                                        <TableCell sx={{ fontWeight: 700 }}>JP</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Waktu</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Kelas</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Mata Pelajaran</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 700 }}>Aksi</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {todaySlots.map((slot, idx) => (
                                        <TableRow key={idx} hover>
                                            <TableCell>
                                                <Chip label={`JP ${slot.jp}`} size="small" color="primary" variant="outlined" />
                                            </TableCell>
                                            <TableCell>{slot.time_range || "-"}</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>{slot.class_name}</TableCell>
                                            <TableCell>{slot.subject_name}</TableCell>
                                            <TableCell align="right">
                                                <Button
                                                    size="small"
                                                    variant="text"
                                                    onClick={() => navigate("/presensi-siswa")}
                                                    sx={{ textTransform: "none", fontWeight: 700 }}
                                                >
                                                    Buka Presensi
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </>
            )}
        </Card>
    );
};

export default GuruDashboard;
