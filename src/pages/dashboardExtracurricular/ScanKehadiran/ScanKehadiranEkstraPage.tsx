import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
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
    Tooltip,
    Typography,
} from "@mui/material";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import RefreshIcon from "@mui/icons-material/Refresh";
import { DashboardHeader } from "@components/Headers";
import {
    StudentStepScanDialog,
    type ParsedQrInfo,
    type StudentStepScanSubmitPayload,
} from "@components/Attendance";
import ExtracurricularService from "@api/extracurricular/service";
import type {
    MyExtraAttendanceItem,
    MyExtraAttendanceMatrixItem,
    MyExtracurricularModel,
} from "@api/extracurricular/model";
import attendanceService from "@api/attendance/service";
import { snackbar } from "@utils/snackbar";

const extraService = new ExtracurricularService();

const STATUS_BADGE_STYLE: Record<string, { letter: string; border: string; bg: string; color: string; label: string }> = {
    HADIR: { letter: "H", border: "#4ade80", bg: "#f0fdf4", color: "#15803d", label: "Hadir" },
    IZIN: { letter: "I", border: "#60a5fa", bg: "#eff6ff", color: "#1d4ed8", label: "Izin" },
    SAKIT: { letter: "S", border: "#fbbf24", bg: "#fffbeb", color: "#b45309", label: "Sakit" },
    ALPA: { letter: "A", border: "#f87171", bg: "#fef2f2", color: "#b91c1c", label: "Alpa" },
};

