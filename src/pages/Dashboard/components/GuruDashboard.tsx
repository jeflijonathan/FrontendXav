import React, { useEffect, useMemo, useState } from "react";
import {
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Grid,
    MenuItem,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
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
import type { SchoolInformationResponseModel } from "@api/schoolinformation/model";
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

    const [schoolInfos, setSchoolInfos] = useState<SchoolInformationResponseModel[]>([]);
    const [selectedSchoolInfoId, setSelectedSchoolInfoId] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [slots, setSlots] = useState<TeachingSlot[]>([]);

    const todayName = DAY_MAP_ID[new Date().getDay()] || "Senin";

    useEffect(() => {
        let mounted = true;
        schoolService.getAll(
            {
                onSuccess: (res: any) => {
                    if (!mounted) return;
                    const list: SchoolInformationResponseModel[] = Array.isArray(res?.data)
                        ? res.data
                        : Array.isArray(res)
                        ? res
                        : [];
                    setSchoolInfos(list);
                    const active = list.find((s) => s.status === true) || list[0];
                    const activeId = active?.id_school_information || (active as any)?.id || "";
                    if (activeId) {
                        setSelectedSchoolInfoId(activeId);
                    } else {
                        setLoading(false);
                    }
                },
                onError: () => {
                    if (mounted) setLoading(false);
                },
            },
            { params: { limit: 50 } }
        );
        return () => {
            mounted = false;
        };
    }, [schoolService]);

    useEffect(() => {
        if (!selectedSchoolInfoId) return;
        let mounted = true;
        setLoading(true);
        attendanceService.getTeachingSlots(selectedSchoolInfoId).then((teachingSlots) => {
            if (mounted) {
                setSlots(teachingSlots || []);
                setLoading(false);
            }
        });
        return () => {
            mounted = false;
        };
    }, [selectedSchoolInfoId, attendanceService]);

    const selectedSchool = schoolInfos.find(
        (s) => (s.id_school_information || (s as any).id) === selectedSchoolInfoId
    );
    const periodeLabel = selectedSchool?.periode || selectedSchool?.name_school || "-";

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
                direction={{ xs: "column", lg: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", lg: "center" }}
                spacing={2}
                sx={{ mb: 3 }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        Dashboard Guru Pengajar
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                        Ringkasan jadwal mengajar hari ini, kelas diampu, dan akses cepat presensi serta nilai.
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 1.25,
                        alignItems: "center",
                        width: { xs: "100%", lg: "auto" },
                    }}
                >
                    <TextField
                        select
                        size="small"
                        label="Periode"
                        value={selectedSchoolInfoId}
                        onChange={(e) => setSelectedSchoolInfoId(e.target.value)}
                        sx={{ width: { xs: "100%", sm: 185 } }}
                    >
                        {schoolInfos.map((info) => {
                            const id = info.id_school_information || (info as any).id;
                            return (
                                <MenuItem key={id} value={id}>
                                    {info.periode || info.name_school}
                                    {info.status ? " (Aktif)" : ""}
                                </MenuItem>
                            );
                        })}
                    </TextField>
                    <Button
                        variant="contained"
                        size="medium"
                        startIcon={<QrCodeScannerIcon />}
                        onClick={() => navigate("/presensi-siswa")}
                        sx={{
                            textTransform: "none",
                            fontWeight: 700,
                            borderRadius: 2,
                            whiteSpace: "nowrap",
                            height: 40,
                            flex: { xs: "1 1 auto", sm: "0 0 auto" },
                            minWidth: "fit-content",
                        }}
                    >
                        Catat Presensi
                    </Button>
                    <Button
                        variant="outlined"
                        size="medium"
                        startIcon={<GradingIcon />}
                        onClick={() => navigate("/nilai-akademik")}
                        sx={{
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: 2,
                            whiteSpace: "nowrap",
                            height: 40,
                            flex: { xs: "1 1 auto", sm: "0 0 auto" },
                            minWidth: "fit-content",
                        }}
                    >
                        Nilai Akademik
                    </Button>
                    <Button
                        variant="outlined"
                        size="medium"
                        startIcon={<ScheduleIcon />}
                        onClick={() => navigate("/jadwal-guru-mengajar")}
                        sx={{
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: 2,
                            whiteSpace: "nowrap",
                            height: 40,
                            flex: { xs: "1 1 auto", sm: "0 0 auto" },
                            minWidth: "fit-content",
                        }}
                    >
                        Jadwal Mengajar
                    </Button>
                </Box>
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
                                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5} sx={{ mb: 1.25 }}>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, lineHeight: 1.35 }}>
                                            {c.label}
                                        </Typography>
                                        <Box sx={{ p: 0.85, borderRadius: 1.75, bgcolor: c.bg, display: "flex", flexShrink: 0 }}>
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
