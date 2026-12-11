import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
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
import SearchIcon from "@mui/icons-material/Search";
import SchoolIcon from "@mui/icons-material/School";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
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
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={1.5}
                    sx={{ alignItems: { md: "center" }, justifyContent: "space-between" }}
                >
                    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                        <AssessmentIcon color="primary" />
                        <Box>
                            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                                {data?.is_wali_kelas_only
                                    ? "Dashboard Absensi Siswa (Wali Kelas)"
                                    : "Dashboard Absensi Kesiswaan"}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {data?.is_wali_kelas_only
                                    ? "Menampilkan rekap ketidakhadiran & grafik khusus kelas yang Anda ampu"
                                    : "Rekap ketidakhadiran siswa (Izin, Sakit, Alpa) dan grafik bulanan"}
                            </Typography>
                        </Box>
                    </Stack>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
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
                                        <Stack direction="row" spacing={1.5}>
                                            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                                <Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: "#0284c7" }} />
                                                <Typography variant="caption">Izin</Typography>
                                            </Stack>
                                            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                                <Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: "#d97706" }} />
                                                <Typography variant="caption">Sakit</Typography>
                                            </Stack>
                                            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                                <Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: "#dc2626" }} />
                                                <Typography variant="caption">Alpa</Typography>
                                            </Stack>
                                        </Stack>
                                    </Stack>

                                    <Box
                                        sx={{
                                            flex: 1,
                                            minHeight: 220,
                                            display: "flex",
                                            alignItems: "flex-end",
                                            gap: 1.5,
                                            pt: 3,
                                            pb: 1,
                                            px: 1,
                                            borderBottom: `1px solid ${borderColor}`,
                                            overflowX: "auto",
                                        }}
                                    >
                                        {data.monthly_recap.map((m) => {
                                            const totalPct = Math.round((m.jumlah_absen / maxMonthlyAbsent) * 100);
                                            const izinH = m.jumlah_absen > 0 ? (m.izin / maxMonthlyAbsent) * 165 : 0;
                                            const sakitH = m.jumlah_absen > 0 ? (m.sakit / maxMonthlyAbsent) * 165 : 0;
                                            const alpaH = m.jumlah_absen > 0 ? (m.alpa / maxMonthlyAbsent) * 165 : 0;
                                            return (
                                                <Tooltip
                                                    key={m.key}
                                                    arrow
                                                    title={`${m.label}: Izin ${m.izin}, Sakit ${m.sakit}, Alpa ${m.alpa} (Total ${m.jumlah_absen})`}
                                                >
                                                    <Box
                                                        sx={{
                                                            flex: 1,
                                                            minWidth: 42,
                                                            display: "flex",
                                                            flexDirection: "column",
                                                            alignItems: "center",
                                                            justifyContent: "flex-end",
                                                            height: "100%",
                                                        }}
                                                    >
                                                        <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.5, fontSize: "11px" }}>
                                                            {m.jumlah_absen > 0 ? m.jumlah_absen : ""}
                                                        </Typography>
                                                        <Box
                                                            sx={{
                                                                width: 26,
                                                                height: m.jumlah_absen > 0 ? `${Math.max(totalPct, 4)}%` : "2px",
                                                                maxHeight: 165,
                                                                display: "flex",
                                                                flexDirection: "column-reverse",
                                                                borderRadius: "4px 4px 0 0",
                                                                overflow: "hidden",
                                                                bgcolor: m.jumlah_absen === 0 ? borderColor : undefined,
                                                            }}
                                                        >
                                                            {izinH > 0 && <Box sx={{ height: `${izinH}px`, bgcolor: "#0284c7" }} />}
                                                            {sakitH > 0 && <Box sx={{ height: `${sakitH}px`, bgcolor: "#d97706" }} />}
                                                            {alpaH > 0 && <Box sx={{ height: `${alpaH}px`, bgcolor: "#dc2626" }} />}
                                                        </Box>
                                                        <Typography
                                                            variant="caption"
                                                            sx={{
                                                                mt: 0.75,
                                                                fontSize: "10px",
                                                                textAlign: "center",
                                                                whiteSpace: "nowrap",
                                                            }}
                                                        >
                                                            {m.label.slice(0, 3)}
                                                        </Typography>
                                                    </Box>
                                                </Tooltip>
                                            );
                                        })}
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
