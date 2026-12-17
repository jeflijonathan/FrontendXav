import React, { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import SaveIcon from "@mui/icons-material/Save";
import { snackbar } from "@utils/snackbar";
import { validateLocationInput } from "../utils/logbookHelpers";

interface LogbookLocationCardProps {
    supervisorId: string;
    workplaceName: string;
    latitude?: number | null;
    longitude?: number | null;
    radiusMeters: number;
    canEditLocation: boolean;
    onSaveLocation: (payload: {
        id_internship_supervisor: string;
        latitude: number;
        longitude: number;
        radius_meters: number;
    }) => Promise<void>;
}

export const LogbookLocationCard: React.FC<LogbookLocationCardProps> = ({
    supervisorId,
    workplaceName,
    latitude,
    longitude,
    radiusMeters,
    canEditLocation,
    onSaveLocation,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const [latInput, setLatInput] = useState<string>(latitude != null ? String(latitude) : "");
    const [lngInput, setLngInput] = useState<string>(longitude != null ? String(longitude) : "");
    const [radiusInput, setRadiusInput] = useState<string>(String(radiusMeters || 100));
    const [gettingGps, setGettingGps] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setLatInput(latitude != null ? String(latitude) : "");
        setLngInput(longitude != null ? String(longitude) : "");
        setRadiusInput(String(radiusMeters || 100));
    }, [latitude, longitude, radiusMeters]);

    const hasCoordinates = latitude != null && longitude != null;

    const handleCaptureCurrentGps = () => {
        if (!navigator.geolocation) {
            snackbar.error("Browser Anda tidak mendukung Geolocation API.");
            return;
        }
        setGettingGps(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLatInput(pos.coords.latitude.toFixed(6));
                setLngInput(pos.coords.longitude.toFixed(6));
                setGettingGps(false);
                snackbar.info("Koordinat GPS saat ini berhasil diambil.");
            },
            (err) => {
                setGettingGps(false);
                if (err.code === err.PERMISSION_DENIED) {
                    snackbar.error("Izin lokasi ditolak. Aktifkan izin lokasi di browser Anda.");
                } else {
                    snackbar.error("Gagal mengambil lokasi GPS. Pastikan GPS perangkat aktif.");
                }
            },
            { enableHighAccuracy: true, timeout: 12000 }
        );
    };

    const handleSave = async () => {
        const validated = validateLocationInput(latInput, lngInput, radiusInput);
        if (validated.error || validated.lat === undefined || validated.lng === undefined || validated.radius === undefined) {
            snackbar.error(validated.error || "Data lokasi tidak valid.");
            return;
        }
        setSaving(true);
        try {
            await onSaveLocation({
                id_internship_supervisor: supervisorId,
                latitude: validated.lat,
                longitude: validated.lng,
                radius_meters: validated.radius,
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Card
            variant="outlined"
            sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: isDark ? "#18181b" : "#ffffff",
                borderColor: isDark ? "#27272a" : "#e2e8f0",
            }}
        >
            <Stack spacing={1.5}>
                <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" flexWrap="wrap">
                    <Stack direction="row" spacing={1} alignItems="center">
                        <LocationOnIcon color="primary" fontSize="small" />
                        <Typography variant="subtitle2" fontWeight={800}>
                            Lokasi Kerja PKL ({workplaceName})
                        </Typography>
                    </Stack>
                    <Chip
                        size="small"
                        color={hasCoordinates ? "success" : "warning"}
                        label={
                            hasCoordinates
                                ? `GPS Aktif • Radius ${radiusMeters}m`
                                : "Koordinat GPS Belum Diatur"
                        }
                        sx={{ fontWeight: 700 }}
                    />
                </Stack>

                {!hasCoordinates && !canEditLocation && (
                    <Alert severity="warning">
                        Koordinat GPS lokasi kerja ({workplaceName}) belum diatur oleh Pembimbing IDUKA / Admin. Hubungi Pembimbing IDUKA agar Absen Masuk &amp; Pulang dapat divalidasi.
                    </Alert>
                )}

                {canEditLocation ? (
                    <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ xs: "stretch", md: "center" }}>
                        <TextField
                            size="small"
                            label="Latitude"
                            value={latInput}
                            onChange={(e) => setLatInput(e.target.value)}
                            placeholder="-2.976074"
                            sx={{ minWidth: 145 }}
                        />
                        <TextField
                            size="small"
                            label="Longitude"
                            value={lngInput}
                            onChange={(e) => setLngInput(e.target.value)}
                            placeholder="104.775431"
                            sx={{ minWidth: 145 }}
                        />
                        <TextField
                            size="small"
                            type="number"
                            label="Radius (meter)"
                            value={radiusInput}
                            onChange={(e) => setRadiusInput(e.target.value)}
                            sx={{ width: { xs: "100%", md: 130 } }}
                        />
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={gettingGps ? <CircularProgress size={14} /> : <MyLocationIcon />}
                            disabled={gettingGps}
                            onClick={handleCaptureCurrentGps}
                        >
                            Ambil GPS Ini
                        </Button>
                        <Button
                            size="small"
                            variant="contained"
                            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
                            disabled={saving}
                            onClick={handleSave}
                            sx={{ fontWeight: 800 }}
                        >
                            Simpan Lokasi
                        </Button>
                    </Stack>
                ) : hasCoordinates ? (
                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Titik Referensi: <strong>{latitude?.toFixed(6)}, {longitude?.toFixed(6)}</strong> • Toleransi jarak maksimal: <strong>{radiusMeters} meter</strong>
                        </Typography>
                    </Box>
                ) : null}
            </Stack>
        </Card>
    );
};

export default LogbookLocationCard;
