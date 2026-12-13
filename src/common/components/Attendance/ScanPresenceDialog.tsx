import React, { useEffect, useRef, useState } from 'react';
import {
    Box,
    Stack,
    Typography,
    Button,
    TextField,
    Chip,
    Alert,
    CircularProgress,
    Grid,
} from '@mui/material';
import { BaseDialog, DialogHeader, DialogBody, DialogFooter } from '@components/Dialog';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import FaceRetouchingNaturalIcon from '@mui/icons-material/FaceRetouchingNatural';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import ReplayIcon from '@mui/icons-material/Replay';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import { useTheme } from '@mui/material/styles';
import { Html5Qrcode } from 'html5-qrcode';
import { captureVideoFrameBase64, getBrowserPosition } from './scanMediaHelper';

export interface ScanPresenceSubmitPayload {
    barcode: string;
    faceImageBase64?: string;
    latitude?: number;
    longitude?: number;
}

export interface ScanPresenceResult {
    success: boolean;
    message: string;
    studentName?: string;
}

interface ScanPresenceDialogProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
    useFaceVerification: boolean;
    useGeolocation: boolean;
    onSubmitScan: (payload: ScanPresenceSubmitPayload) => Promise<ScanPresenceResult>;
    isSubmitting?: boolean;
    readerId?: string;
}

