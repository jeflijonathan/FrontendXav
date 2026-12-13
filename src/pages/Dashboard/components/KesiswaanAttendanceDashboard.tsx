import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Grid,
    InputAdornment,
    MenuItem,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import AssessmentIcon from "@mui/icons-material/Assessment";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import SearchIcon from "@mui/icons-material/Search";
import SchoolIcon from "@mui/icons-material/School";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { snackbar } from "@utils/snackbar";
import SchoolInformationService from "@api/schoolinformation/service";
import type { SchoolInformationResponseModel } from "@api/schoolinformation/model";
import dailyAttendanceService from "@api/dailyAttendance/service";
import type { KesiswaanDashboardResponse } from "@api/dailyAttendance/model";

const KesiswaanAttendanceDashboard: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const [schoolInfos, setSchoolInfos] = useState<SchoolInformationResponseModel[]>([]);
    const [selectedSchoolInfoId, setSelectedSchoolInfoId] = useState("");
    const [selectedClassId, setSelectedClassId] = useState("");
    const [semester, setSemester] = useState<"ALL" | "GANJIL" | "GENAP">("ALL");
    const [search, setSearch] = useState("");
    const [data, setData] = useState<KesiswaanDashboardResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);

    useEffect(() => {
        const schoolService = new SchoolInformationService();
        schoolService.getAll({
            onSuccess: (res: any) => {
                const list: SchoolInformationResponseModel[] = Array.isArray(res?.data)
                    ? res.data
                    : Array.isArray(res)
                    ? res
                    : [];
                const active = list.find((s) => s.status === true) || list[0];
                setSchoolInfos(list);
                if (active) {
                    setSelectedSchoolInfoId(active.id_school_information);
                }
            },
            onError: () => {},
        });
    }, []);

    useEffect(() => {
        if (!selectedSchoolInfoId) return;
        let cancelled = false;
        setLoading(true);
        dailyAttendanceService
            .getKesiswaanDashboard(selectedSchoolInfoId, selectedClassId || undefined, semester)
            .then((res) => {
                if (cancelled) return;
                setData(res);
                if (!selectedClassId && res.selected_class_id) {
                    setSelectedClassId(res.selected_class_id);
                }
            })
            .catch((err) => {
                console.error("Gagal memuat dashboard kesiswaan:", err);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [selectedSchoolInfoId, selectedClassId, semester]);

    const filteredStudents = useMemo(() => {
        const rows = data?.student_recap || [];
        const q = search.trim().toLowerCase();
        if (!q) return rows;
        return rows.filter(
            (r) =>
                r.name.toLowerCase().includes(q) ||
                r.nis.toLowerCase().includes(q) ||
                r.nisn.toLowerCase().includes(q) ||
                r.class_name.toLowerCase().includes(q)
        );
    }, [data, search]);

    const maxMonthlyAbsent = useMemo(() => {
        const list = data?.monthly_recap || [];
        const m = Math.max(...list.map((x) => x.jumlah_absen), 0);
        return m > 0 ? m : 5;
    }, [data]);

    const handleExportExcel = async () => {
        if (!selectedSchoolInfoId || !data) return;
        setExporting(true);
        try {
            const blob = await dailyAttendanceService.exportKesiswaanDashboardExcel(
                selectedSchoolInfoId,
                selectedClassId || undefined,
                semester
            );
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `Rekapitulasi_Kehadiran_Siswa_${(data.periode || "Periode").replace(/[/\\]/g, "-")}.xlsx`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
            snackbar.success("File Excel rekapitulasi kehadiran siswa berhasil diunduh.");
        } catch (err: any) {
            const status = err?.response?.status;
            if (status === 404) {
                snackbar.error(
                    "Endpoint export Excel (.xlsx + grafik) belum aktif di server backend. Silakan restart server backend terlebih dahulu."
                );
            } else {
                snackbar.error(err?.message || "Gagal mengekspor file Excel.");
            }
        } finally {
            setExporting(false);
        }
    };

    const borderColor = isDark ? "#27272a" : "#cbd5e1";
    const cardBg = isDark ? "#141416" : "#ffffff";
    const headerBg = isDark ? "#1f2937" : "#f1f5f9";

    const summaryCards = [
        { label: "Total Siswa", value: data?.summary.total_students ?? 0, color: "#3b82f6" },
        { label: "Izin (I)", value: data?.summary.total_izin ?? 0, color: "#0284c7" },
        { label: "Sakit (S)", value: data?.summary.total_sakit ?? 0, color: "#d97706" },
        { label: "Alpa (A)", value: data?.summary.total_alpa ?? 0, color: "#dc2626" },
        { label: "Total Tidak Hadir", value: data?.summary.total_absent ?? 0, color: "#7c3aed" },
        {
            label: "% Kehadiran",
            value:
                data?.summary.attendance_pct === null || data?.summary.attendance_pct === undefined
                    ? "-"
                    : `${data.summary.attendance_pct}%`,
            color: "#16a34a",
        },
    ];

    return (
        <Card
            variant="outlined"
            sx={{
                mb: 3,
                p: { xs: 2, sm: 2.5 },
                borderRadius: 3,
                bgcolor: cardBg,
                borderColor,
            }}
        >
            <Stack spacing={2.5}>
                {/* Header & Filters */}
                <Stack direction="column" spacing={2}>
                    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", flexWrap: "nowrap" }}>
                        <Box
                            sx={{
                                width: 40,
                                height: 40,
                                borderRadius: 2,
                                bgcolor: isDark ? "rgba(37, 99, 235, 0.2)" : "#eff6ff",
                                color: "primary.main",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                            }}
                        >
                            <AssessmentIcon />
                        </Box>
                        <Box>
                            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.25 }}>
                                {data?.is_wali_kelas_only
                                    ? "Rekapitulasi Kehadiran Siswa (Wali Kelas)"
                                    : "Rekapitulasi Kehadiran Siswa"}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                {data?.is_wali_kelas_only
                                    ? "Menampilkan rekapitulasi kehadiran & grafik khusus kelas yang Anda ampu"
                                    : "Rekapitulasi kehadiran & ketidakhadiran siswa (Hadir, Izin, Sakit, Alpa) dan grafik bulanan"}
                            </Typography>
                        </Box>
                    </Stack>

                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1.25}
                        sx={{
                            flexWrap: "wrap",
                            alignItems: { sm: "center" },
                            pt: 1.5,
                            borderTop: `1px solid ${borderColor}`,
                        }}
                    >
                        <TextField
                            select
                            size="small"
                            label="Tahun Pelajaran"
                            value={selectedSchoolInfoId}
                            onChange={(e) => {
                                setSelectedSchoolInfoId(e.target.value);
                                setSelectedClassId("");
                            }}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <CalendarTodayIcon sx={{ fontSize: 16 }} />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                            sx={{ minWidth: 165 }}
                        >
                            {schoolInfos.map((s) => (
                                <MenuItem key={s.id_school_information} value={s.id_school_information}>
                                    {s.periode || s.name_school}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            size="small"
                            label="Kelas"
                            value={selectedClassId}
                            onChange={(e) => setSelectedClassId(e.target.value)}
                            disabled={!data || data.classes.length === 0}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SchoolIcon sx={{ fontSize: 16 }} />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                            sx={{ minWidth: 185 }}
                        >
                            {data?.can_view_all_classes && (
                                <MenuItem value="ALL">Semua Kelas</MenuItem>
                            )}
                            {(data?.classes || []).map((c) => (
                                <MenuItem key={c.id_class} value={c.id_class}>
                                    {c.name}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            size="small"
                            label="Semester"
                            value={semester}
                            onChange={(e) => setSemester(e.target.value as "ALL" | "GANJIL" | "GENAP")}
                            sx={{ minWidth: 155 }}
                        >
                            <MenuItem value="ALL">Semua Semester</MenuItem>
                            <MenuItem value="GANJIL">Semester Ganjil</MenuItem>
                            <MenuItem value="GENAP">Semester Genap</MenuItem>
                        </TextField>

                        <Button
                            variant="contained"
                            color="success"
                            size="small"
                            startIcon={<FileDownloadIcon />}
                            disabled={!data || data.classes.length === 0 || exporting}
                            onClick={handleExportExcel}
                            sx={{
                                textTransform: "none",
                                fontWeight: 700,
                                borderRadius: 2,
                                px: 2.25,
                                height: 40,
                                whiteSpace: "nowrap",
                            }}
                        >
                            {exporting ? "Mengekspor..." : "Export Excel"}
                        </Button>
                    </Stack>
                </Stack>

                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                        <CircularProgress size={28} />
                    </Box>
                ) : !data || data.classes.length === 0 ? (
                    <Alert severity="info" sx={{ borderRadius: 2 }}>
                        Belum ada kelas yang dapat ditampilkan pada tahun pelajaran ini.
                    </Alert>
                ) : (
                    <>
                        {/* KPI Cards */}
                        <Grid container spacing={1.5}>
                            {summaryCards.map((item) => (
                                <Grid key={item.label} size={{ xs: 6, sm: 4, md: 2 }}>
                                    <Box
                                        sx={{
                                            p: 1.5,
                                            borderRadius: 2,
                                            border: `1px solid ${borderColor}`,
                                            borderLeft: `4px solid ${item.color}`,
                                            bgcolor: isDark ? "#18181b" : "#f8fafc",
                                        }}
                                    >
                                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                            {item.label}
                                        </Typography>
                                        <Typography variant="h6" sx={{ fontWeight: 800, color: item.color }}>
                                            {item.value}
                                        </Typography>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>

                        {/* Grafik Absensi Siswa + Tabel Rekap Bulanan */}
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, lg: 5 }}>
                                <Card variant="outlined" sx={{ borderRadius: 2, borderColor, overflow: "hidden", height: "100%" }}>
                                    <Box sx={{ px: 2, py: 1.25, bgcolor: headerBg, borderBottom: `1px solid ${borderColor}` }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                                            Rekap Absensi per Bulan
                                        </Typography>
                                    </Box>
                                    <Box sx={{ overflowX: "auto" }}>
                                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                                            <thead>
                                                <tr style={{ backgroundColor: headerBg }}>
                                                    <th rowSpan={2} style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 10px", textAlign: "left" }}>
                                                        BULAN
                                                    </th>
                                                    <th colSpan={4} style={{ borderBottom: `1px solid ${borderColor}`, padding: "4px 6px", textAlign: "center" }}>
                                                        JUMLAH ABSEN
                                                    </th>
                                                </tr>
                                                <tr style={{ backgroundColor: headerBg }}>
                                                    <th style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "4px 8px", color: "#0284c7" }}>I</th>
                                                    <th style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "4px 8px", color: "#d97706" }}>S</th>
                                                    <th style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "4px 8px", color: "#dc2626" }}>A</th>
                                                    <th style={{ borderBottom: `1px solid ${borderColor}`, padding: "4px 8px" }}>JUMLAH</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {data.monthly_recap.map((m) => (
                                                    <tr key={m.key}>
                                                        <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 10px", fontWeight: 600 }}>
                                                            {m.label}
                                                        </td>
                                                        <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 8px", textAlign: "center", fontWeight: 700, color: m.izin > 0 ? "#0284c7" : undefined }}>
                                                            {m.izin || "-"}
                                                        </td>
                                                        <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 8px", textAlign: "center", fontWeight: 700, color: m.sakit > 0 ? "#d97706" : undefined }}>
                                                            {m.sakit || "-"}
                                                        </td>
                                                        <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 8px", textAlign: "center", fontWeight: 700, color: m.alpa > 0 ? "#dc2626" : undefined }}>
                                                            {m.alpa || "-"}
                                                        </td>
                                                        <td style={{ borderBottom: `1px solid ${borderColor}`, padding: "6px 8px", textAlign: "center", fontWeight: 800 }}>
                                                            {m.jumlah_absen}
                                                        </td>
                                                    </tr>
                                                ))}
                                                {data.monthly_recap.length === 0 && (
                                                    <tr>
                                                        <td colSpan={5} style={{ padding: "16px", textAlign: "center", opacity: 0.6 }}>
                                                            Belum ada data kalender efektif.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </Box>
                                </Card>
                            </Grid>

                            <Grid size={{ xs: 12, lg: 7 }}>
                                <Card variant="outlined" sx={{ borderRadius: 2, borderColor, p: 2, height: "100%", display: "flex", flexDirection: "column" }}>
                                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", mb: 2 }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                                            GRAFIK ABSENSI SISWA
                                        </Typography>
                                        <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap" }}>
                                            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                                <Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: "#4BACC6" }} />
                                                <Typography variant="caption">Jumlah Absen I</Typography>
                                            </Stack>
                                            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                                <Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: "#C0504D" }} />
                                                <Typography variant="caption">Jumlah Absen S</Typography>
                                            </Stack>
                                            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                                <Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: "#9BBB59" }} />
                                                <Typography variant="caption">Jumlah Absen A</Typography>
                                            </Stack>
                                            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                                <Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: "#8064A2" }} />
                                                <Typography variant="caption">Jumlah Absen Jumlah</Typography>
                                            </Stack>
                                        </Stack>
                                    </Stack>

                                    <Box sx={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", pt: 1 }}>
                                        {(() => {
                                            const PLOT_H = 220;
                                            const rawMax = Math.max(
                                                ...data.monthly_recap.map((m) => m.izin + m.sakit + m.alpa + m.jumlah_absen),
                                                0
                                            );
                                            const maxScale = rawMax <= 4 ? 4 : Math.ceil(rawMax / 4) * 4;
                                            const ticks = [maxScale, Math.round((maxScale * 3) / 4), Math.round(maxScale / 2), Math.round(maxScale / 4), 0];

                                            return (
                                                <Box sx={{ display: "flex", alignItems: "stretch" }}>
                                                    {/* Y-Axis Labels */}
                                                    <Box
                                                        sx={{
                                                            width: 30,
                                                            height: PLOT_H,
                                                            display: "flex",
                                                            flexDirection: "column",
                                                            justifyContent: "space-between",
                                                            pr: 1,
                                                            textAlign: "right",
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        {ticks.map((t, idx) => (
                                                            <Typography key={idx} variant="caption" sx={{ fontSize: "10px", color: "text.secondary", lineHeight: 1 }}>
                                                                {t}
                                                            </Typography>
                                                        ))}
                                                    </Box>

                                                    {/* Plot Area + Gridlines */}
                                                    <Box sx={{ flex: 1, overflowX: "auto" }}>
                                                        <Box sx={{ position: "relative", minWidth: Math.max(data.monthly_recap.length * 46, 320) }}>
                                                            {/* Horizontal Gridlines */}
                                                            <Box
                                                                sx={{
                                                                    position: "absolute",
                                                                    top: 0,
                                                                    left: 0,
                                                                    right: 0,
                                                                    height: PLOT_H,
                                                                    display: "flex",
                                                                    flexDirection: "column",
                                                                    justifyContent: "space-between",
                                                                    pointerEvents: "none",
                                                                }}
                                                            >
                                                                {ticks.map((_, idx) => (
                                                                    <Box
                                                                        key={idx}
                                                                        sx={{
                                                                            borderBottom: idx === ticks.length - 1
                                                                                ? `1.5px solid ${borderColor}`
                                                                                : `1px dashed ${isDark ? "#27272a" : "#e2e8f0"}`,
                                                                            width: "100%",
                                                                        }}
                                                                    />
                                                                ))}
                                                            </Box>

                                                            {/* Bars Row */}
                                                            <Box
                                                                sx={{
                                                                    position: "relative",
                                                                    height: PLOT_H,
                                                                    display: "flex",
                                                                    alignItems: "flex-end",
                                                                    gap: 1,
                                                                    px: 1,
                                                                }}
                                                            >
                                                                {data.monthly_recap.map((m) => {
                                                                    const stackTotal = m.izin + m.sakit + m.alpa + m.jumlah_absen;
                                                                    const izinH = stackTotal > 0 ? Math.round((m.izin / maxScale) * PLOT_H) : 0;
                                                                    const sakitH = stackTotal > 0 ? Math.round((m.sakit / maxScale) * PLOT_H) : 0;
                                                                    const alpaH = stackTotal > 0 ? Math.round((m.alpa / maxScale) * PLOT_H) : 0;
                                                                    const jumlahH = stackTotal > 0 ? Math.round((m.jumlah_absen / maxScale) * PLOT_H) : 0;
                                                                    return (
                                                                        <Tooltip
                                                                            key={m.key}
                                                                            arrow
                                                                            title={`${m.label}: Izin ${m.izin}, Sakit ${m.sakit}, Alpa ${m.alpa}, Jumlah ${m.jumlah_absen}`}
                                                                        >
                                                                            <Box
                                                                                sx={{
                                                                                    flex: 1,
                                                                                    minWidth: 36,
                                                                                    display: "flex",
                                                                                    flexDirection: "column",
                                                                                    alignItems: "center",
                                                                                    justifyContent: "flex-end",
                                                                                    height: "100%",
                                                                                }}
                                                                            >
                                                                                {m.jumlah_absen > 0 && (
                                                                                    <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.25, fontSize: "11px", lineHeight: 1.1 }}>
                                                                                        {m.jumlah_absen}
                                                                                    </Typography>
                                                                                )}
                                                                                <Box
                                                                                    sx={{
                                                                                        width: 24,
                                                                                        display: "flex",
                                                                                        flexDirection: "column-reverse",
                                                                                        borderRadius: "4px 4px 0 0",
                                                                                        overflow: "hidden",
                                                                                    }}
                                                                                >
                                                                                    {izinH > 0 && <Box sx={{ height: `${Math.max(izinH, 4)}px`, bgcolor: "#4BACC6" }} />}
                                                                                    {sakitH > 0 && <Box sx={{ height: `${Math.max(sakitH, 4)}px`, bgcolor: "#C0504D" }} />}
                                                                                    {alpaH > 0 && <Box sx={{ height: `${Math.max(alpaH, 4)}px`, bgcolor: "#9BBB59" }} />}
                                                                                    {jumlahH > 0 && <Box sx={{ height: `${Math.max(jumlahH, 4)}px`, bgcolor: "#8064A2" }} />}
                                                                                </Box>
                                                                            </Box>
                                                                        </Tooltip>
                                                                    );
                                                                })}
                                                            </Box>

                                                            {/* X-Axis Month Labels */}
                                                            <Box sx={{ display: "flex", gap: 1, px: 1, pt: 1 }}>
                                                                {data.monthly_recap.map((m) => (
                                                                    <Typography
                                                                        key={m.key}
                                                                        variant="caption"
                                                                        sx={{
                                                                            flex: 1,
                                                                            minWidth: 36,
                                                                            fontSize: "10px",
                                                                            fontWeight: 600,
                                                                            color: "text.secondary",
                                                                            textAlign: "center",
                                                                            whiteSpace: "nowrap",
                                                                        }}
                                                                    >
                                                                        {m.label.slice(0, 3)}
                                                                    </Typography>
                                                                ))}
                                                            </Box>
                                                        </Box>
                                                    </Box>
                                                </Box>
                                            );
                                        })()}
                                    </Box>
                                </Card>
                            </Grid>
                        </Grid>

                        {/* Tabel Rekap Ketidakhadiran per Siswa (seperti Gambar 1) */}
                        <Card variant="outlined" sx={{ borderRadius: 2, borderColor, overflow: "hidden" }}>
                            <Box
                                sx={{
                                    px: 2,
                                    py: 1.5,
                                    bgcolor: headerBg,
                                    borderBottom: `1px solid ${borderColor}`,
                                    display: "flex",
                                    flexWrap: "wrap",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: 1.5,
                                }}
                            >
                                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                                        Rekap Ketidakhadiran Siswa
                                    </Typography>
                                    <Chip
                                        label={`${filteredStudents.length} Siswa`}
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                    />
                                </Stack>

                                <TextField
                                    size="small"
                                    placeholder="Cari nama / NIS / kelas..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <SearchIcon sx={{ fontSize: 16 }} />
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                    sx={{ minWidth: 220, bgcolor: cardBg, borderRadius: 1 }}
                                />
                            </Box>

                            <Box sx={{ overflowX: "auto", maxHeight: 420 }}>
                                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", minWidth: 680 }}>
                                    <thead>
                                        <tr style={{ backgroundColor: headerBg, position: "sticky", top: 0, zIndex: 2 }}>
                                            <th rowSpan={2} style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "8px 6px", width: 42 }}>NO</th>
                                            <th rowSpan={2} style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "8px 8px", textAlign: "left" }}>NIS</th>
                                            <th rowSpan={2} style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "8px 8px", textAlign: "left" }}>NISN</th>
                                            <th rowSpan={2} style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "8px 10px", textAlign: "left" }}>NAMA</th>
                                            {selectedClassId === "ALL" && (
                                                <th rowSpan={2} style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "8px 8px", textAlign: "left" }}>KELAS</th>
                                            )}
                                            <th rowSpan={2} style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "8px 6px", width: 42 }}>L/P</th>
                                            <th colSpan={4} style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "4px 6px", textAlign: "center" }}>
                                                JUMLAH
                                            </th>
                                            <th rowSpan={2} style={{ borderBottom: `1px solid ${borderColor}`, padding: "8px 8px", width: 72 }}>% HADIR</th>
                                        </tr>
                                        <tr style={{ backgroundColor: headerBg, position: "sticky", top: 28, zIndex: 2 }}>
                                            <th style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "4px 8px", color: "#0284c7" }}>I</th>
                                            <th style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "4px 8px", color: "#d97706" }}>S</th>
                                            <th style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "4px 8px", color: "#dc2626" }}>A</th>
                                            <th style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "4px 8px" }}>TOTAL</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredStudents.map((st, idx) => (
                                            <tr key={st.id_student}>
                                                <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px", textAlign: "center" }}>
                                                    {idx + 1}
                                                </td>
                                                <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 8px", fontFamily: "monospace" }}>
                                                    {st.nis}
                                                </td>
                                                <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 8px", fontFamily: "monospace" }}>
                                                    {st.nisn}
                                                </td>
                                                <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 10px", fontWeight: 600 }}>
                                                    {st.name}
                                                </td>
                                                {selectedClassId === "ALL" && (
                                                    <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 8px" }}>
                                                        {st.class_name}
                                                    </td>
                                                )}
                                                <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px", textAlign: "center" }}>
                                                    {st.gender}
                                                </td>
                                                <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 8px", textAlign: "center", fontWeight: 700, color: st.izin > 0 ? "#0284c7" : undefined }}>
                                                    {st.izin || "-"}
                                                </td>
                                                <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 8px", textAlign: "center", fontWeight: 700, color: st.sakit > 0 ? "#d97706" : undefined }}>
                                                    {st.sakit || "-"}
                                                </td>
                                                <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 8px", textAlign: "center", fontWeight: 700, color: st.alpa > 0 ? "#dc2626" : undefined }}>
                                                    {st.alpa || "-"}
                                                </td>
                                                <td style={{ borderBottom: `1px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, padding: "6px 8px", textAlign: "center", fontWeight: 800 }}>
                                                    {st.total_absent || "-"}
                                                </td>
                                                <td
                                                    style={{
                                                        borderBottom: `1px solid ${borderColor}`,
                                                        padding: "6px 8px",
                                                        textAlign: "center",
                                                        fontWeight: 800,
                                                        color:
                                                            st.attendance_pct === null
                                                                ? undefined
                                                                : st.attendance_pct < 95
                                                                ? "#dc2626"
                                                                : "#16a34a",
                                                    }}
                                                >
                                                    {st.attendance_pct === null ? "-" : `${st.attendance_pct}%`}
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredStudents.length === 0 && (
                                            <tr>
                                                <td colSpan={selectedClassId === "ALL" ? 11 : 10} style={{ padding: "20px", textAlign: "center", opacity: 0.6 }}>
                                                    Tidak ada siswa yang sesuai pencarian.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </Box>
                        </Card>
                    </>
                )}
            </Stack>
        </Card>
    );
};

export default KesiswaanAttendanceDashboard;
