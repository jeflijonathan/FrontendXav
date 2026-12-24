import React from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Grid,
    MenuItem,
    Paper,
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
import DownloadIcon from "@mui/icons-material/Download";
import { DashboardHeader } from "@components/Headers";
import { usePklGrades } from "../dashboardPklGrades/hooks/usePklGrades";
import { getEmptyRegistrationsMessage } from "../dashboardPklAttendance/utils/attendanceHelpers";
import { getScorePredicateColor } from "../dashboardPklGrades/utils/gradeHelpers";

interface DashboardPklRaporProps {
    embedded?: boolean;
}

const DashboardPklRapor: React.FC<DashboardPklRaporProps> = ({ embedded = false }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const {
        currentRole,
        registrations,
        selectedRegId,
        gradeData,
        computedItems,
        loadingRegs,
        loadingGrades,
        exportingRapor,
        handleRegChange,
        handleExportRaporDocx,
    } = usePklGrades();

    const defaultNote = gradeData
        ? `Siswa telah mengikuti kegiatan PKL bidang ${gradeData.major_name || "keahlian"} sesuai bidang usaha tempat praktik kerja lapangan.`
        : "";

    return (
        <Box sx={embedded ? undefined : { p: { xs: 2, md: 3 } }}>
            {!embedded && (
                <DashboardHeader
                    title="Rapor Praktik Kerja Lapangan (PKL)"
                    description="Lihat laporan hasil belajar PKL (Tujuan Pembelajaran, Skor, Deskripsi, Kehadiran) dan ekspor dokumen Rapor PKL (.docx)."
                />
            )}

            <Stack spacing={2.5} sx={{ mt: embedded ? 0 : 2 }}>
                <Card
                    variant="outlined"
                    sx={{
                        p: 2,
                        borderRadius: 2.5,
                        bgcolor: isDark ? "#18181b" : "#ffffff",
                        borderColor: isDark ? "#27272a" : "#e2e8f0",
                    }}
                >
                    <Stack
                        direction={{ xs: "column", md: "row" }}
                        spacing={2}
                        sx={{
                            alignItems: { xs: "stretch", md: "center" },
                            justifyContent: "space-between",
                        }}
                    >
                        <TextField
                            select
                            size="small"
                            label="Pilih Peserta Didik PKL"
                            value={selectedRegId}
                            onChange={(e) => handleRegChange(e.target.value)}
                            disabled={loadingRegs || registrations.length === 0}
                            sx={{ minWidth: { xs: "100%", md: 380 } }}
                        >
                            {registrations.map((reg) => (
                                <MenuItem key={reg.id} value={reg.id}>
                                    {reg.student?.name || "-"} — {reg.supervisor?.nama_iduka || "-"} ({reg.periode})
                                </MenuItem>
                            ))}
                        </TextField>

                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={
                                exportingRapor ? (
                                    <CircularProgress size={16} color="inherit" />
                                ) : (
                                    <DownloadIcon />
                                )
                            }
                            disabled={!selectedRegId || exportingRapor}
                            onClick={handleExportRaporDocx}
                            sx={{ fontWeight: 800, whiteSpace: "nowrap" }}
                        >
                            {exportingRapor ? "Mengekspor..." : "Export Rapor PKL (.docx)"}
                        </Button>
                    </Stack>
                </Card>

                {!loadingRegs && registrations.length === 0 && (
                    <Alert severity="info">{getEmptyRegistrationsMessage(currentRole)}</Alert>
                )}

                {loadingGrades ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                        <CircularProgress size={32} />
                    </Box>
                ) : gradeData ? (
                    <Card
                        variant="outlined"
                        sx={{
                            p: { xs: 2, md: 3.5 },
                            borderRadius: 2.5,
                            bgcolor: isDark ? "#09090b" : "#ffffff",
                            borderColor: isDark ? "#27272a" : "#cbd5e1",
                        }}
                    >
                        <Box sx={{ textAlign: "center", mb: 3 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>
                                SMK XAVERIUS PALEMBANG
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 800 }}>
                                TAHUN PELAJARAN {gradeData.periode}
                            </Typography>
                        </Box>

                        <Grid container spacing={1.25} sx={{ mb: 3 }}>
                            {[
                                { label: "Nama Peserta Didik", value: gradeData.nama_peserta },
                                { label: "NIS / NISN", value: gradeData.nisn || gradeData.nis },
                                { label: "Kelas", value: gradeData.kelas },
                                { label: "Program / Konsentrasi Keahlian", value: gradeData.major_name },
                                { label: "Tempat PKL", value: gradeData.tempat_pkl },
                                {
                                    label: "Tanggal PKL",
                                    value: `Mulai: ${gradeData.start_date || "-"}   •   Selesai: ${gradeData.end_date || "-"}`,
                                },
                                { label: "Nama Pembimbing IDUKA", value: gradeData.nama_pembimbing_iduka },
                                { label: "Nama Guru Pembimbing", value: gradeData.nama_guru_pembimbing },
                            ].map((row) => (
                                <Grid key={row.label} size={{ xs: 12, sm: 6 }}>
                                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                        {row.label}
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                        {row.value || "-"}
                                    </Typography>
                                </Grid>
                            ))}
                        </Grid>

                        <TableContainer component={Paper} variant="outlined">
                            <Table size="small">
                                <TableHead>
                                    <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f1f5f9" }}>
                                        <TableCell sx={{ fontWeight: 900, minWidth: 260 }}>
                                            TUJUAN PEMBELAJARAN
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 900, width: 90, textAlign: "center" }}>
                                            SKOR
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 900 }}>DESKRIPSI</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {computedItems.map((tp) => (
                                        <TableRow key={tp.id}>
                                            <TableCell>
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {tp.title}
                                                </Typography>
                                            </TableCell>
                                            <TableCell sx={{ textAlign: "center" }}>
                                                <Chip
                                                    size="small"
                                                    color={getScorePredicateColor(tp.score)}
                                                    label={
                                                        tp.score !== null && tp.score !== undefined
                                                            ? tp.score
                                                            : "-"
                                                    }
                                                    sx={{ fontWeight: 800 }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2">
                                                    {tp.description ||
                                                        "Belum ada nilai untuk menghasilkan deskripsi."}
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        <Paper variant="outlined" sx={{ p: 2, mt: 2.5, borderRadius: 2 }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, display: "block", mb: 0.5 }}>
                                Catatan:
                            </Typography>
                            <Typography variant="body2">
                                {gradeData.notes || defaultNote}
                            </Typography>
                        </Paper>

                        <Stack
                            direction={{ xs: "column", md: "row" }}
                            spacing={3}
                            sx={{ mt: 3, justifyContent: "space-between", alignItems: { md: "flex-start" } }}
                        >
                            <TableContainer component={Paper} variant="outlined" sx={{ maxWidth: 320 }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f8fafc" }}>
                                            <TableCell colSpan={2} sx={{ fontWeight: 900 }}>
                                                Kehadiran
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        <TableRow>
                                            <TableCell>Sakit</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                                {gradeData.attendance_summary.sakit || "-"} Hari
                                            </TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell>Izin</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                                {gradeData.attendance_summary.izin || "-"} Hari
                                            </TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell>Tanpa Keterangan</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                                {gradeData.attendance_summary.alpa || "-"} Hari
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>

                            <Stack direction={{ xs: "column", sm: "row" }} spacing={5} sx={{ pr: 2 }}>
                                <Box>
                                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                        Kepala Sekolah,
                                    </Typography>
                                    <Box sx={{ height: 48 }} />
                                    <Typography variant="body2" sx={{ fontWeight: 800 }}>
                                        {gradeData.kepala_sekolah?.name || "-"}
                                    </Typography>
                                    {gradeData.kepala_sekolah?.niy && (
                                        <Typography variant="caption" color="text.secondary">
                                            NIY. {gradeData.kepala_sekolah.niy}
                                        </Typography>
                                    )}
                                </Box>
                                <Box>
                                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                        Pembimbing Dunia Kerja,
                                    </Typography>
                                    <Box sx={{ height: 48 }} />
                                    <Typography variant="body2" sx={{ fontWeight: 800 }}>
                                        {gradeData.nama_pembimbing_iduka || "-"}
                                    </Typography>
                                </Box>
                            </Stack>
                        </Stack>
                    </Card>
                ) : null}
            </Stack>
        </Box>
    );
};

export default DashboardPklRapor;