const ScanKehadiranEkstraPage: React.FC = () => {
    const [matrix, setMatrix] = useState<MyExtraAttendanceMatrixItem[]>([]);
    const [records, setRecords] = useState<MyExtraAttendanceItem[]>([]);
    const [myExtras, setMyExtras] = useState<MyExtracurricularModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [attendanceError, setAttendanceError] = useState<string | null>(null);
    const [filterEkstra, setFilterEkstra] = useState("ALL");
    const [isScanOpen, setIsScanOpen] = useState(false);
    const [scanSettings, setScanSettings] = useState({
        use_face_verification: true,
        use_geolocation: false,
    });

    const loadMyAttendance = useCallback(async () => {
        setLoading(true);
        setAttendanceError(null);
        try {
            const data = await extraService.getMyAttendance();
            setMatrix(Array.isArray(data?.matrix) ? data.matrix : []);
            setRecords(Array.isArray(data?.records) ? data.records : []);
        } catch (err: any) {
            const msg = err?.message || "Gagal memuat daftar kehadiran ekstrakurikuler";
            if (msg.toLowerCase().includes("method not allowed") || err?.status_code === 405) {
                setAttendanceError(
                    "Endpoint riwayat kehadiran (/extracurriculars/my-attendance) belum aktif di server backend. Silakan restart server backend."
                );
            } else {
                setAttendanceError(msg);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadMyAttendance();
        extraService.getMyExtracurriculars({
            onSuccess: (data) => setMyExtras(data),
            onError: () => {},
        });
        attendanceService
            .getSettings()
            .then((s) => {
                if (s) {
                    setScanSettings({
                        use_face_verification: Boolean(s.use_face_verification),
                        use_geolocation: Boolean(s.use_geolocation),
                    });
                }
            })
            .catch(() => {});
    }, [loadMyAttendance]);

    const ekstraOptions = useMemo(() => {
        const map = new Map<string, string>();
        matrix.forEach((m) => {
            if (!map.has(m.id_extracurricular)) {
                map.set(m.id_extracurricular, m.nama_ekstra);
            }
        });
        myExtras.forEach((ex) => {
            if (ex.status_peserta === "aktif" && !map.has(ex.id_extracurricular)) {
                map.set(ex.id_extracurricular, ex.nama_ekstra);
            }
        });
        records.forEach((r) => {
            if (!map.has(r.id_extracurricular)) {
                map.set(r.id_extracurricular, r.nama_ekstra);
            }
        });
        return Array.from(map.entries()).map(([id, nama]) => ({ id, nama }));
    }, [matrix, myExtras, records]);

    const filteredMatrix = useMemo(() => {
        if (filterEkstra === "ALL") return matrix;
        return matrix.filter((m) => m.id_extracurricular === filterEkstra);
    }, [matrix, filterEkstra]);

    const maxMeetings = useMemo(() => {
        let max = 0;
        filteredMatrix.forEach((row) => {
            if (row.meetings.length > max) max = row.meetings.length;
        });
        return max;
    }, [filteredMatrix]);

    const summary = useMemo(() => {
        const total = filteredMatrix.reduce((acc, row) => acc + row.total_meetings, 0);
        const hadir = filteredMatrix.reduce((acc, row) => acc + row.hadir_count, 0);
        const tidakHadir = filteredMatrix.reduce((acc, row) => acc + row.tidak_hadir_count, 0);
        return { total, hadir, tidakHadir };
    }, [filteredMatrix]);

    const handleParseEkstraQr = (rawText: string): ParsedQrInfo => {
        try {
            const parsed = JSON.parse(rawText);
            if (parsed?.type !== "PRESENSI_EKSTRA" || !parsed?.id_extracurricular || !parsed?.date) {
                return { valid: false, error: "QR Code bukan barcode presensi ekstrakurikuler." };
            }
            return {
                valid: true,
                label: `${parsed.nama_ekstra || "Ekstrakurikuler"} • Pertemuan ${parsed.pertemuan_ke || 1}`,
                detail: `${parsed.day || ""} ${parsed.date} ${parsed.time_range ? `(${parsed.time_range})` : ""}`.trim(),
                data: parsed,
            };
        } catch {
            return { valid: false, error: "Format QR Code tidak dikenali. Pastikan scan barcode dari pembina." };
        }
    };

    const handleSubmitStudentScan = async (payload: StudentStepScanSubmitPayload) => {
        const qr = payload.parsedQr;
        try {
            const res = await extraService.scanAttendance(qr.id_extracurricular, {
                meeting_date: qr.date,
                meeting_number: Number(qr.pertemuan_ke || 1),
                day: qr.day,
                time_range: qr.time_range,
                barcode: payload.rawQr,
                face_image_base64: payload.face_image_base64 || undefined,
                latitude: payload.latitude ?? undefined,
                longitude: payload.longitude ?? undefined,
                use_face_verification: scanSettings.use_face_verification,
                use_geolocation: scanSettings.use_geolocation,
            });
            snackbar.success(res?.message || "Presensi ekstrakurikuler berhasil dicatat!");
            await loadMyAttendance();
            return {
                message: res?.message || "Presensi ekstrakurikuler berhasil dicatat.",
                student_name: res?.student_name,
                nis: res?.nis,
                status: res?.status || "HADIR",
                verification_method: res?.verification_method,
            };
        } catch (err: any) {
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                "Gagal mencatat presensi ekstrakurikuler";
            throw new Error(msg);
        }
    };

    return (
        <Box>
            <DashboardHeader
                title="Scan & Daftar Kehadiran Ekstrakurikuler"
                description="Scan barcode presensi dari pembina dan pantau matriks kehadiran per pertemuan ekstrakurikuler Anda."
            >
                <Stack direction="row" spacing={1} alignItems="center">
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={loadMyAttendance}
                        disabled={loading}
                        sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                    >
                        Refresh
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<QrCodeScannerIcon />}
                        onClick={() => setIsScanOpen(true)}
                        sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, whiteSpace: "nowrap" }}
                    >
                        Scan Presensi Ekstrakurikuler
                    </Button>
                </Stack>
            </DashboardHeader>

            {/* Summary & Filter */}
            <Card variant="outlined" sx={{ p: 2, mb: 2.5, borderRadius: 3 }}>
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    justifyContent="space-between"
                    alignItems={{ xs: "stretch", sm: "center" }}
                >
                    <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                        <Chip label={`Total Pertemuan: ${summary.total}`} variant="outlined" sx={{ fontWeight: 700 }} />
                        <Chip label={`Hadir: ${summary.hadir}`} color="success" sx={{ fontWeight: 700 }} />
                        <Chip
                            label={`Izin/Sakit/Alpa: ${summary.tidakHadir}`}
                            color={summary.tidakHadir > 0 ? "warning" : "default"}
                            variant="outlined"
                            sx={{ fontWeight: 700 }}
                        />
                    </Stack>

                    <TextField
                        select
                        size="small"
                        label="Filter Ekstrakurikuler"
                        value={filterEkstra}
                        onChange={(e) => setFilterEkstra(e.target.value)}
                        sx={{ minWidth: 240 }}
                    >
                        <MenuItem value="ALL">Semua Ekstrakurikuler</MenuItem>
                        {ekstraOptions.length === 0 ? (
                            <MenuItem value="" disabled>
                                -
                            </MenuItem>
                        ) : (
                            ekstraOptions.map((opt) => (
                                <MenuItem key={opt.id} value={opt.id}>
                                    {opt.nama}
                                </MenuItem>
                            ))
                        )}
                    </TextField>
                </Stack>
            </Card>

            {attendanceError && (
                <Alert severity="warning" sx={{ mb: 2.5, borderRadius: 2 }}>
                    {attendanceError}
                </Alert>
            )}

            {/* Meeting Matrix Table */}
            {loading ? (
                <Stack alignItems="center" py={6}>
                    <CircularProgress />
                </Stack>
            ) : filteredMatrix.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                    Anda belum terdaftar pada ekstrakurikuler aktif apa pun.
                </Alert>
            ) : (
                <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{
                        borderRadius: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        overflowX: "auto",
                    }}
                >
                    <Table size="small" sx={{ minWidth: Math.max(650, 380 + maxMeetings * 48) }}>
                        <TableHead>
                            <TableRow sx={{ bgcolor: "action.hover" }}>
                                <TableCell
                                    sx={{
                                        fontWeight: 800,
                                        fontSize: "0.75rem",
                                        letterSpacing: "0.04em",
                                        color: "text.secondary",
                                        position: "sticky",
                                        left: 0,
                                        zIndex: 3,
                                        bgcolor: "background.paper",
                                        borderRight: "1px solid",
                                        borderColor: "divider",
                                        minWidth: 210,
                                    }}
                                >
                                    EKSTRAKURIKULER
                                </TableCell>
                                {Array.from({ length: maxMeetings }, (_, i) => i + 1).map((num) => (
                                    <TableCell
                                        key={num}
                                        align="center"
                                        sx={{
                                            fontWeight: 700,
                                            fontSize: "0.75rem",
                                            color: "text.secondary",
                                            minWidth: 44,
                                            px: 0.75,
                                        }}
                                    >
                                        {num}
                                    </TableCell>
                                ))}
                                <TableCell
                                    align="center"
                                    sx={{
                                        fontWeight: 800,
                                        fontSize: "0.75rem",
                                        letterSpacing: "0.04em",
                                        color: "text.secondary",
                                        position: "sticky",
                                        right: 0,
                                        zIndex: 3,
                                        bgcolor: "background.paper",
                                        borderLeft: "1px solid",
                                        borderColor: "divider",
                                        minWidth: 120,
                                    }}
                                >
                                    % KEHADIRAN
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredMatrix.map((row) => (
                                <TableRow key={row.id_extracurricular} hover>
                                    <TableCell
                                        sx={{
                                            position: "sticky",
                                            left: 0,
                                            zIndex: 2,
                                            bgcolor: "background.paper",
                                            borderRight: "1px solid",
                                            borderColor: "divider",
                                            py: 1.5,
                                        }}
                                    >
                                        <Typography variant="body2" fontWeight={700}>
                                            {row.nama_ekstra}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                                            {row.coaches}
                                        </Typography>
                                        <Chip
                                            size="small"
                                            label={`H: ${row.hadir_count}`}
                                            sx={{
                                                height: 20,
                                                fontSize: "0.7rem",
                                                fontWeight: 700,
                                                bgcolor: "#dcfce7",
                                                color: "#15803d",
                                            }}
                                        />
                                    </TableCell>
                                    {Array.from({ length: maxMeetings }, (_, idx) => {
                                        const cell = row.meetings[idx];
                                        if (!cell) {
                                            return (
                                                <TableCell key={idx} align="center" sx={{ color: "text.disabled" }}>
                                                    –
                                                </TableCell>
                                            );
                                        }
                                        const badge = cell.status ? STATUS_BADGE_STYLE[cell.status] : null;
                                        const tooltipTitle = (
                                            <Box sx={{ p: 0.25 }}>
                                                <Typography variant="caption" fontWeight={700} display="block">
                                                    Pertemuan {cell.pertemuan_ke} • {cell.day}, {cell.date}
                                                </Typography>
                                                <Typography variant="caption" display="block">
                                                    Jam: {cell.time_range}
                                                </Typography>
                                                <Typography variant="caption" display="block">
                                                    Status: {badge ? badge.label : "Belum dicatat"}
                                                </Typography>
                                                {cell.agenda && cell.agenda !== "-" && (
                                                    <Typography variant="caption" display="block">
                                                        Agenda: {cell.agenda}
                                                    </Typography>
                                                )}
                                                {cell.notes && (
                                                    <Typography variant="caption" display="block">
                                                        Catatan: {cell.notes}
                                                    </Typography>
                                                )}
                                            </Box>
                                        );

                                        return (
                                            <TableCell key={idx} align="center" sx={{ px: 0.5 }}>
                                                <Tooltip title={tooltipTitle} arrow>
                                                    {badge ? (
                                                        <Box
                                                            sx={{
                                                                width: 28,
                                                                height: 28,
                                                                borderRadius: "50%",
                                                                border: `1.5px solid ${badge.border}`,
                                                                bgcolor: badge.bg,
                                                                color: badge.color,
                                                                fontWeight: 800,
                                                                fontSize: "0.75rem",
                                                                display: "inline-flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                cursor: "pointer",
                                                            }}
                                                        >
                                                            {badge.letter}
                                                        </Box>
                                                    ) : (
                                                        <Box
                                                            component="span"
                                                            sx={{
                                                                color: "text.secondary",
                                                                fontWeight: 600,
                                                                cursor: "pointer",
                                                            }}
                                                        >
                                                            –
                                                        </Box>
                                                    )}
                                                </Tooltip>
                                            </TableCell>
                                        );
                                    })}
                                    <TableCell
                                        align="center"
                                        sx={{
                                            position: "sticky",
                                            right: 0,
                                            zIndex: 2,
                                            bgcolor: "background.paper",
                                            borderLeft: "1px solid",
                                            borderColor: "divider",
                                        }}
                                    >
                                        <Chip
                                            size="small"
                                            label={`${row.attendance_percentage.toFixed(1)}%`}
                                            sx={{
                                                fontWeight: 800,
                                                bgcolor: row.attendance_percentage >= 75 || row.recorded_count === 0 ? "#dcfce7" : "#fef3c7",
                                                color: row.attendance_percentage >= 75 || row.recorded_count === 0 ? "#15803d" : "#b45309",
                                                border: "1px solid",
                                                borderColor: row.attendance_percentage >= 75 || row.recorded_count === 0 ? "#4ade80" : "#fbbf24",
                                            }}
                                        />
                                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
                                            {row.hadir_count}/{row.recorded_count} tercatat
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <StudentStepScanDialog
                open={isScanOpen}
                onClose={() => setIsScanOpen(false)}
                title="Scan Presensi Ekstrakurikuler"
                subtitle="Tahap 1: Scan Barcode pembina • Tahap 2: Verifikasi wajah asli & GPS • Tahap 3: Selesai"
                requireFace={scanSettings.use_face_verification}
                requireGeo={scanSettings.use_geolocation}
                onParseQr={handleParseEkstraQr}
                onSubmit={handleSubmitStudentScan}
            />
        </Box>
    );
};

export default ScanKehadiranEkstraPage;
