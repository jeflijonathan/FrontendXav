import React, { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DownloadIcon from "@mui/icons-material/Download";
import SaveIcon from "@mui/icons-material/Save";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import axios from "axios";
import { DashboardHeader } from "@components/Headers";
import { VerifiedDriveUploadCard } from "@pages/dashboardSchedule/components/VerifiedDriveUploadCard";
import { getCookie } from "@utils/cookie";
import { snackbar } from "@utils/snackbar";
import useAuthStore from "../../common/store/useAuthStore";
import { useRaporData } from "./hook/useRaporData";

const INDONESIAN_MONTHS = [
    "", "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const KEPUTUSAN_OPTIONS = [
    "Lulus",
    "Tidak Lulus",
    "Naik Kelas",
    "Tinggal Kelas",
];

interface RaporPageProps {
    embedded?: boolean;
}

const RaporPage: React.FC<RaporPageProps> = ({ embedded = false }) => {
    const { activeRole, user } = useAuthStore();
    const roleStr = (activeRole || user?.roles?.[0]?.name || "").toLowerCase().trim();
    const isStudent = roleStr === "siswa" || roleStr === "student";

    const {
        schoolInformations,
        selectedSchoolInfoId,
        setSelectedSchoolInfoId,
        classes,
        selectedClassId,
        setSelectedClassId,
        students,
        selectedStudentId,
        setSelectedStudentId,
        semester,
        setSemester,
        report,
        loadingReport,
        errorMessage,
        saveDecision,
    } = useRaporData();

    const [keputusanManual, setKeputusanManual] = useState("");
    const [catatanWali, setCatatanWali] = useState("");
    const [savingDecision, setSavingDecision] = useState(false);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        if (report?.decision) {
            setKeputusanManual(report.decision.keputusan_manual || report.decision.rekomendasi || "Lulus");
            setCatatanWali(report.decision.catatan_wali_kelas || "");
        }
    }, [report]);

    const handleSaveManualDecision = async () => {
        setSavingDecision(true);
        try {
            await saveDecision({
                keputusan_manual: keputusanManual,
                catatan_wali_kelas: catatanWali,
            });
        } finally {
            setSavingDecision(false);
        }
    };

    const handleDownloadPdf = async () => {
        if (!selectedSchoolInfoId || !selectedClassId || !selectedStudentId) return;
        setDownloading(true);
        try {
            const backendUrl = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
            const token = getCookie("access_token") || getCookie("accessToken");
            const res = await axios.get(`${backendUrl}/api/rapor/export-pdf`, {
                params: {
                    id_school_information: selectedSchoolInfoId,
                    id_class: selectedClassId,
                    id_student: selectedStudentId,
                    semester,
                },
                responseType: "blob",
                withCredentials: true,
                headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            });
            const safeName = (report?.student?.nama || "Siswa").replace(/[/\s]+/g, "_");
            const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = blobUrl;
            link.setAttribute("download", `Rapor_${safeName}_${semester}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(blobUrl);
            snackbar.success("Dokumen rapor berhasil diunduh!");
        } catch (err: any) {
            snackbar.error(err?.response?.data?.detail || "Gagal mengunduh PDF rapor.");
        } finally {
            setDownloading(false);
        }
    };

    const now = new Date();
    const dateStr = `${now.getDate()} ${INDONESIAN_MONTHS[now.getMonth() + 1]} ${now.getFullYear()}`;

    return (
        <Box>
            {!embedded && (
                <DashboardHeader
                    title="Laporan Hasil Belajar (Rapor)"
                    subtitle="Lihat nilai akhir mapel, analisis TP kelebihan & kekurangan, keputusan kelulusan, unduh PDF, dan kumpulkan berkas Google Drive"
                    hideSchoolInfo
                    breadcrumbs={[
                        { title: "Dashboard", path: "/dashboard" },
                        { title: "KBM", path: "/rapor-siswa" },
                        { title: "Rapor Siswa", path: "/rapor-siswa" },
                    ]}
                />
            )}

            {/* Filter Toolbar */}
            <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                <Stack
                    direction={{ xs: "column", lg: "row" }}
                    spacing={1.5}
                    useFlexGap
                    flexWrap="wrap"
                    alignItems={{ xs: "stretch", lg: "center" }}
                    justifyContent="space-between"
                >
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} useFlexGap flexWrap="wrap" flex={1}>
                        <FormControl size="small" sx={{ minWidth: 180 }}>
                            <InputLabel>Tahun Ajaran</InputLabel>
                            <Select
                                label="Tahun Ajaran"
                                value={selectedSchoolInfoId}
                                onChange={(e) => setSelectedSchoolInfoId(e.target.value)}
                            >
                                {schoolInformations.map((si) => (
                                    <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                        TP {si.periode}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 180 }}>
                            <InputLabel>Kelas</InputLabel>
                            <Select
                                label="Kelas"
                                value={selectedClassId}
                                disabled={classes.length <= 1}
                                onChange={(e) => setSelectedClassId(e.target.value)}
                            >
                                {classes.map((c) => (
                                    <MenuItem key={c.id_class} value={c.id_class}>
                                        {c.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 140 }}>
                            <InputLabel>Semester</InputLabel>
                            <Select
                                label="Semester"
                                value={semester}
                                onChange={(e) => setSemester(e.target.value as "ganjil" | "genap")}
                            >
                                <MenuItem value="ganjil">Ganjil</MenuItem>
                                <MenuItem value="genap">Genap</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 230 }}>
                            <InputLabel>Filter Siswa</InputLabel>
                            <Select
                                label="Filter Siswa"
                                value={selectedStudentId}
                                disabled={students.length === 0}
                                onChange={(e) => setSelectedStudentId(e.target.value)}
                            >
                                {students.length === 0 ? (
                                    <MenuItem value="">-</MenuItem>
                                ) : (
                                    students.map((s) => (
                                        <MenuItem key={s.id} value={s.id}>
                                            {s.nama} ({s.nis})
                                        </MenuItem>
                                    ))
                                )}
                            </Select>
                        </FormControl>
                    </Stack>

                    <Button
                        variant="contained"
                        startIcon={downloading ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
                        disabled={downloading || !report}
                        onClick={handleDownloadPdf}
                        sx={{
                            textTransform: "none",
                            fontWeight: 700,
                            borderRadius: 2,
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                            px: 2.5,
                            height: 40,
                        }}
                    >
                        {downloading ? "Mengunduh..." : "Download Rapor (PDF)"}
                    </Button>
                </Stack>
            </Paper>

            {loadingReport ? (
                <Stack alignItems="center" py={6}>
                    <CircularProgress />
                </Stack>
            ) : errorMessage ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                    {errorMessage}
                </Alert>
            ) : !report ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                    Pilih kelas dan siswa untuk menampilkan laporan hasil belajar.
                </Alert>
            ) : (
                <>
                    {/* Panel Kriteria Pengambilan Keputusan & Kelulusan Manual */}
                    <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                        <Stack
                            direction={{ xs: "column", md: "row" }}
                            spacing={2}
                            justifyContent="space-between"
                            alignItems={{ xs: "flex-start", md: "center" }}
                            mb={2.5}
                        >
                            <Box sx={{ flex: 1, minWidth: 240 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.35 }}>
                                    Kriteria Pengambilan Keputusan & Kelulusan Siswa
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5, lineHeight: 1.5 }}>
                                    Catatan kriteria: Kehadiran di bawah 95% atau ≥ 4 mata pelajaran di bawah rata-rata.
                                </Typography>
                            </Box>
                            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center" sx={{ flexShrink: 0 }}>
                                <Chip
                                    size="small"
                                    icon={report.decision.absen_kurang ? <WarningAmberIcon /> : <CheckCircleIcon />}
                                    color={report.decision.absen_kurang ? "error" : "success"}
                                    label={`Kehadiran: ${report.attendance.persentase_kehadiran}%`}
                                />
                                <Chip
                                    size="small"
                                    icon={report.decision.mapel_kurang ? <WarningAmberIcon /> : <CheckCircleIcon />}
                                    color={report.decision.mapel_kurang ? "error" : "success"}
                                    label={`Mapel < Rata-rata: ${report.decision.mapel_bawah_rata_rata}`}
                                />
                                <Chip
                                    size="small"
                                    color={report.decision.rekomendasi === "Lulus" ? "success" : "warning"}
                                    label={`Rekomendasi Sistem: ${report.decision.rekomendasi}`}
                                    sx={{ fontWeight: 700 }}
                                />
                            </Stack>
                        </Stack>

                        {report.decision.alasan.length > 0 && (
                            <Alert severity="warning" sx={{ mb: 2.5, borderRadius: 2 }}>
                                Perhatian: {report.decision.alasan.join("; ")}.
                            </Alert>
                        )}

                        {!isStudent && (
                            <Stack
                                direction={{ xs: "column", md: "row" }}
                                spacing={1.5}
                                alignItems={{ xs: "stretch", md: "center" }}
                                sx={{ pt: 0.5 }}
                            >
                                <FormControl size="small" sx={{ minWidth: 200, flexShrink: 0 }}>
                                    <InputLabel>Keputusan Manual</InputLabel>
                                    <Select
                                        label="Keputusan Manual"
                                        value={keputusanManual}
                                        onChange={(e) => setKeputusanManual(e.target.value)}
                                    >
                                        {KEPUTUSAN_OPTIONS.map((opt) => (
                                            <MenuItem key={opt} value={opt}>
                                                {opt}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>

                                <TextField
                                    size="small"
                                    fullWidth
                                    label="Catatan Wali Kelas (Opsional)"
                                    value={catatanWali}
                                    onChange={(e) => setCatatanWali(e.target.value)}
                                    sx={{ flex: 1, minWidth: 220 }}
                                />

                                <Button
                                    variant="contained"
                                    startIcon={savingDecision ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                                    disabled={savingDecision}
                                    onClick={handleSaveManualDecision}
                                    sx={{
                                        textTransform: "none",
                                        fontWeight: 700,
                                        borderRadius: 2,
                                        whiteSpace: "nowrap",
                                        flexShrink: 0,
                                        px: 2.5,
                                        height: 40,
                                    }}
                                >
                                    Simpan Keputusan
                                </Button>
                            </Stack>
                        )}
                    </Paper>

                    {/* Pengumpulan Berkas Rapor Google Drive */}
                    {!isStudent && (
                        <VerifiedDriveUploadCard
                            title="Pengumpulan Berkas Rapor Disahkan (Google Drive)"
                            subtitle={`Unggah link Google Drive dokumen rapor ${report.student.nama} (Semester ${semester}) yang telah disahkan.`}
                            savedUrl={report.decision.google_drive_url || ""}
                            savedNotes={report.decision.drive_notes || ""}
                            updatedAt={report.decision.updated_at || undefined}
                            updatedBy={report.decision.updated_by || undefined}
                            onSave={(url, notes) =>
                                saveDecision({
                                    google_drive_url: url,
                                    drive_notes: notes || "",
                                })
                            }
                        />
                    )}

                    {/* Preview Laporan Hasil Belajar (Rapor) */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: { xs: 2, md: 4 },
                            borderRadius: 3,
                            border: "1px solid",
                            borderColor: "divider",
                            bgcolor: "#ffffff",
                            color: "#000000",
                            fontFamily: '"Times New Roman", Times, serif',
                            "& .MuiTypography-root": { fontFamily: '"Times New Roman", Times, serif' },
                            overflowX: "auto",
                        }}
                    >
                        <Box sx={{ minWidth: 860, maxWidth: 1050, mx: "auto" }}>
                            <Typography align="center" sx={{ fontWeight: 800, fontSize: "1.15rem", mb: 2.5 }}>
                                LAPORAN HASIL BELAJAR (RAPOR)
                            </Typography>

                            <Grid container spacing={2} sx={{ mb: 2.5, fontSize: "0.88rem" }}>
                                <Grid size={{ xs: 6 }}>
                                    <Stack spacing={0.4}>
                                        <Box>Nama Peserta Didik : <strong>{report.student.nama}</strong></Box>
                                        <Box>NIS / NISN : {report.student.nisn || report.student.nis}</Box>
                                        <Box>Sekolah : {report.school_name}</Box>
                                        <Box>Alamat : {report.school_address}</Box>
                                    </Stack>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Stack spacing={0.4}>
                                        <Box>Kelas : <strong>{report.class_name}</strong></Box>
                                        <Box>Fase : {report.fase}</Box>
                                        <Box>Semester : {report.semester === "ganjil" ? "Ganjil" : "Genap"}</Box>
                                        <Box>Tahun Pelajaran : {report.periode}</Box>
                                    </Stack>
                                </Grid>
                            </Grid>

                            {/* Tabel Mata Pelajaran */}
                            <Box
                                component="table"
                                sx={{ width: "100%", borderCollapse: "collapse", border: "1px solid #000", fontSize: "0.84rem", mb: 2.5 }}
                            >
                                <thead>
                                    <tr style={{ backgroundColor: "#EAEAEA" }}>
                                        <th style={{ border: "1px solid #000", padding: "6px", width: 42 }}>NO</th>
                                        <th style={{ border: "1px solid #000", padding: "6px", width: 230 }}>Mata Pelajaran</th>
                                        <th style={{ border: "1px solid #000", padding: "6px", width: 85 }}>Nilai Akhir</th>
                                        <th style={{ border: "1px solid #000", padding: "6px" }}>Capaian Kompetensi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(report.subject_groups || []).map((grp) => (
                                        <React.Fragment key={grp.title}>
                                            <tr style={{ backgroundColor: "#F5F5F5" }}>
                                                <td colSpan={4} style={{ border: "1px solid #000", padding: "5px 8px", fontWeight: 700 }}>
                                                    {grp.title}
                                                </td>
                                            </tr>
                                            {grp.subjects.length === 0 ? (
                                                <tr>
                                                    <td colSpan={4} style={{ border: "1px solid #000", padding: "6px 10px", color: "#555" }}>
                                                        Belum ada data mata pelajaran.
                                                    </td>
                                                </tr>
                                            ) : (
                                                grp.subjects.map((s, idx) => (
                                                    <tr key={s.id_subject}>
                                                        <td style={{ border: "1px solid #000", padding: "6px", textAlign: "center" }}>
                                                            {idx + 1}
                                                        </td>
                                                        <td style={{ border: "1px solid #000", padding: "6px 8px" }}>
                                                            {s.nama_mapel}
                                                        </td>
                                                        <td style={{ border: "1px solid #000", padding: "6px", textAlign: "center", fontWeight: 700 }}>
                                                            {s.nilai_akhir ?? "-"}
                                                        </td>
                                                        <td style={{ border: "1px solid #000", padding: "6px 8px" }}>
                                                            {s.kelebihan && <div>{s.kelebihan}</div>}
                                                            {s.kekurangan && <div>{s.kekurangan}</div>}
                                                            {!s.kelebihan && !s.kekurangan && <div>-</div>}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </React.Fragment>
                                    ))}
                                </tbody>
                            </Box>

                            {/* Tabel Ekstrakurikuler */}
                            <Box
                                component="table"
                                sx={{ width: "100%", borderCollapse: "collapse", border: "1px solid #000", fontSize: "0.84rem", mb: 2.5 }}
                            >
                                <thead>
                                    <tr style={{ backgroundColor: "#EAEAEA" }}>
                                        <th style={{ border: "1px solid #000", padding: "6px", width: 42 }}>No.</th>
                                        <th style={{ border: "1px solid #000", padding: "6px", width: 230 }}>Ekstrakurikuler</th>
                                        <th style={{ border: "1px solid #000", padding: "6px" }}>Keterangan</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.extracurriculars.length === 0 ? (
                                        <tr>
                                            <td colSpan={3} style={{ border: "1px solid #000", padding: "6px 10px", color: "#555" }}>
                                                Belum mengikuti ekstrakurikuler.
                                            </td>
                                        </tr>
                                    ) : (
                                        report.extracurriculars.map((ex, idx) => (
                                            <tr key={idx}>
                                                <td style={{ border: "1px solid #000", padding: "6px", textAlign: "center" }}>{idx + 1}</td>
                                                <td style={{ border: "1px solid #000", padding: "6px 8px" }}>{ex.nama_ekstra}</td>
                                                <td style={{ border: "1px solid #000", padding: "6px 8px" }}>{ex.keterangan}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </Box>

                            {/* Ketidakhadiran & Keputusan */}
                            <Grid container spacing={3} sx={{ mb: 4, fontSize: "0.85rem" }}>
                                <Grid size={{ xs: 5 }}>
                                    <Box component="table" sx={{ width: "100%", borderCollapse: "collapse", border: "1px solid #000" }}>
                                        <thead>
                                            <tr style={{ backgroundColor: "#EAEAEA" }}>
                                                <th style={{ border: "1px solid #000", padding: "5px 8px", textAlign: "left" }}>Ketidakhadiran</th>
                                                <th style={{ border: "1px solid #000", padding: "5px 8px", width: 80 }}>Hari</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td style={{ border: "1px solid #000", padding: "5px 8px" }}>Sakit</td>
                                                <td style={{ border: "1px solid #000", padding: "5px 8px", textAlign: "center" }}>{report.attendance.sakit}</td>
                                            </tr>
                                            <tr>
                                                <td style={{ border: "1px solid #000", padding: "5px 8px" }}>Ijin</td>
                                                <td style={{ border: "1px solid #000", padding: "5px 8px", textAlign: "center" }}>{report.attendance.izin}</td>
                                            </tr>
                                            <tr>
                                                <td style={{ border: "1px solid #000", padding: "5px 8px" }}>Tanpa Keterangan</td>
                                                <td style={{ border: "1px solid #000", padding: "5px 8px", textAlign: "center" }}>{report.attendance.alpa}</td>
                                            </tr>
                                        </tbody>
                                    </Box>
                                </Grid>

                                <Grid size={{ xs: 7 }}>
                                    <Box sx={{ border: "1px solid #000", p: 1.5, height: "100%" }}>
                                        <Typography sx={{ fontWeight: 700, fontSize: "0.88rem" }}>Keputusan:</Typography>
                                        <Typography sx={{ fontSize: "0.84rem" }}>
                                            Berdasarkan pencapaian seluruh kompetensi, Peserta didik dinyatakan:
                                        </Typography>
                                        <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", mt: 0.5 }}>
                                            {report.decision.keputusan_manual || report.decision.rekomendasi}
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>

                            {/* Tanda Tangan */}
                            <Grid container spacing={2} sx={{ fontSize: "0.88rem" }}>
                                <Grid size={{ xs: 6 }} sx={{ pl: 6 }}>
                                    <Typography>Orang Tua Siswa</Typography>
                                    <Box sx={{ height: 92 }} />
                                    <Typography>_______________________</Typography>
                                </Grid>
                                <Grid size={{ xs: 6 }} sx={{ pl: 12 }}>
                                    <Typography>Palembang, {dateStr}</Typography>
                                    <Typography>Wali Kelas,</Typography>
                                    <Box sx={{ height: 84 }} />
                                    <Typography sx={{ fontWeight: 700 }}>{report.wali_kelas_name}</Typography>
                                </Grid>
                            </Grid>
                        </Box>
                    </Paper>
                </>
            )}
        </Box>
    );
};

export default RaporPage;
