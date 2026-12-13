import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Paper,
    Stack,
    Step,
    StepLabel,
    Stepper,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import FaceRetouchingNaturalIcon from '@mui/icons-material/FaceRetouchingNatural';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import { captureVideoFrameBase64, getBrowserPosition } from './scanMediaHelper';

export interface ParsedQrInfo {
    valid: boolean;
    error?: string;
    label?: string;
    detail?: string;
    data?: any;
}

export interface StudentStepScanSubmitPayload {
    rawQr: string;
    parsedQr: any;
    face_image_base64: string | null;
    latitude: number | null;
    longitude: number | null;
}

export interface StudentStepScanResult {
    message: string;
    student_name?: string;
    nis?: string;
    status?: string;
    verification_method?: string;
}

interface Props {
    open: boolean;
    onClose: () => void;
    title?: string;
    subtitle?: string;
    requireFace?: boolean;
    requireGeo?: boolean;
    onParseQr: (rawText: string) => ParsedQrInfo;
    onSubmit: (payload: StudentStepScanSubmitPayload) => Promise<StudentStepScanResult>;
}

const STEPS = ['Scan Barcode Guru', 'Verifikasi Wajah & Lokasi', 'Selesai'];

export const StudentStepScanDialog: React.FC<Props> = ({
    open,
    onClose,
    title = 'Scan Presensi Siswa',
    subtitle = 'Ikuti tahapan berikut: Scan QR dari pembina/guru, verifikasi wajah & lokasi, lalu selesai.',
    requireFace = true,
    requireGeo = true,
    onParseQr,
    onSubmit,
}) => {
    const [activeStep, setActiveStep] = useState<0 | 1 | 2>(0);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [rawQr, setRawQr] = useState('');
    const [parsedQrInfo, setParsedQrInfo] = useState<ParsedQrInfo | null>(null);

    const [coords, setCoords] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(null);
    const [gpsLoading, setGpsLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<StudentStepScanResult | null>(null);

    const qrVideoRef = useRef<HTMLVideoElement | null>(null);
    const qrStreamRef = useRef<MediaStream | null>(null);
    const qrTimerRef = useRef<number | null>(null);

    const faceVideoRef = useRef<HTMLVideoElement | null>(null);
    const faceStreamRef = useRef<MediaStream | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const stopQrCamera = () => {
        if (qrTimerRef.current) {
            window.clearInterval(qrTimerRef.current);
            qrTimerRef.current = null;
        }
        if (qrStreamRef.current) {
            qrStreamRef.current.getTracks().forEach((t) => t.stop());
            qrStreamRef.current = null;
        }
    };

    const stopFaceCamera = () => {
        if (faceStreamRef.current) {
            faceStreamRef.current.getTracks().forEach((t) => t.stop());
            faceStreamRef.current = null;
        }
    };

    const handleDetectedQr = (rawText: string) => {
        const parsed = onParseQr(rawText);
        if (!parsed.valid) {
            setErrorMsg(parsed.error || 'QR Code tidak valid untuk presensi ini.');
            return;
        }
        stopQrCamera();
        setErrorMsg(null);
        setRawQr(rawText);
        setParsedQrInfo(parsed);
        setActiveStep(1);
    };

    const fetchGps = async () => {
        setGpsLoading(true);
        try {
            const pos = await getBrowserPosition();
            setCoords(pos);
        } catch (err: any) {
            setErrorMsg(err?.message || 'Gagal membaca lokasi GPS.');
        } finally {
            setGpsLoading(false);
        }
    };

    // Reset state on open/close
    useEffect(() => {
        if (!open) {
            stopQrCamera();
            stopFaceCamera();
            return;
        }
        setActiveStep(0);
        setErrorMsg(null);
        setRawQr('');
        setParsedQrInfo(null);
        setResult(null);
        setSubmitting(false);
    }, [open]);

    // Step 0: Start QR camera scanner
    useEffect(() => {
        if (!open || activeStep !== 0) {
            stopQrCamera();
            return;
        }

        let cancelled = false;
        const startQr = async () => {
            try {
                if (!navigator.mediaDevices?.getUserMedia) {
                    setErrorMsg('Kamera tidak tersedia di browser ini. Gunakan upload gambar QR.');
                    return;
                }
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'environment' },
                });
                if (cancelled) {
                    stream.getTracks().forEach((t) => t.stop());
                    return;
                }
                qrStreamRef.current = stream;
                if (qrVideoRef.current) {
                    qrVideoRef.current.srcObject = stream;
                    await qrVideoRef.current.play();
                }

                const jsQR = (await import('jsqr')).default;
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                qrTimerRef.current = window.setInterval(() => {
                    const video = qrVideoRef.current;
                    if (!video || video.readyState < 2 || !ctx) return;
                    canvas.width = video.videoWidth || 640;
                    canvas.height = video.videoHeight || 480;
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    const code = jsQR(imgData.data, imgData.width, imgData.height);
                    if (code?.data) {
                        handleDetectedQr(code.data);
                    }
                }, 300);
            } catch (err: any) {
                setErrorMsg(err?.message || 'Tidak dapat mengakses kamera untuk scan QR.');
            }
        };

        startQr();
        return () => {
            cancelled = true;
            stopQrCamera();
        };
    }, [open, activeStep]);

    // Step 1: Start front camera + GPS
    useEffect(() => {
        if (!open || activeStep !== 1) {
            stopFaceCamera();
            return;
        }

        if (requireGeo) {
            fetchGps();
        }

        if (!requireFace) return;
        let cancelled = false;
        const startFaceCam = async () => {
            try {
                if (!navigator.mediaDevices?.getUserMedia) return;
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
                });
                if (cancelled) {
                    stream.getTracks().forEach((t) => t.stop());
                    return;
                }
                faceStreamRef.current = stream;
                if (faceVideoRef.current) {
                    faceVideoRef.current.srcObject = stream;
                    await faceVideoRef.current.play();
                }
            } catch (err: any) {
                setErrorMsg(err?.message || 'Gagal membuka kamera depan untuk verifikasi wajah.');
            }
        };

        startFaceCam();
        return () => {
            cancelled = true;
            stopFaceCamera();
        };
    }, [open, activeStep, requireFace, requireGeo]);

    const handleUploadQrImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const jsQR = (await import('jsqr')).default;
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                ctx.drawImage(img, 0, 0);
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imgData.data, imgData.width, imgData.height);
                if (code?.data) {
                    handleDetectedQr(code.data);
                } else {
                    setErrorMsg('QR Code tidak ditemukan pada gambar yang diunggah.');
                }
            };
            img.src = URL.createObjectURL(file);
        } catch {
            setErrorMsg('Gagal membaca gambar QR.');
        } finally {
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleVerifyAndSubmit = async () => {
        setErrorMsg(null);
        let faceB64: string | null = null;
        if (requireFace) {
            faceB64 = captureVideoFrameBase64(faceVideoRef.current);
            if (!faceB64) {
                setErrorMsg('Kamera wajah belum siap. Tunggu sebentar hingga gambar muncul.');
                return;
            }
        }

        let currentCoords = coords;
        if (requireGeo && !currentCoords) {
            try {
                currentCoords = await getBrowserPosition();
                setCoords(currentCoords);
            } catch (err: any) {
                setErrorMsg(err?.message || 'Lokasi GPS wajib aktif untuk presensi.');
                return;
            }
        }

        setSubmitting(true);
        try {
            const res = await onSubmit({
                rawQr,
                parsedQr: parsedQrInfo?.data,
                face_image_base64: faceB64,
                latitude: currentCoords?.latitude ?? null,
                longitude: currentCoords?.longitude ?? null,
            });
            stopFaceCamera();
            setResult(res);
            setActiveStep(2);
        } catch (err: any) {
            setErrorMsg(err?.message || 'Gagal mencatat presensi.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
                <Box>
                    <Typography variant="h6" fontWeight={700}>
                        {title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {subtitle}
                    </Typography>
                </Box>
                <IconButton onClick={onClose} size="small">
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent dividers>
                <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 2.5 }}>
                    {STEPS.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                {errorMsg && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorMsg(null)}>
                        {errorMsg}
                    </Alert>
                )}

                {activeStep === 0 && (
                    <Stack spacing={2} alignItems="center">
                        <Box
                            sx={{
                                width: '100%',
                                maxWidth: 420,
                                aspectRatio: '4 / 3',
                                borderRadius: 2.5,
                                overflow: 'hidden',
                                bgcolor: '#0f172a',
                                position: 'relative',
                                border: '2px solid',
                                borderColor: 'primary.main',
                            }}
                        >
                            <video
                                ref={qrVideoRef}
                                playsInline
                                muted
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <Box
                                sx={{
                                    position: 'absolute',
                                    bottom: 8,
                                    left: 0,
                                    right: 0,
                                    display: 'flex',
                                    justifyContent: 'center',
                                }}
                            >
                                <Chip
                                    size="small"
                                    color="primary"
                                    icon={<QrCodeScannerIcon />}
                                    label="Arahkan kamera ke Barcode Guru/Pembina"
                                />
                            </Box>
                        </Box>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={handleUploadQrImage}
                        />
                        <Button
                            variant="outlined"
                            startIcon={<UploadFileIcon />}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            Upload Gambar QR Code
                        </Button>
                    </Stack>
                )}

                {activeStep === 1 && (
                    <Stack spacing={2}>
                        {parsedQrInfo && (
                            <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                                <Typography variant="subtitle2" fontWeight={700}>
                                    {parsedQrInfo.label || 'Barcode Terbaca'}
                                </Typography>
                                {parsedQrInfo.detail && (
                                    <Typography variant="body2" color="text.secondary">
                                        {parsedQrInfo.detail}
                                    </Typography>
                                )}
                            </Paper>
                        )}

                        {requireGeo && (
                            <Alert
                                severity={coords ? 'info' : 'warning'}
                                icon={<LocationOnIcon />}
                                action={
                                    <Button
                                        size="small"
                                        startIcon={gpsLoading ? <CircularProgress size={14} /> : <MyLocationIcon />}
                                        onClick={fetchGps}
                                        disabled={gpsLoading}
                                    >
                                        Perbarui GPS
                                    </Button>
                                }
                            >
                                {coords
                                    ? `Lokasi GPS: ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)} (±${Math.round(coords.accuracy)}m)`
                                    : 'Sedang mendeteksi lokasi GPS...'}
                            </Alert>
                        )}

                        {requireFace && (
                            <Box sx={{ textAlign: 'center' }}>
                                <Box
                                    sx={{
                                        width: '100%',
                                        maxWidth: 420,
                                        mx: 'auto',
                                        aspectRatio: '4 / 3',
                                        borderRadius: 2.5,
                                        overflow: 'hidden',
                                        bgcolor: '#0f172a',
                                        border: '2px solid',
                                        borderColor: 'success.main',
                                        position: 'relative',
                                    }}
                                >
                                    <video
                                        ref={faceVideoRef}
                                        playsInline
                                        muted
                                        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                                    />
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            bottom: 8,
                                            left: 0,
                                            right: 0,
                                            display: 'flex',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <Chip
                                            size="small"
                                            color="success"
                                            icon={<FaceRetouchingNaturalIcon />}
                                            label="Posisikan wajah asli di depan kamera"
                                        />
                                    </Box>
                                </Box>
                            </Box>
                        )}
                    </Stack>
                )}

                {activeStep === 2 && result && (
                    <Stack spacing={1.5} alignItems="center" sx={{ py: 3, textAlign: 'center' }}>
                        <CheckCircleIcon color="success" sx={{ fontSize: 64 }} />
                        <Typography variant="h6" fontWeight={700}>
                            Presensi Berhasil Dicatat!
                        </Typography>
                        <Typography variant="body1">{result.message}</Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="center">
                            {result.status && <Chip label={`Status: ${result.status}`} color="success" />}
                            {result.verification_method && (
                                <Chip label={`Metode: ${result.verification_method}`} variant="outlined" />
                            )}
                        </Stack>
                    </Stack>
                )}
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
                {activeStep === 1 && (
                    <>
                        <Button
                            onClick={() => {
                                setErrorMsg(null);
                                setActiveStep(0);
                            }}
                            disabled={submitting}
                        >
                            Kembali Scan QR
                        </Button>
                        <Button
                            variant="contained"
                            color="success"
                            onClick={handleVerifyAndSubmit}
                            disabled={submitting}
                            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <CheckCircleIcon />}
                        >
                            {submitting ? 'Memverifikasi...' : 'Verifikasi & Catat Hadir'}
                        </Button>
                    </>
                )}
                {activeStep !== 1 && (
                    <Button variant={activeStep === 2 ? 'contained' : 'outlined'} onClick={onClose}>
                        Tutup
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};
