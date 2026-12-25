import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Card,
    Chip,
    CircularProgress,
    MenuItem,
    Paper,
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
import SchoolIcon from "@mui/icons-material/School";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import WorkIcon from "@mui/icons-material/Work";
import { DashboardHeader } from "@components/Headers";
import { API } from "@api/index";
import { snackbar } from "@utils/snackbar";
import DashboardPklGrades from "../dashboardPklGrades";

interface TranscriptSubjectItem {
    no: number;
    kode_mapel: string;
    nama_mapel: string;
    kategori: string;
    nilai_ganjil: number | null;
    nilai_genap: number | null;
    nilai_akhir: number | null;
    predikat: string;
    deskripsi: string;
}

interface TranscriptYearBlock {
    id_school_information: string;
    periode: string;
    subjects: TranscriptSubjectItem[];
    extracurriculars: {
        nama_ekstra: string;
        semester: string;
        predikat: string;
        deskripsi: string;
    }[];
    summary: {
        total_mk: number;
        rata_rata_mk: number | null;
        predikat_rata_rata: string;
    };
}

interface TranscriptResponse {
    school_years: {
        id_school_information: string;
        periode: string;
        status: boolean;
    }[];
    transcript_by_year: TranscriptYearBlock[];
}

const DashboardStudentGrades: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const api = useMemo(() => new API(), []);

    const [tab, setTab] = useState(0);
    const [selectedYearId, setSelectedYearId] = useState<string>("ALL");
    const [transcript, setTranscript] = useState<TranscriptResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    const loadAcademicGrades = useCallback(
        async (yearId: string) => {
            setLoading(true);
            try {
                const params: Record<string, string> = {};
                if (yearId && yearId !== "ALL") params.id_school_information = yearId;
                const res = await api.GET<TranscriptResponse>("/rapor/transcript", params);
                setTranscript(res.data);
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal memuat nilai akademik."
                );
                setTranscript(null);
            } finally {
                setLoading(false);
            }
        },
        [api]
    );

    useEffect(() => {
        if (tab === 0 || tab === 1) {
            loadAcademicGrades(selectedYearId);
        }
    }, [tab, selectedYearId, loadAcademicGrades]);

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            <DashboardHeader
                title="Nilai Akademik, Ekstrakurikuler & PKL"
                description="Lihat rekap nilai mata pelajaran, ekstrakurikuler, dan penilaian Praktik Kerja Lapangan (PKL) Anda."
            />

            <Paper
                variant="outlined"
                sx={{ mt: 2, mb: 2.5, borderRadius: 2.5, overflow: "hidden" }}
            >
                <Tabs
                    value={tab}
                    onChange={(_, val) => setTab(val)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ px: 1 }}
                >
                    <Tab
                        icon={<SchoolIcon fontSize="small" />}
                        iconPosition="start"
                        label="Nilai Akademik"
                        sx={{ fontWeight: 700, textTransform: "none" }}
                    />
                    <Tab
                        icon={<EmojiEventsIcon fontSize="small" />}
                        iconPosition="start"
                        label="Nilai Ekstrakurikuler"
                        sx={{ fontWeight: 700, textTransform: "none" }}
                    />
                    <Tab
                        icon={<WorkIcon fontSize="small" />}
                        iconPosition="start"
                        label="Nilai PKL"
                        sx={{ fontWeight: 700, textTransform: "none" }}
                    />
                </Tabs>
            </Paper>

            {tab === 0 ? (
                <Stack spacing={2}>
                    <Card
                        variant="outlined"
                        sx={{
                            p: 2,
                            borderRadius: 2.5,
                            bgcolor: isDark ? "#18181b" : "#ffffff",
                            borderColor: isDark ? "#27272a" : "#e2e8f0",
                        }}
                    >
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" } }}>
                            <TextField
                                select
                                size="small"
                                label="Tahun Ajaran"
                                value={selectedYearId}
                                onChange={(e) => setSelectedYearId(e.target.value)}
                                disabled={loading}
                                sx={{ minWidth: { xs: "100%", sm: 260 } }}
                            >
                                <MenuItem value="ALL">Semua Tahun Ajaran</MenuItem>
                                {(transcript?.school_years || []).map((sy) => (
                                    <MenuItem key={sy.id_school_information} value={sy.id_school_information}>
                                        {sy.periode} {sy.status ? "(Aktif)" : ""}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Stack>
                    </Card>

                    {loading ? (
                        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                            <CircularProgress size={32} />
                        </Box>
                    ) : !transcript || transcript.transcript_by_year.length === 0 ? (
                        <Alert severity="info">Belum ada data nilai akademik yang tercatat.</Alert>
                    ) : (
                        transcript.transcript_by_year.map((yr) => (
                            <Card
                                key={yr.id_school_information}
                                variant="outlined"
                                sx={{
                                    borderRadius: 2.5,
                                    overflow: "hidden",
                                    bgcolor: isDark ? "#09090b" : "#ffffff",
                                    borderColor: isDark ? "#27272a" : "#cbd5e1",
                                }}
                            >
                                <Box
                                    sx={{
                                        px: 2.5,
                                        py: 1.5,
                                        bgcolor: isDark ? "#18181b" : "#f8fafc",
                                        borderBottom: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                                        display: "flex",
                                        flexWrap: "wrap",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: 1,
                                    }}
                                >
                                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                                        Tahun Ajaran {yr.periode}
                                    </Typography>
                                    <Chip
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                        label={`Rata-rata: ${yr.summary.rata_rata_mk ?? "-"}`}
                                        sx={{ fontWeight: 700 }}
                                    />
                                </Box>

                                <TableContainer>
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f1f5f9" }}>
                                                <TableCell sx={{ fontWeight: 800, width: 60, textAlign: "center" }}>
                                                    No
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 800 }}>
                                                    Mata Pelajaran
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 800, width: 120, textAlign: "center" }}>
                                                    Nilai Akhir
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 800 }}>
                                                    Keterangan (Capaian TP)
                                                </TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {yr.subjects.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                                                        <Typography variant="body2" color="text.secondary">
                                                            Belum ada nilai mata pelajaran pada tahun ajaran ini.
                                                        </Typography>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                yr.subjects.map((sub) => (
                                                    <TableRow key={`${yr.id_school_information}-${sub.no}`} hover>
                                                        <TableCell sx={{ textAlign: "center", fontWeight: 700 }}>
                                                            {sub.no}
                                                        </TableCell>
                                                        <TableCell sx={{ fontWeight: 700 }}>
                                                            {sub.nama_mapel}
                                                        </TableCell>
                                                        <TableCell sx={{ textAlign: "center", fontWeight: 800 }}>
                                                            {sub.nilai_akhir ?? "-"}
                                                        </TableCell>
                                                        <TableCell sx={{ whiteSpace: "pre-line", fontSize: "13px" }}>
                                                            {sub.deskripsi || "-"}
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Card>
                        ))
                    )}
                </Stack>
            ) : tab === 1 ? (
                <Stack spacing={2}>
                    <Card
                        variant="outlined"
                        sx={{
                            p: 2,
                            borderRadius: 2.5,
                            bgcolor: isDark ? "#18181b" : "#ffffff",
                            borderColor: isDark ? "#27272a" : "#e2e8f0",
                        }}
                    >
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" } }}>
                            <TextField
                                select
                                size="small"
                                label="Tahun Ajaran"
                                value={selectedYearId}
                                onChange={(e) => setSelectedYearId(e.target.value)}
                                disabled={loading}
                                sx={{ minWidth: { xs: "100%", sm: 260 } }}
                            >
                                <MenuItem value="ALL">Semua Tahun Ajaran</MenuItem>
                                {(transcript?.school_years || []).map((sy) => (
                                    <MenuItem key={sy.id_school_information} value={sy.id_school_information}>
                                        {sy.periode} {sy.status ? "(Aktif)" : ""}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Stack>
                    </Card>

                    {loading ? (
                        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                            <CircularProgress size={32} />
                        </Box>
                    ) : !transcript || transcript.transcript_by_year.length === 0 ? (
                        <Alert severity="info">Belum ada data nilai ekstrakurikuler yang tercatat.</Alert>
                    ) : (
                        transcript.transcript_by_year.map((yr) => (
                            <Card
                                key={`ekstra-${yr.id_school_information}`}
                                variant="outlined"
                                sx={{
                                    borderRadius: 2.5,
                                    overflow: "hidden",
                                    bgcolor: isDark ? "#09090b" : "#ffffff",
                                    borderColor: isDark ? "#27272a" : "#cbd5e1",
                                }}
                            >
                                <Box
                                    sx={{
                                        px: 2.5,
                                        py: 1.5,
                                        bgcolor: isDark ? "#18181b" : "#f8fafc",
                                        borderBottom: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                                    }}
                                >
                                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                                        Tahun Ajaran {yr.periode}
                                    </Typography>
                                </Box>

                                <TableContainer>
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f1f5f9" }}>
                                                <TableCell sx={{ fontWeight: 800, width: 60, textAlign: "center" }}>
                                                    No
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 800 }}>
                                                    Kegiatan Ekstrakurikuler
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 800, width: 120, textAlign: "center" }}>
                                                    Semester
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 800, width: 140, textAlign: "center" }}>
                                                    Predikat
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 800 }}>
                                                    Keterangan / Deskripsi
                                                </TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {(yr.extracurriculars || []).length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                                                        <Typography variant="body2" color="text.secondary">
                                                            Belum ada nilai ekstrakurikuler pada tahun ajaran ini.
                                                        </Typography>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                yr.extracurriculars.map((ek, idx) => (
                                                    <TableRow key={`${yr.id_school_information}-ek-${idx}`} hover>
                                                        <TableCell sx={{ textAlign: "center", fontWeight: 700 }}>
                                                            {idx + 1}
                                                        </TableCell>
                                                        <TableCell sx={{ fontWeight: 700 }}>
                                                            {ek.nama_ekstra}
                                                        </TableCell>
                                                        <TableCell sx={{ textAlign: "center" }}>
                                                            {ek.semester}
                                                        </TableCell>
                                                        <TableCell sx={{ textAlign: "center" }}>
                                                            <Chip
                                                                size="small"
                                                                label={ek.predikat}
                                                                color="success"
                                                                variant="outlined"
                                                                sx={{ fontWeight: 700, fontSize: "11px" }}
                                                            />
                                                        </TableCell>
                                                        <TableCell sx={{ whiteSpace: "pre-line", fontSize: "13px" }}>
                                                            {ek.deskripsi || "-"}
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Card>
                        ))
                    )}
                </Stack>
            ) : (
                <DashboardPklGrades embedded />
            )}
        </Box>
    );
};

export default DashboardStudentGrades;
