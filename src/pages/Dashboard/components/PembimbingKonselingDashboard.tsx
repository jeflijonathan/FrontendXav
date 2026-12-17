import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Divider,
    Grid,
    InputAdornment,
    MenuItem,
    Stack,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tabs,
    TextField,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import PsychologyIcon from "@mui/icons-material/Psychology";
import SearchIcon from "@mui/icons-material/Search";
import EditNoteIcon from "@mui/icons-material/EditNote";
import SaveIcon from "@mui/icons-material/Save";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import TableChartIcon from "@mui/icons-material/TableChart";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import DescriptionIcon from "@mui/icons-material/Description";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import { snackbar } from "@utils/snackbar";
import SchoolInformationService from "@api/schoolinformation/service";
import type { SchoolInformationResponseModel } from "@api/schoolinformation/model";
import dailyAttendanceService from "@api/dailyAttendance/service";
import type {
    CounselingDashboardResponse,
    CounselingStudentItem,
} from "@api/dailyAttendance/model";

const FOLLOW_UP_STATUS_OPTIONS = [
    "Perlu Penanganan",
    "Dalam Konseling",
    "Pemanggilan Orang Tua",
    "Selesai",
];

function getStatusColor(status: string): "error" | "warning" | "info" | "success" | "default" {
    if (status === "Selesai") return "success";
    if (status === "Pemanggilan Orang Tua") return "error";
    if (status === "Dalam Konseling") return "info";
    if (status === "Perlu Penanganan") return "warning";
    return "default";
}

function getLeaveStatusColor(status: string): "error" | "warning" | "success" | "default" {
    if (status === "Dikonfirmasi") return "success";
    if (status === "Ditolak") return "error";
    if (status === "Menunggu") return "warning";
    return "default";
}

function resolveProofUrl(url: string): string {
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;
    const base = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
    const clean = url.replace(/^\/+/, "");
    return base ? `${base}/${clean}` : `/${clean}`;
}

