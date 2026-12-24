import React, { useEffect, useState } from "react";
import {
    Alert,
    Button,
    Chip,
    CircularProgress,
    Stack,
    TextField,
} from "@mui/material";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import SaveIcon from "@mui/icons-material/Save";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import { snackbar } from "@utils/snackbar";
import { validateLocationInput } from "../../dashboardPklLogbook/utils/logbookHelpers";

interface AttendanceLocationSettingDialogProps {
    isOpen: boolean;
    supervisorId?: string;
    workplaceName?: string;
    latitude?: number | null;
    longitude?: number | null;
    radiusMeters?: number;
    saving: boolean;
    onClose: () => void;
    onSave: (payload: {
        id_internship_supervisor: string;
        latitude: number;
        longitude: number;
        radius_meters: number;
    }) => Promise<boolean>;
}

export const AttendanceLocationSettingDialog: React.FC<AttendanceLocationSettingDialogProps> = ({
    isOpen,
    supervisorId,
    workplaceName,
    latitude,
    longitude,
    radiusMeters = 100,
    saving,
    onClose,
    onSave,
}) => {
    const [latInput, setLatInput] = useState<string>("");
    const [lngInput, setLngInput] = useState<string>("");
    const [radiusInput, setRadiusInput] = useState<string>("100");
    const [gettingGps, setGettingGps] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setLatInput(latitude != null ? String(latitude) : "");
        setLngInput(longitude != null ? String(longitude) : "");
        setRadiusInput(String(radiusMeters || 100));
    }, [isOpen, latitude, longitude, radiusMeters]);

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

    const handleSaveClick = async () => {
        if (!supervisorId) {
            snackbar.error("Data tempat PKL (IDUKA) tidak ditemukan.");
            return;
        }
        const validated = validateLocationInput(latInput, lngInput, radiusInput);
        if (
            validated.error ||
            validated.lat === undefined ||
            validated.lng === undefined ||
            validated.radius === undefined
        ) {
            snackbar.error(validated.error || "Data lokasi tidak valid.");
            return;
        }
        const ok = await onSave({
            id_internship_supervisor: supervisorId,
            latitude: validated.lat,
            longitude: validated.lng,
            radius_meters: validated.radius,
        });
        if (ok) {
            onClose();
        }
    };

    return (
        <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogHeader
                title="Setting Lokasi Kehadiran PKL"
                description={`Atur titik koordinat GPS perusahaan/IDUKA: ${workplaceName || "-"}`}
                onClose={onClose}
            />
            <DialogBody sx={{ pt: 2.5 }}>
                <Stack spacing={2}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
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
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={gettingGps ? <CircularProgress size={14} /> : <MyLocationIcon />}
                            disabled={gettingGps || saving}
                            onClick={handleCaptureCurrentGps}
                            sx={{ fontWeight: 700 }}
                        >
                            {gettingGps ? "Mengambil GPS..." : "Ambil GPS Saat Ini"}
                        </Button>
                    </Stack>

                    <Alert severity="info">
                        Siswa hanya dapat mencatat kehadiran PKL apabila berada di dalam radius lokasi perusahaan/IDUKA yang diatur di sini.
                    </Alert>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                        <TextField
                            size="small"
                            label="Latitude *"
                            value={latInput}
                            onChange={(e) => setLatInput(e.target.value)}
                            placeholder="-2.976074"
                            fullWidth
                        />
                        <TextField
                            size="small"
                            label="Longitude *"
                            value={lngInput}
                            onChange={(e) => setLngInput(e.target.value)}
                            placeholder="104.775431"
                            fullWidth
                        />
                    </Stack>

                    <TextField
                        size="small"
                        type="number"
                        label="Radius Toleransi (meter) *"
                        value={radiusInput}
                        onChange={(e) => setRadiusInput(e.target.value)}
                        slotProps={{ htmlInput: { min: 10, max: 5000 } }}
                        fullWidth
                    />
                </Stack>
            </DialogBody>
            <DialogFooter>
                <Button variant="outlined" onClick={onClose} disabled={saving}>
                    Batal
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                    disabled={saving || !supervisorId}
                    onClick={handleSaveClick}
                    sx={{ fontWeight: 800 }}
                >
                    {saving ? "Menyimpan..." : "Simpan Lokasi"}
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default AttendanceLocationSettingDialog;
