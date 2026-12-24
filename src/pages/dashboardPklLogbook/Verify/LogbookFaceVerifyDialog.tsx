import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Stack,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ReplayIcon from "@mui/icons-material/Replay";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import { haversineMeters } from "../utils/logbookHelpers";

interface LogbookFaceVerifyDialogProps {
    open: boolean;
    action: "checkin" | "checkout";
    entryDate: string;
    workplaceName: string;
    workplaceLat?: number | null;
    workplaceLng?: number | null;
    radiusMeters: number;
    onClose: () => void;
    onSubmit: (payload: {
        latitude: number;
        longitude: number;
        face_image_base64: string;
        liveness_image_base64: string;
        liveness_challenge: string;
    }) => Promise<void>;
}

export const LogbookFaceVerifyDialog: React.FC<LogbookFaceVerifyDialogProps> = ({
    open,
    action,
    entryDate,
    workplaceName,
    workplaceLat,
    workplaceLng,
    radiusMeters,
    onClose,
    onSubmit,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const [geoStatus, setGeoStatus] = useState<"checking" | "ok" | "error">("checking");
    const [geoError, setGeoError] = useState<string>("");
    const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
    const [distanceMeters, setDistanceMeters] = useState<number | null>(null);

    const [cameraError, setCameraError] = useState<string>("");
    const [frame1, setFrame1] = useState<string>("");

    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string>("");

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
    }, []);

    const startCamera = useCallback(async () => {
        setCameraError("");
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
                audio: false,
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
        } catch (err: any) {
            setCameraError(
                err?.name === "NotAllowedError"
                    ? "Izin kamera ditolak. Aktifkan izin kamera pada browser untuk verifikasi wajah."
                    : "Kamera tidak tersedia atau sedang digunakan aplikasi lain."
            );
        }
    }, []);

    const checkGeolocation = useCallback(() => {
        setGeoStatus("checking");
        setGeoError("");
        setCoords(null);
        setDistanceMeters(null);

        if (workplaceLat == null || workplaceLng == null) {
            setGeoStatus("error");
            setGeoError(
                `Koordinat lokasi kerja (${workplaceName}) belum diatur oleh Pembimbing IDUKA / Admin.`
            );
            return;
        }

        if (!navigator.geolocation) {
            setGeoStatus("error");
            setGeoError("Browser Anda tidak mendukung Geolocation API.");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                const dist = haversineMeters(lat, lng, workplaceLat, workplaceLng);
                setCoords({ lat, lng });
                setDistanceMeters(dist);

                if (dist > radiusMeters) {
                    setGeoStatus("error");
                    setGeoError(
                        `Anda berada di luar radius lokasi kerja! Jarak Anda ${Math.round(
                            dist
                        )} meter dari ${workplaceName} (batas maksimal ${radiusMeters} meter).`
                    );
                } else {
                    setGeoStatus("ok");
                }
            },
            (err) => {
                setGeoStatus("error");
                if (err.code === err.PERMISSION_DENIED) {
                    setGeoError(
                        "Izin lokasi ditolak oleh pengguna. Mohon aktifkan izin lokasi/GPS browser agar dapat melakukan absen."
                    );
                } else if (err.code === err.POSITION_UNAVAILABLE) {
                    setGeoError("Informasi lokasi GPS tidak tersedia. Pastikan GPS perangkat Anda menyala.");
                } else {
                    setGeoError("Waktu permintaan lokasi habis (timeout). Pastikan sinyal GPS stabil dan coba lagi.");
                }
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    }, [workplaceLat, workplaceLng, workplaceName, radiusMeters]);

    useEffect(() => {
        if (!open) {
            stopCamera();
            return;
        }
        setFrame1("");
        setSubmitError("");
        checkGeolocation();
        startCamera();
        return () => stopCamera();
    }, [open, checkGeolocation, startCamera, stopCamera]);

    const captureFrame = (): string | null => {
        const video = videoRef.current;
        if (!video || video.readyState < 2) return null;
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/jpeg", 0.85);
    };

    const handleCaptureStep = () => {
        setSubmitError("");
        const img = captureFrame();
        if (!img) return;
        setFrame1(img);
    };

    const handleResetPhotos = () => {
        setFrame1("");
        setSubmitError("");
    };

    const handleConfirmSubmit = async () => {
        if (!coords || geoStatus !== "ok" || !frame1) return;
        setSubmitting(true);
        setSubmitError("");
        try {
            await onSubmit({
                latitude: coords.lat,
                longitude: coords.lng,
                face_image_base64: frame1,
                liveness_image_base64: "",
                liveness_challenge: "NONE",
            });
            onClose();
        } catch (err: any) {
            setSubmitError(
                err?.response?.data?.detail ||
                    err?.message ||
                    "Verifikasi gagal. Silakan ulangi foto wajah."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const actionLabel = action === "checkin" ? "Absen Masuk" : "Absen Pulang";

    return (
        <BaseDialog isOpen={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogHeader
                title={`Verifikasi ${actionLabel} PKL`}
                description={`Tanggal: ${entryDate} • ${workplaceName}`}
                onClose={onClose}
            />

            <DialogBody>
                <Stack spacing={2}>
                    <Box
                        sx={{
                            p: 1.5,
                            borderRadius: 2,
                            border: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                            bgcolor: isDark ? "#18181b" : "#f8fafc",
                        }}
                    >
                        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                            <Stack direction="row" spacing={1} alignItems="center">
                                <LocationOnIcon
                                    color={geoStatus === "ok" ? "success" : geoStatus === "error" ? "error" : "primary"}
                                    fontSize="small"
                                />
                                <Typography variant="subtitle2" fontWeight={800}>
                                    1. Pemeriksaan Geolokasi
                                </Typography>
                            </Stack>
                            {geoStatus === "checking" && <CircularProgress size={16} />}
                            {geoStatus === "ok" && distanceMeters !== null && (
                                <Chip
                                    size="small"
                                    color="success"
                                    icon={<CheckCircleIcon />}
                                    label={`Dalam Radius (${Math.round(distanceMeters)}m / ${radiusMeters}m)`}
                                    sx={{ fontWeight: 700 }}
                                />
                            )}
                            {geoStatus === "error" && (
                                <Button size="small" variant="outlined" onClick={checkGeolocation}>
                                    Cek Ulang GPS
                                </Button>
                            )}
                        </Stack>
                        {geoError && (
                            <Alert severity="error" sx={{ mt: 1 }}>
                                {geoError}
                            </Alert>
                        )}
                    </Box>

                    <Box
                        sx={{
                            p: 1.5,
                            borderRadius: 2,
                            border: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                            bgcolor: isDark ? "#18181b" : "#f8fafc",
                        }}
                    >
                        <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>
                            2. Verifikasi Wajah (Kamera Langsung)
                        </Typography>

                        {cameraError ? (
                            <Alert severity="error">{cameraError}</Alert>
                        ) : (
                            <Stack spacing={1.5} alignItems="center">
                                <Alert severity={!frame1 ? "info" : "success"} sx={{ width: "100%" }}>
                                    {!frame1
                                        ? "Posisikan wajah lurus di dalam lingkaran lalu klik 'Ambil Foto Wajah'."
                                        : "Foto wajah siap diverifikasi!"}
                                </Alert>

                                <Box
                                    sx={{
                                        position: "relative",
                                        width: "100%",
                                        maxWidth: 520,
                                        aspectRatio: "4 / 3",
                                        borderRadius: 2,
                                        overflow: "hidden",
                                        bgcolor: "#000",
                                    }}
                                >
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                            transform: "scaleX(-1)",
                                        }}
                                    />
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            top: "50%",
                                            left: "50%",
                                            transform: "translate(-50%, -50%)",
                                            width: 210,
                                            height: 260,
                                            borderRadius: "50%",
                                            border: "3px dashed rgba(59, 130, 246, 0.9)",
                                            pointerEvents: "none",
                                        }}
                                    />
                                </Box>

                                {frame1 && (
                                    <Box sx={{ textAlign: "center" }}>
                                        <Box
                                            component="img"
                                            src={frame1}
                                            alt="Foto Wajah"
                                            sx={{
                                                width: 112,
                                                height: 84,
                                                objectFit: "cover",
                                                borderRadius: 1.5,
                                                border: "2px solid #22c55e",
                                            }}
                                        />
                                        <Typography variant="caption" display="block">
                                            Foto Wajah
                                        </Typography>
                                    </Box>
                                )}

                                <Stack direction="row" spacing={1}>
                                    {!frame1 ? (
                                        <Button
                                            variant="contained"
                                            startIcon={<CameraAltIcon />}
                                            onClick={handleCaptureStep}
                                        >
                                            Ambil Foto Wajah
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="outlined"
                                            startIcon={<ReplayIcon />}
                                            onClick={handleResetPhotos}
                                            disabled={submitting}
                                        >
                                            Foto Ulang
                                        </Button>
                                    )}
                                </Stack>
                            </Stack>
                        )}
                    </Box>

                    {submitError && <Alert severity="error">{submitError}</Alert>}
                </Stack>
            </DialogBody>

            <DialogFooter>
                <Button variant="outlined" onClick={onClose} disabled={submitting}>
                    Batal
                </Button>
                <Button
                    variant="contained"
                    color="success"
                    disabled={geoStatus !== "ok" || !frame1 || submitting}
                    onClick={handleConfirmSubmit}
                    startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <CheckCircleIcon />}
                    sx={{ fontWeight: 800 }}
                >
                    {submitting ? "Memverifikasi..." : `Kirim ${actionLabel}`}
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default LogbookFaceVerifyDialog;