const PembimbingKonselingDashboard: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const [activeTab, setActiveTab] = useState<"buku_induk" | "mapel" | "surat_izin">("buku_induk");
    const [schoolInfos, setSchoolInfos] = useState<SchoolInformationResponseModel[]>([]);
    const [selectedSchoolInfoId, setSelectedSchoolInfoId] = useState("");
    const [selectedClassId, setSelectedClassId] = useState("");
    const [semester, setSemester] = useState<"ALL" | "GANJIL" | "GENAP">("ALL");
    const [search, setSearch] = useState("");
    const [data, setData] = useState<CounselingDashboardResponse | null>(null);
    const [loading, setLoading] = useState(false);

    // Counseling modal state
    const [activeStudent, setActiveStudent] = useState<CounselingStudentItem | null>(null);
    const [followUpStatus, setFollowUpStatus] = useState("Perlu Penanganan");
    const [problemNote, setProblemNote] = useState("");
    const [actionPlan, setActionPlan] = useState("");
    const [saving, setSaving] = useState(false);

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

    const loadDashboard = useCallback(async () => {
        if (!selectedSchoolInfoId) return;
        setLoading(true);
        try {
            const res = await dailyAttendanceService.getCounselingDashboard(
                selectedSchoolInfoId,
                selectedClassId || undefined,
                semester
            );
            setData(res);
            if (!selectedClassId && res.selected_class_id) {
                setSelectedClassId(res.selected_class_id);
            }
            setActiveStudent((prev) =>
                prev ? res.students.find((s) => s.id_student === prev.id_student) || prev : null
            );
        } catch (err) {
            console.error("Gagal memuat dashboard pembimbing konseling:", err);
        } finally {
            setLoading(false);
        }
    }, [selectedSchoolInfoId, selectedClassId, semester]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const q = search.trim().toLowerCase();

    const bukuIndukList = useMemo(() => {
        const base =
            data?.buku_induk_students ??
            (data?.students || []).filter(
                (s) => (s.buku_induk_summary?.attendance_pct ?? s.attendance_pct ?? 100) < 95
            );
        if (!q) return base;
        return base.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                (s.nis || "").toLowerCase().includes(q) ||
                (s.class_name || "").toLowerCase().includes(q)
        );
    }, [data, q]);

    const subjectRecordList = useMemo(() => {
        const base = data?.subject_records || [];
        if (!q) return base;
        return base.filter(
            (r) =>
                r.name.toLowerCase().includes(q) ||
                (r.nis || "").toLowerCase().includes(q) ||
                (r.class_name || "").toLowerCase().includes(q) ||
                (r.subject_name || "").toLowerCase().includes(q) ||
                (r.teacher_name || "").toLowerCase().includes(q)
        );
    }, [data, q]);

    const leaveLetterList = useMemo(() => {
        const base = data?.leave_letters || [];
        if (!q) return base;
        return base.filter(
            (l) =>
                l.student_name.toLowerCase().includes(q) ||
                (l.nis || "").toLowerCase().includes(q) ||
                (l.class_name || "").toLowerCase().includes(q) ||
                (l.letter_type_name || "").toLowerCase().includes(q) ||
                (l.reason || "").toLowerCase().includes(q)
        );
    }, [data, q]);

    const openHandleModal = (student: CounselingStudentItem) => {
        setActiveStudent(student);
        setFollowUpStatus(student.latest_status || "Perlu Penanganan");
        setProblemNote("");
        setActionPlan("");
    };

    const handleSaveFollowUp = async () => {
        if (!activeStudent || !selectedSchoolInfoId) return;
        if (!problemNote.trim() || !actionPlan.trim()) {
            snackbar.error("Keterangan masalah dan rencana penanganan wajib diisi.");
            return;
        }
        setSaving(true);
        try {
            await dailyAttendanceService.createCounselingFollowUp({
                id_student: activeStudent.id_student,
                id_school_information: selectedSchoolInfoId,
                attendance_pct: activeStudent.effective_min_pct ?? activeStudent.attendance_pct,
                problem_note: problemNote.trim(),
                action_plan: actionPlan.trim(),
                follow_up_status: followUpStatus,
            });
            snackbar.success(`Catatan konseling untuk ${activeStudent.name} berhasil disimpan.`);
            setProblemNote("");
            setActionPlan("");
            await loadDashboard();
        } catch (err: any) {
            snackbar.error(
                err?.response?.data?.detail || err?.message || "Gagal menyimpan catatan konseling."
            );
        } finally {
            setSaving(false);
        }
    };

    const counts = data?.status_counts || {};

    return (
        <Box sx={{ mb: 4 }}>
            {/* Header & Filter */}
            <Card
                variant="outlined"
                sx={{
                    p: 2.5,
                    mb: 2.5,
                    borderRadius: 3,
                    bgcolor: isDark ? "#141416" : "#ffffff",
                    borderColor: isDark ? "#27272a" : "#e2e8f0",
                }}
            >
                <Stack spacing={2}>
                    <Stack direction="row" spacing={1.25} alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
                        <Stack direction="row" spacing={1.25} alignItems="center">
                            <PsychologyIcon color="primary" />
                            <Box>
                                <Typography variant="h6" fontWeight={800}>
                                    Dashboard Pembimbing Konseling (Kehadiran &lt; 95%)
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Pantau kehadiran dari Buku Induk dan Presensi per Mata Pelajaran, lihat histori surat izin siswa, serta catat penanganan konseling.
                                </Typography>
                            </Box>
                        </Stack>
                        <Chip
                            icon={<WarningAmberIcon />}
                            color="error"
                            label={`${data?.total_monitored ?? 0} Siswa Perlu Perhatian (< 95%)`}
                            sx={{ fontWeight: 800 }}
                        />
                    </Stack>

                    <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                        <TextField
                            select
                            size="small"
                            label="Tahun Pelajaran"
                            value={selectedSchoolInfoId}
                            onChange={(e) => {
                                setSelectedSchoolInfoId(e.target.value);
                                setSelectedClassId("");
                            }}
                            sx={{ minWidth: 200 }}
                        >
                            {schoolInfos.map((s) => (
                                <MenuItem key={s.id_school_information} value={s.id_school_information}>
                                    {s.periode} {s.status ? "(Aktif)" : ""}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            size="small"
                            label="Kelas"
                            value={selectedClassId}
                            onChange={(e) => setSelectedClassId(e.target.value)}
                            sx={{ minWidth: 180 }}
                        >
                            <MenuItem value="ALL">Semua Kelas</MenuItem>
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
                            sx={{ minWidth: 150 }}
                        >
                            <MenuItem value="ALL">Semua Semester</MenuItem>
                            <MenuItem value="GANJIL">Ganjil</MenuItem>
                            <MenuItem value="GENAP">Genap</MenuItem>
                        </TextField>

                        <TextField
                            size="small"
                            fullWidth
                            placeholder="Cari nama siswa, NIS, kelas, mata pelajaran, atau alasan..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon fontSize="small" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />
                    </Stack>
                </Stack>
            </Card>

            {/* Ringkasan Status Penanganan */}
            <Grid container spacing={2} sx={{ mb: 2.5 }}>
                {[
                    { label: "Total Siswa < 95%", value: data?.total_monitored ?? 0, color: "#dc2626" },
                    { label: "Perlu Penanganan", value: counts["Perlu Penanganan"] ?? 0, color: "#d97706" },
                    { label: "Dalam Konseling", value: counts["Dalam Konseling"] ?? 0, color: "#2563eb" },
                    { label: "Pemanggilan Orang Tua", value: counts["Pemanggilan Orang Tua"] ?? 0, color: "#b91c1c" },
                    { label: "Selesai Ditangani", value: counts["Selesai"] ?? 0, color: "#16a34a" },
                ].map((stat) => (
                    <Grid key={stat.label} size={{ xs: 6, sm: 4, md: 2.4 }}>
                        <Card
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 2.5,
                                bgcolor: isDark ? "#141416" : "#ffffff",
                                borderColor: isDark ? "#27272a" : "#e2e8f0",
                            }}
                        >
                            <Typography variant="caption" color="text.secondary" fontWeight={700}>
                                {stat.label}
                            </Typography>
                            <Typography variant="h5" fontWeight={900} sx={{ color: stat.color, mt: 0.5 }}>
                                {stat.value}
                            </Typography>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Tabs Terpisah: Buku Induk | Presensi Per Mata Pelajaran | Histori Surat Izin */}
            <Card
                variant="outlined"
                sx={{
                    borderRadius: 3,
                    overflow: "hidden",
                    bgcolor: isDark ? "#141416" : "#ffffff",
                    borderColor: isDark ? "#27272a" : "#e2e8f0",
                }}
            >
                <Box sx={{ borderBottom: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`, px: 2, bgcolor: isDark ? "#18181b" : "#f8fafc" }}>
                    <Tabs
                        value={activeTab}
                        onChange={(_, v) => setActiveTab(v)}
                        variant="scrollable"
                        scrollButtons="auto"
                    >
                        <Tab
                            value="buku_induk"
                            icon={<TableChartIcon fontSize="small" />}
                            iconPosition="start"
                            label={`Buku Induk Kehadiran (${bukuIndukList.length})`}
                            sx={{ fontWeight: 700, textTransform: "none" }}
                        />
                        <Tab
                            value="mapel"
                            icon={<MenuBookIcon fontSize="small" />}
                            iconPosition="start"
                            label={`Presensi Per Mata Pelajaran (${subjectRecordList.length})`}
                            sx={{ fontWeight: 700, textTransform: "none" }}
                        />
                        <Tab
                            value="surat_izin"
                            icon={<DescriptionIcon fontSize="small" />}
                            iconPosition="start"
                            label={`Histori Surat Izin (${leaveLetterList.length})`}
                            sx={{ fontWeight: 700, textTransform: "none" }}
                        />
                    </Tabs>
                </Box>

                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                        <CircularProgress size={30} />
                    </Box>
                ) : activeTab === "buku_induk" ? (
                    bukuIndukList.length === 0 ? (
                        <Box sx={{ p: 4, textAlign: "center" }}>
                            <Alert severity="success" sx={{ justifyContent: "center" }}>
                                Tidak ada siswa dengan kehadiran Buku Induk di bawah 95%.
                            </Alert>
                        </Box>
                    ) : (
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f8fafc" }}>
                                        <TableCell sx={{ fontWeight: 800, textAlign: "center", width: 50 }}>No</TableCell>
                                        <TableCell sx={{ fontWeight: 800 }}>Siswa</TableCell>
                                        <TableCell sx={{ fontWeight: 800 }}>Kelas</TableCell>
                                        <TableCell sx={{ fontWeight: 800, textAlign: "center" }}>H / S / I / A</TableCell>
                                        <TableCell sx={{ fontWeight: 800, textAlign: "center" }}>% Hadir</TableCell>
                                        <TableCell sx={{ fontWeight: 800, textAlign: "center" }}>Status</TableCell>
                                        <TableCell sx={{ fontWeight: 800, minWidth: 230 }}>
                                            Keterangan &amp; Penanganan Terakhir
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 800, textAlign: "center", width: 140 }}>Aksi</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {bukuIndukList.map((st, idx) => {
                                        const bi = st.buku_induk_summary || {
                                            hadir: st.hadir,
                                            sakit: st.sakit,
                                            izin: st.izin,
                                            alpa: st.alpa,
                                            attendance_pct: st.attendance_pct,
                                        };
                                        return (
                                            <TableRow key={st.id_student} hover>
                                                <TableCell sx={{ textAlign: "center", fontWeight: 700 }}>{idx + 1}</TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight={800}>
                                                        {st.name}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        NIS: {st.nis}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>{st.class_name}</TableCell>
                                                <TableCell sx={{ textAlign: "center", fontWeight: 700 }}>
                                                    <span style={{ color: "#16a34a" }}>{bi.hadir}</span> /{" "}
                                                    <span style={{ color: "#d97706" }}>{bi.sakit}</span> /{" "}
                                                    <span style={{ color: "#2563eb" }}>{bi.izin}</span> /{" "}
                                                    <span style={{ color: "#dc2626" }}>{bi.alpa}</span>
                                                </TableCell>
                                                <TableCell sx={{ textAlign: "center" }}>
                                                    <Chip
                                                        size="small"
                                                        color="error"
                                                        label={`${bi.attendance_pct ?? 0}%`}
                                                        sx={{ fontWeight: 800 }}
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ textAlign: "center" }}>
                                                    <Chip
                                                        size="small"
                                                        color={getStatusColor(st.latest_status)}
                                                        label={st.latest_status}
                                                        sx={{ fontWeight: 700 }}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    {st.latest_problem_note ? (
                                                        <Stack spacing={0.25}>
                                                            <Typography variant="caption" fontWeight={700}>
                                                                Masalah: {st.latest_problem_note}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                Penanganan: {st.latest_action_plan}
                                                            </Typography>
                                                        </Stack>
                                                    ) : (
                                                        <Typography variant="caption" color="text.secondary">
                                                            Belum ada keterangan konseling
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell sx={{ textAlign: "center" }}>
                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        startIcon={<EditNoteIcon />}
                                                        onClick={() => openHandleModal(st)}
                                                        sx={{ fontWeight: 700, whiteSpace: "nowrap" }}
                                                    >
                                                        Catat / Tangani
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )
                ) : activeTab === "mapel" ? (
                    subjectRecordList.length === 0 ? (
                        <Box sx={{ p: 4, textAlign: "center" }}>
                            <Alert severity="info" sx={{ justifyContent: "center" }}>
                                Belum ada data presensi guru per mata pelajaran di bawah 95%.
                            </Alert>
                        </Box>
                    ) : (
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f8fafc" }}>
                                        <TableCell sx={{ fontWeight: 800, textAlign: "center", width: 50 }}>No</TableCell>
                                        <TableCell sx={{ fontWeight: 800 }}>Siswa</TableCell>
                                        <TableCell sx={{ fontWeight: 800 }}>Kelas</TableCell>
                                        <TableCell sx={{ fontWeight: 800 }}>Mata Pelajaran</TableCell>
                                        <TableCell sx={{ fontWeight: 800 }}>Guru Pengampu</TableCell>
                                        <TableCell sx={{ fontWeight: 800, textAlign: "center" }}>H / S / I / A</TableCell>
                                        <TableCell sx={{ fontWeight: 800, textAlign: "center" }}>% Hadir</TableCell>
                                        <TableCell sx={{ fontWeight: 800, textAlign: "center" }}>Status</TableCell>
                                        <TableCell sx={{ fontWeight: 800, textAlign: "center", width: 140 }}>Aksi</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {subjectRecordList.map((rec, idx) => (
                                        <TableRow key={`${rec.id_student}-${rec.subject_name}-${idx}`} hover>
                                            <TableCell sx={{ textAlign: "center", fontWeight: 700 }}>{idx + 1}</TableCell>
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={800}>
                                                    {rec.name}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    NIS: {rec.nis}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>{rec.class_name}</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>{rec.subject_name}</TableCell>
                                            <TableCell>{rec.teacher_name}</TableCell>
                                            <TableCell sx={{ textAlign: "center", fontWeight: 700 }}>
                                                <span style={{ color: "#16a34a" }}>{rec.hadir}</span> /{" "}
                                                <span style={{ color: "#d97706" }}>{rec.sakit}</span> /{" "}
                                                <span style={{ color: "#2563eb" }}>{rec.izin}</span> /{" "}
                                                <span style={{ color: "#dc2626" }}>{rec.alpa}</span>
                                            </TableCell>
                                            <TableCell sx={{ textAlign: "center" }}>
                                                <Chip
                                                    size="small"
                                                    color="error"
                                                    label={`${rec.attendance_pct ?? 0}%`}
                                                    sx={{ fontWeight: 800 }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ textAlign: "center" }}>
                                                <Chip
                                                    size="small"
                                                    color={getStatusColor(rec.latest_status)}
                                                    label={rec.latest_status}
                                                    sx={{ fontWeight: 700 }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ textAlign: "center" }}>
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    startIcon={<EditNoteIcon />}
                                                    onClick={() => openHandleModal(rec.student_ref)}
                                                    sx={{ fontWeight: 700, whiteSpace: "nowrap" }}
                                                >
                                                    Catat / Tangani
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )
                ) : leaveLetterList.length === 0 ? (
                    <Box sx={{ p: 4, textAlign: "center" }}>
                        <Alert severity="info" sx={{ justifyContent: "center" }}>
                            Belum ada histori surat izin siswa untuk kelas / tahun pelajaran yang dipilih.
                        </Alert>
                    </Box>
                ) : (
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f8fafc" }}>
                                    <TableCell sx={{ fontWeight: 800, textAlign: "center", width: 50 }}>No</TableCell>
                                    <TableCell sx={{ fontWeight: 800 }}>Siswa</TableCell>
                                    <TableCell sx={{ fontWeight: 800 }}>Kelas</TableCell>
                                    <TableCell sx={{ fontWeight: 800 }}>Jenis Surat</TableCell>
                                    <TableCell sx={{ fontWeight: 800 }}>Tanggal Izin</TableCell>
                                    <TableCell sx={{ fontWeight: 800, minWidth: 220 }}>Alasan / Keterangan</TableCell>
                                    <TableCell sx={{ fontWeight: 800, textAlign: "center" }}>Status</TableCell>
                                    <TableCell sx={{ fontWeight: 800, textAlign: "center" }}>Lampiran</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {leaveLetterList.map((lr, idx) => (
                                    <TableRow key={lr.id} hover>
                                        <TableCell sx={{ textAlign: "center", fontWeight: 700 }}>{idx + 1}</TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={800}>
                                                {lr.student_name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                NIS: {lr.nis}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>{lr.class_name}</TableCell>
                                        <TableCell>
                                            <Chip size="small" label={lr.letter_type_name} variant="outlined" sx={{ fontWeight: 700 }} />
                                        </TableCell>
                                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                                            {lr.start_date === lr.end_date
                                                ? lr.start_date
                                                : `${lr.start_date} s/d ${lr.end_date}`}
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">{lr.reason || "-"}</Typography>
                                            {lr.rejection_reason && (
                                                <Typography variant="caption" color="error" display="block">
                                                    Alasan tolak: {lr.rejection_reason}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            <Chip
                                                size="small"
                                                color={getLeaveStatusColor(lr.status)}
                                                label={lr.status}
                                                sx={{ fontWeight: 700 }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            {lr.proof_file_url ? (
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    endIcon={<OpenInNewIcon fontSize="small" />}
                                                    href={resolveProofUrl(lr.proof_file_url)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    Lihat
                                                </Button>
                                            ) : (
                                                <Typography variant="caption" color="text.secondary">
                                                    -
                                                </Typography>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Card>

            {/* Dialog Catat & Tangani Masalah Konseling */}
            <BaseDialog
                isOpen={Boolean(activeStudent)}
                onClose={() => setActiveStudent(null)}
                maxWidth="md"
                fullWidth
            >
                <DialogHeader
                    title={`Penanganan Konseling — ${activeStudent?.name || ""}`}
                    description={`Kelas ${activeStudent?.class_name || "-"} • NIS: ${activeStudent?.nis || "-"}`}
                    onClose={() => setActiveStudent(null)}
                />
                <DialogBody sx={{ pt: 2.5 }}>
                    <Stack spacing={2.5}>
                        {activeStudent && (
                            <Grid container spacing={1.5}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Alert severity={(activeStudent.buku_induk_summary?.attendance_pct ?? 100) < 95 ? "warning" : "info"}>
                                        <Typography variant="caption" fontWeight={800} display="block">
                                            BUKU INDUK KEHADIRAN ({activeStudent.buku_induk_summary?.attendance_pct ?? "-"}%)
                                        </Typography>
                                        H: {activeStudent.buku_induk_summary?.hadir ?? activeStudent.hadir} •{" "}
                                        S: {activeStudent.buku_induk_summary?.sakit ?? activeStudent.sakit} •{" "}
                                        I: {activeStudent.buku_induk_summary?.izin ?? activeStudent.izin} •{" "}
                                        A: {activeStudent.buku_induk_summary?.alpa ?? activeStudent.alpa}
                                    </Alert>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Alert severity={(activeStudent.guru_summary?.attendance_pct ?? 100) < 95 ? "warning" : "info"}>
                                        <Typography variant="caption" fontWeight={800} display="block">
                                            PRESENSI GURU / MAPEL ({activeStudent.guru_summary?.attendance_pct ?? "-"}%)
                                        </Typography>
                                        H: {activeStudent.guru_summary?.hadir ?? 0} •{" "}
                                        S: {activeStudent.guru_summary?.sakit ?? 0} •{" "}
                                        I: {activeStudent.guru_summary?.izin ?? 0} •{" "}
                                        A: {activeStudent.guru_summary?.alpa ?? 0}
                                    </Alert>
                                </Grid>
                            </Grid>
                        )}

                        {activeStudent?.guru_subjects && activeStudent.guru_subjects.length > 0 && (
                            <Box>
                                <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ mb: 0.75, display: "block" }}>
                                    Rincian Kehadiran per Mata Pelajaran (Dari Guru):
                                </Typography>
                                <TableContainer component={Card} variant="outlined" sx={{ borderRadius: 2 }}>
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f8fafc" }}>
                                                <TableCell sx={{ fontWeight: 700, fontSize: "11px" }}>Mata Pelajaran</TableCell>
                                                <TableCell sx={{ fontWeight: 700, fontSize: "11px" }}>Guru</TableCell>
                                                <TableCell sx={{ fontWeight: 700, fontSize: "11px", textAlign: "center" }}>H/S/I/A</TableCell>
                                                <TableCell sx={{ fontWeight: 700, fontSize: "11px", textAlign: "center" }}>% Hadir</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {activeStudent.guru_subjects.map((sub, i) => (
                                                <TableRow key={`${sub.subject_name}-${i}`}>
                                                    <TableCell sx={{ fontSize: "11.5px", fontWeight: 700 }}>{sub.subject_name}</TableCell>
                                                    <TableCell sx={{ fontSize: "11.5px" }}>{sub.teacher_name}</TableCell>
                                                    <TableCell sx={{ fontSize: "11.5px", textAlign: "center" }}>
                                                        {sub.hadir}/{sub.sakit}/{sub.izin}/{sub.alpa}
                                                    </TableCell>
                                                    <TableCell sx={{ textAlign: "center" }}>
                                                        <Chip
                                                            size="small"
                                                            color={(sub.attendance_pct ?? 100) < 95 ? "error" : "success"}
                                                            label={`${sub.attendance_pct ?? 0}%`}
                                                            sx={{ height: 18, fontSize: "10.5px", fontWeight: 800 }}
                                                        />
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Box>
                        )}

                        <TextField
                            select
                            size="small"
                            label="Status Penanganan *"
                            value={followUpStatus}
                            onChange={(e) => setFollowUpStatus(e.target.value)}
                            fullWidth
                        >
                            {FOLLOW_UP_STATUS_OPTIONS.map((opt) => (
                                <MenuItem key={opt} value={opt}>
                                    {opt}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            multiline
                            minRows={2}
                            size="small"
                            label="Keterangan Masalah Ketidakhadiran *"
                            placeholder="Contoh: Siswa sering alpa karena terlambat bangun / kendala keluarga..."
                            value={problemNote}
                            onChange={(e) => setProblemNote(e.target.value)}
                            fullWidth
                        />

                        <TextField
                            multiline
                            minRows={2}
                            size="small"
                            label="Rencana / Tindakan Penanganan *"
                            placeholder="Contoh: Dilakukan konseling individu, membuat surat perjanjian, atau pemanggilan orang tua..."
                            value={actionPlan}
                            onChange={(e) => setActionPlan(e.target.value)}
                            fullWidth
                        />

                        <Divider />

                        <Box>
                            <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>
                                Histori Surat Izin Siswa ({activeStudent?.leave_letters?.length || 0})
                            </Typography>
                            {!activeStudent?.leave_letters?.length ? (
                                <Typography variant="caption" color="text.secondary">
                                    Belum ada surat izin yang diajukan untuk siswa ini.
                                </Typography>
                            ) : (
                                <Stack spacing={1}>
                                    {activeStudent.leave_letters.map((lr) => (
                                        <Card
                                            key={lr.id}
                                            variant="outlined"
                                            sx={{ p: 1.25, borderRadius: 2, bgcolor: isDark ? "#18181b" : "#f8fafc" }}
                                        >
                                            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <Chip size="small" label={lr.letter_type_name} variant="outlined" sx={{ fontWeight: 700 }} />
                                                    <Typography variant="caption" fontWeight={700}>
                                                        {lr.start_date === lr.end_date ? lr.start_date : `${lr.start_date} s/d ${lr.end_date}`}
                                                    </Typography>
                                                </Stack>
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <Chip
                                                        size="small"
                                                        color={getLeaveStatusColor(lr.status)}
                                                        label={lr.status}
                                                        sx={{ fontWeight: 700, height: 20, fontSize: "10.5px" }}
                                                    />
                                                    {lr.proof_file_url && (
                                                        <Button
                                                            size="small"
                                                            variant="text"
                                                            endIcon={<OpenInNewIcon sx={{ fontSize: 13 }} />}
                                                            href={resolveProofUrl(lr.proof_file_url)}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            sx={{ py: 0, fontSize: "11px" }}
                                                        >
                                                            Lampiran
                                                        </Button>
                                                    )}
                                                </Stack>
                                            </Stack>
                                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
                                                Alasan: {lr.reason || "-"}
                                            </Typography>
                                        </Card>
                                    ))}
                                </Stack>
                            )}
                        </Box>

                        <Divider />

                        <Box>
                            <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>
                                Riwayat Penanganan Konseling ({activeStudent?.follow_ups?.length || 0})
                            </Typography>
                            {!activeStudent?.follow_ups?.length ? (
                                <Typography variant="caption" color="text.secondary">
                                    Belum ada riwayat catatan konseling untuk siswa ini.
                                </Typography>
                            ) : (
                                <Stack spacing={1.25}>
                                    {activeStudent.follow_ups.map((item) => (
                                        <Card
                                            key={item.id}
                                            variant="outlined"
                                            sx={{
                                                p: 1.5,
                                                borderRadius: 2,
                                                bgcolor: isDark ? "#18181b" : "#f8fafc",
                                            }}
                                        >
                                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                                                <Chip
                                                    size="small"
                                                    color={getStatusColor(item.follow_up_status)}
                                                    label={item.follow_up_status}
                                                    sx={{ fontWeight: 700 }}
                                                />
                                                <Typography variant="caption" color="text.secondary">
                                                    {item.counselor_name} •{" "}
                                                    {item.created_at
                                                        ? new Date(item.created_at).toLocaleString("id-ID")
                                                        : ""}
                                                </Typography>
                                            </Stack>
                                            <Typography variant="body2" fontWeight={700}>
                                                Masalah: {item.problem_note}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                                                Penanganan: {item.action_plan}
                                            </Typography>
                                        </Card>
                                    ))}
                                </Stack>
                            )}
                        </Box>
                    </Stack>
                </DialogBody>
                <DialogFooter>
                    <Button variant="outlined" onClick={() => setActiveStudent(null)} disabled={saving}>
                        Tutup
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                        disabled={saving}
                        onClick={handleSaveFollowUp}
                        sx={{ fontWeight: 800 }}
                    >
                        {saving ? "Menyimpan..." : "Simpan Catatan & Penanganan"}
                    </Button>
                </DialogFooter>
            </BaseDialog>
        </Box>
    );
};

export default PembimbingKonselingDashboard;
