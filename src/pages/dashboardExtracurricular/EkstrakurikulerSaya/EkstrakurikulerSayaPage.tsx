import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import { DashboardHeader } from "@components/Headers";
import {
    StudentStepScanDialog,
    type ParsedQrInfo,
    type StudentStepScanSubmitPayload,
} from "@components/Attendance";
import ExtracurricularService from "@api/extracurricular/service";
import type { MyExtracurricularModel } from "@api/extracurricular/model";
import attendanceService from "@api/attendance/service";
import { snackbar } from "@utils/snackbar";

const extraService = new ExtracurricularService();

const EkstrakurikulerSayaPage: React.FC = () => {
    const location = useLocation();
    const isScanRoute = location.pathname.endsWith("/scan");
    const [items, setItems] = useState<MyExtracurricularModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [isScanOpen, setIsScanOpen] = useState(isScanRoute);
    const [scanSettings, setScanSettings] = useState({
        use_face_verification: true,
        use_geolocation: false,
    });

    useEffect(() => {
        if (isScanRoute) {
            setIsScanOpen(true);
        }
    }, [isScanRoute]);

    useEffect(() => {
        extraService.getMyExtracurriculars({
            onSuccess: (data) => setItems(data),
            onError: (err) => snackbar.error(err.message || "Gagal memuat ekstrakurikuler saya"),
            onFullfilled: () => setLoading(false),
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
    }, []);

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
                face_image_base64: payload.face_image_base64,
                latitude: payload.latitude,
                longitude: payload.longitude,
                use_face_verification: scanSettings.use_face_verification,
                use_geolocation: scanSettings.use_geolocation,
            });
            snackbar.success(res?.message || "Presensi ekstrakurikuler berhasil dicatat!");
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
                title={isScanRoute ? "Scan Kehadiran Ekstrakurikuler" : "Ekstrakurikuler Saya"}
                description="Scan barcode presensi dari pembina (tahap demi tahap) serta lihat daftar ekstrakurikuler yang Anda ikuti"
            >
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<QrCodeScannerIcon />}
                    onClick={() => setIsScanOpen(true)}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, whiteSpace: "nowrap" }}
                >
                    Scan Presensi Ekstrakurikuler
                </Button>
            </DashboardHeader>

            {loading ? (
                <Stack alignItems="center" py={6}>
                    <CircularProgress />
                </Stack>
            ) : items.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                    Anda belum terdaftar pada ekstrakurikuler apa pun. Silakan buka menu{" "}
                    <strong>Registrasi Ekstrakurikuler</strong> untuk mendaftar.
                </Alert>
            ) : (
                <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700 }}>Nama Ekstra</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Tahun Ajaran / Semester</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Jadwal</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Pembina</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Predikat</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Deskripsi Nilai</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {items.map((item) => (
                                <TableRow key={item.id_participant} hover>
                                    <TableCell sx={{ fontWeight: 600 }}>{item.nama_ekstra}</TableCell>
                                    <TableCell sx={{ textTransform: "capitalize" }}>
                                        TP {item.periode} • {item.semester}
                                    </TableCell>
                                    <TableCell>{item.jadwal}</TableCell>
                                    <TableCell>
                                        {item.coaches.length > 0 ? item.coaches.join(", ") : "-"}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            size="small"
                                            label={item.status_peserta === "aktif" ? "Aktif" : "Keluar"}
                                            color={item.status_peserta === "aktif" ? "success" : "default"}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ textTransform: "capitalize", fontWeight: 600 }}>
                                        {item.grade?.predikat_label || "-"}
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">
                                            {item.grade?.deskripsi || "Belum dinilai"}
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

export default EkstrakurikulerSayaPage;