export const ScanPresenceDialog: React.FC<ScanPresenceDialogProps> = ({
    isOpen,
    onClose,
    title = 'Scan Barcode Presensi Siswa',
    description = 'Scan kartu/barcode siswa dengan opsi verifikasi wajah asli (Anti-Spoofing) & lokasi GPS.',
    useFaceVerification,
    useGeolocation,
    onSubmitScan,
    isSubmitting = false,
    readerId = 'reusable-presence-barcode-reader',
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const [barcodeValue, setBarcodeValue] = useState('');
    const [isScanningCamera, setIsScanningCamera] = useState(false);
    const [faceSnapshot, setFaceSnapshot] = useState<string | null>(null);
    const [gpsCoords, setGpsCoords] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(null);
    const [gpsError, setGpsError] = useState<string | null>(null);
    const [isFetchingGps, setIsFetchingGps] = useState(false);
    const [lastResult, setLastResult] = useState<ScanPresenceResult | null>(null);

    const qrScannerRef = useRef<Html5Qrcode | null>(null);
    const faceVideoRef = useRef<HTMLVideoElement | null>(null);
    const faceStreamRef = useRef<MediaStream | null>(null);

    const stopBarcodeScanner = async () => {
        if (qrScannerRef.current) {
            try {
                await qrScannerRef.current.stop();
                qrScannerRef.current.clear();
            } catch {
                // ignore
            }
            qrScannerRef.current = null;
        }
        setIsScanningCamera(false);
    };

    const startBarcodeScanner = async () => {
        await stopBarcodeScanner();
        try {
            const scanner = new Html5Qrcode(readerId);
            qrScannerRef.current = scanner;
            setIsScanningCamera(true);
            await scanner.start(
                { facingMode: 'environment' },
                { fps: 10, qrbox: { width: 240, height: 150 } },
                (decodedText) => {
                    setBarcodeValue(decodedText);
                    stopBarcodeScanner();
                },
                () => {}
            );
        } catch {
            setIsScanningCamera(false);
        }
    };

    const stopFaceCamera = () => {
        if (faceStreamRef.current) {
            faceStreamRef.current.getTracks().forEach((t) => t.stop());
            faceStreamRef.current = null;
        }
        if (faceVideoRef.current) {
            faceVideoRef.current.srcObject = null;
        }
    };

    const startFaceCamera = async () => {
        stopFaceCamera();
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
                audio: false,
            });
            faceStreamRef.current = stream;
            if (faceVideoRef.current) {
                faceVideoRef.current.srcObject = stream;
            }
        } catch {
            // ignore camera denial
        }
    };

    const refreshGps = async () => {
        setIsFetchingGps(true);
        setGpsError(null);
        try {
            const pos = await getBrowserPosition();
            setGpsCoords(pos);
        } catch (err: any) {
            setGpsError(err?.message || 'Gagal mendapatkan lokasi GPS');
        } finally {
            setIsFetchingGps(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            setLastResult(null);
            if (useFaceVerification) startFaceCamera();
            if (useGeolocation) refreshGps();
        } else {
            stopBarcodeScanner();
            stopFaceCamera();
        }
        return () => {
            stopBarcodeScanner();
            stopFaceCamera();
        };
    }, [isOpen, useFaceVerification, useGeolocation]);

    const handleCaptureFace = () => {
        const b64 = captureVideoFrameBase64(faceVideoRef.current);
        if (b64) setFaceSnapshot(b64);
    };

    const handleSubmit = async () => {
        if (!barcodeValue.trim()) {
            setLastResult({ success: false, message: 'Masukkan atau scan barcode/NIS siswa terlebih dahulu.' });
            return;
        }
        let capturedFace = faceSnapshot;
        if (useFaceVerification && !capturedFace) {
            capturedFace = captureVideoFrameBase64(faceVideoRef.current);
            if (capturedFace) setFaceSnapshot(capturedFace);
        }
        const res = await onSubmitScan({
            barcode: barcodeValue.trim(),
            faceImageBase64: capturedFace || undefined,
            latitude: gpsCoords?.latitude,
            longitude: gpsCoords?.longitude,
        });
        setLastResult(res);
        if (res.success) {
            setBarcodeValue('');
            setFaceSnapshot(null);
        }
    };

    return (
        <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="md">
            <DialogHeader title={title} description={description} onClose={onClose} />

            <DialogBody>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    <Chip
                        icon={<QrCodeScannerIcon sx={{ fontSize: '16px !important' }} />}
                        label="Barcode / QR: Aktif"
                        size="small"
                        color="primary"
                        sx={{ fontWeight: 700 }}
                    />
                    <Chip
                        icon={<FaceRetouchingNaturalIcon sx={{ fontSize: '16px !important' }} />}
                        label={`Anti-Fake Face: ${useFaceVerification ? 'Aktif' : 'Nonaktif'}`}
                        size="small"
                        color={useFaceVerification ? 'success' : 'default'}
                        variant={useFaceVerification ? 'filled' : 'outlined'}
                        sx={{ fontWeight: 700 }}
                    />
                    <Chip
                        icon={<LocationOnIcon sx={{ fontSize: '16px !important' }} />}
                        label={`Geolocation GPS: ${useGeolocation ? 'Aktif' : 'Nonaktif'}`}
                        size="small"
                        color={useGeolocation ? 'info' : 'default'}
                        variant={useGeolocation ? 'filled' : 'outlined'}
                        sx={{ fontWeight: 700 }}
                    />
                </Stack>

                {useGeolocation && (
                    <Alert
                        severity={gpsCoords ? 'info' : gpsError ? 'error' : 'warning'}
                        sx={{ mb: 2, borderRadius: 2 }}
                        action={
                            <Button
                                size="small"
                                color="inherit"
                                startIcon={isFetchingGps ? <CircularProgress size={14} /> : <MyLocationIcon />}
                                onClick={refreshGps}
                                disabled={isFetchingGps}
                                sx={{ textTransform: 'none', fontWeight: 700 }}
                            >
                                Perbarui GPS
                            </Button>
                        }
                    >
                        {gpsCoords
                            ? `Lokasi GPS terdeteksi: ${gpsCoords.latitude.toFixed(5)}, ${gpsCoords.longitude.toFixed(5)} (±${Math.round(gpsCoords.accuracy)}m)`
                            : gpsError || 'Mengambil koordinat lokasi GPS...'}
                    </Alert>
                )}

                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: useFaceVerification ? 6 : 12 }}>
                        <Box
                            sx={{
                                p: 2,
                                borderRadius: 2.5,
                                border: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                bgcolor: isDark ? '#27272a' : '#f8fafc',
                                height: '100%',
                            }}
                        >
                            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5 }}>
                                1. Scan Barcode / NIS / NISN
                            </Typography>

                            <Box
                                id={readerId}
                                sx={{
                                    width: '100%',
                                    minHeight: isScanningCamera ? 210 : 0,
                                    mb: 1.5,
                                    borderRadius: 2,
                                    overflow: 'hidden',
                                    bgcolor: '#000',
                                    display: isScanningCamera ? 'block' : 'none',
                                }}
                            />

                            <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
                                {!isScanningCamera ? (
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        fullWidth
                                        startIcon={<QrCodeScannerIcon />}
                                        onClick={startBarcodeScanner}
                                        sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
                                    >
                                        Buka Kamera Scan Barcode
                                    </Button>
                                ) : (
                                    <Button
                                        variant="outlined"
                                        color="warning"
                                        size="small"
                                        fullWidth
                                        onClick={stopBarcodeScanner}
                                        sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
                                    >
                                        Tutup Kamera Barcode
                                    </Button>
                                )}
                            </Stack>

                            <TextField
                                label="Kode Barcode / NIS / NISN Siswa"
                                fullWidth
                                size="small"
                                value={barcodeValue}
                                onChange={(e) => setBarcodeValue(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !useFaceVerification) {
                                        e.preventDefault();
                                        handleSubmit();
                                    }
                                }}
                                placeholder="Arahkan scanner USB atau ketik NIS/NISN..."
                                sx={{
                                    '& .MuiInputBase-root': {
                                        bgcolor: isDark ? '#18181b' : '#ffffff',
                                        borderRadius: 2,
                                    },
                                }}
                            />
                        </Box>
                    </Grid>

                    {useFaceVerification && (
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Box
                                sx={{
                                    p: 2,
                                    borderRadius: 2.5,
                                    border: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                    bgcolor: isDark ? '#27272a' : '#f8fafc',
                                    height: '100%',
                                }}
                            >
                                <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5 }}>
                                    2. Verifikasi Wajah Asli (Anti-Spoofing)
                                </Typography>

                                <Box
                                    sx={{
                                        position: 'relative',
                                        width: '100%',
                                        height: 210,
                                        borderRadius: 2,
                                        overflow: 'hidden',
                                        bgcolor: '#000',
                                        mb: 1.5,
                                    }}
                                >
                                    {faceSnapshot ? (
                                        <img
                                            src={faceSnapshot}
                                            alt="Face Snapshot"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                    ) : (
                                        <video
                                            ref={faceVideoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                                        />
                                    )}
                                </Box>

                                <Stack direction="row" spacing={1}>
                                    {!faceSnapshot ? (
                                        <Button
                                            variant="outlined"
                                            color="success"
                                            size="small"
                                            fullWidth
                                            startIcon={<CameraAltIcon />}
                                            onClick={handleCaptureFace}
                                            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
                                        >
                                            Ambil Foto Wajah
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="outlined"
                                            color="inherit"
                                            size="small"
                                            fullWidth
                                            startIcon={<ReplayIcon />}
                                            onClick={() => setFaceSnapshot(null)}
                                            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
                                        >
                                            Ulangi Foto Wajah
                                        </Button>
                                    )}
                                </Stack>
                            </Box>
                        </Grid>
                    )}
                </Grid>

                {lastResult && (
                    <Alert
                        severity={lastResult.success ? 'success' : 'error'}
                        icon={lastResult.success ? <CheckCircleIcon /> : undefined}
                        sx={{ mt: 2, borderRadius: 2, fontWeight: 600 }}
                    >
                        {lastResult.message}
                    </Alert>
                )}
            </DialogBody>

            <DialogFooter>
                <Button onClick={onClose} color="inherit" sx={{ textTransform: 'none', borderRadius: 2 }}>
                    Tutup
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
                >
                    {isSubmitting ? 'Memverifikasi...' : 'Verifikasi & Catat Hadir'}
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default ScanPresenceDialog;
