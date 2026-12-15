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
import FactCheckIcon from "@mui/icons-material/FactCheck";
import EmailIcon from "@mui/icons-material/Email";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import TodayIcon from "@mui/icons-material/Today";
import ScheduleIcon from "@mui/icons-material/Schedule";
import SchoolInformationService from "@api/schoolinformation/service";
import type { SchoolInformationResponseModel } from "@api/schoolinformation/model";
import dailyAttendanceService from "@api/dailyAttendance/service";
import type { LeaveLetterItem } from "@api/dailyAttendance/model";

const GuruPiketDashboard: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const navigate = useNavigate();

    const schoolService = useMemo(() => new SchoolInformationService(), []);

    const [schoolInfos, setSchoolInfos] = useState<SchoolInformationResponseModel[]>([]);
    const [selectedSchoolInfoId, setSelectedSchoolInfoId] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [todayDate, setTodayDate] = useState("-");
    const [totalClasses, setTotalClasses] = useState(0);
    const [pendingLetters, setPendingLetters] = useState<LeaveLetterItem[]>([]);
    const [activeTodayCount, setActiveTodayCount] = useState(0);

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

        Promise.all([
            dailyAttendanceService.getMeetings(selectedSchoolInfoId),
            dailyAttendanceService.getLeaveLetters({
                id_school_information: selectedSchoolInfoId,
                status: "Menunggu",
            }),
            dailyAttendanceService.getLeaveLetters({
                id_school_information: selectedSchoolInfoId,
            }),
        ])
            .then(([meetingsRes, pendingRes, allLettersRes]) => {
                if (!mounted) return;
                setTodayDate(meetingsRes?.today || new Date().toISOString().slice(0, 10));
                setTotalClasses(Array.isArray(meetingsRes?.classes) ? meetingsRes.classes.length : 0);
                setPendingLetters(Array.isArray(pendingRes) ? pendingRes : []);
                setActiveTodayCount(
                    Array.isArray(allLettersRes)
                        ? allLettersRes.filter((l) => l.is_active_today).length
                        : 0
                );
            })
            .catch(() => {})
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, [selectedSchoolInfoId]);

    const selectedSchool = schoolInfos.find(
        (s) => (s.id_school_information || (s as any).id) === selectedSchoolInfoId
    );
    const periodeLabel = selectedSchool?.periode || selectedSchool?.name_school || "-";

    const kpiCards = [
        {
            label: "Tanggal Piket Hari Ini",
            value: todayDate,
            sub: `Periode ${periodeLabel}`,
            icon: <TodayIcon sx={{ color: "#2563eb" }} />,
            bg: isDark ? "rgba(37,99,235,0.14)" : "#eff6ff",
        },
        {
            label: "Kelas Dipantau",
            value: totalClasses,
            sub: "Buku Induk Kehadiran Harian",
            icon: <FactCheckIcon sx={{ color: "#059669" }} />,
            bg: isDark ? "rgba(5,150,105,0.14)" : "#ecfdf5",
        },
        {
            label: "Surat Izin Menunggu",
            value: pendingLetters.length,
            sub: "Perlu verifikasi Guru Piket",
            icon: <PendingActionsIcon sx={{ color: "#d97706" }} />,
            bg: isDark ? "rgba(217,119,6,0.14)" : "#fffbeb",
        },
        {
            label: "Izin Aktif Hari Ini",
            value: activeTodayCount,
            sub: "Siswa izin/sakit tanggal ini",
            icon: <EmailIcon sx={{ color: "#7c3aed" }} />,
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
                        Dashboard Guru Piket
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                        Pantau buku induk kehadiran harian, antrean surat izin siswa, dan jadwal tugas piket.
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
                        startIcon={<FactCheckIcon />}
                        onClick={() => navigate("/buku-induk-kehadiran")}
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
                        Buku Induk Harian
                    </Button>
                    <Button
                        variant="outlined"
                        size="medium"
                        startIcon={<EmailIcon />}
                        onClick={() => navigate("/surat-izin")}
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
                        Surat Izin ({pendingLetters.length})
                    </Button>
                    <Button
                        variant="outlined"
                        size="medium"
                        startIcon={<ScheduleIcon />}
                        onClick={() => navigate("/jadwal-piket")}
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
                        Jadwal Piket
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
                                    <Typography
                                        variant={typeof c.value === "string" && c.value.length > 6 ? "h6" : "h4"}
                                        sx={{ fontWeight: 800 }}
                                    >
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
                        Antrean Surat Izin Menunggu Verifikasi
                    </Typography>

                    {pendingLetters.length === 0 ? (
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
                                Tidak ada surat izin yang menunggu verifikasi saat ini.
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
                                        <TableCell sx={{ fontWeight: 700 }}>Siswa</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Kelas</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Jenis Surat</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Tanggal Izin</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 700 }}>Aksi</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {pendingLetters.slice(0, 6).map((item) => (
                                        <TableRow key={item.id_leave_letter} hover>
                                            <TableCell sx={{ fontWeight: 600 }}>{item.student_name}</TableCell>
                                            <TableCell>{item.class_name}</TableCell>
                                            <TableCell>
                                                <Chip label={item.letter_type_name} size="small" color="warning" variant="outlined" />
                                            </TableCell>
                                            <TableCell>
                                                {item.start_date === item.end_date
                                                    ? item.start_date
                                                    : `${item.start_date} s/d ${item.end_date}`}
                                            </TableCell>
                                            <TableCell align="right">
                                                <Button
                                                    size="small"
                                                    variant="text"
                                                    onClick={() => navigate("/surat-izin")}
                                                    sx={{ textTransform: "none", fontWeight: 700 }}
                                                >
                                                    Proses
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

export default GuruPiketDashboard;
