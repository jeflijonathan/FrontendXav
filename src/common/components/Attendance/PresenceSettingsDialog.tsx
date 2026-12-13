import React from 'react';
import {
    Box,
    Stack,
    Typography,
    Switch,
    FormControlLabel,
    TextField,
    Button,
    CircularProgress,
    Grid,
    Divider,
} from '@mui/material';
import { BaseDialog, DialogHeader, DialogBody, DialogFooter } from '@components/Dialog';
import FaceRetouchingNaturalIcon from '@mui/icons-material/FaceRetouchingNatural';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import { useTheme } from '@mui/material/styles';

export interface PresenceSettingsValue {
    use_barcode?: boolean;
    use_face_verification: boolean;
    use_geolocation: boolean;
    school_latitude: number | null;
    school_longitude: number | null;
    max_radius_meters: number;
}

interface PresenceSettingsDialogProps {
    isOpen: boolean;
    onClose: () => void;
    draft: PresenceSettingsValue;
    onChangeDraft: React.Dispatch<React.SetStateAction<PresenceSettingsValue>>;
    onSave: () => void;
    isSaving?: boolean;
    onUseCurrentLocation: () => void;
    isGettingLocation?: boolean;
    showBarcodeToggle?: boolean;
    title?: string;
    description?: string;
}

export const PresenceSettingsDialog: React.FC<PresenceSettingsDialogProps> = ({
    isOpen,
    onClose,
    draft,
    onChangeDraft,
    onSave,
    isSaving = false,
    onUseCurrentLocation,
    isGettingLocation = false,
    showBarcodeToggle = false,
    title = 'Pengaturan Verifikasi Presensi',
    description = 'Atur metode verifikasi Barcode, Deteksi Wajah (Anti-Spoofing), dan Lokasi GPS.',
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    return (
        <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="sm">
            <DialogHeader title={title} description={description} onClose={onClose} />

            <DialogBody>
                <Stack spacing={2}>
                    {showBarcodeToggle && (
                        <Box
                            sx={{
                                p: 2,
                                borderRadius: 2.5,
                                border: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                bgcolor: isDark ? '#27272a' : '#f8fafc',
                            }}
                        >
                            <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                                    <QrCodeScannerIcon color={draft.use_barcode !== false ? 'primary' : 'disabled'} />
                                    <Box>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                                            Scan Barcode / QR Siswa
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: isDark ? '#a1a1aa' : '#64748b', display: 'block' }}>
                                            Aktifkan pemindaian QR/Barcode untuk mencatat kehadiran siswa secara otomatis.
                                        </Typography>
                                    </Box>
                                </Stack>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={draft.use_barcode !== false}
                                            onChange={(e) =>
                                                onChangeDraft((prev) => ({ ...prev, use_barcode: e.target.checked }))
                                            }
                                            color="primary"
                                        />
                                    }
                                    label=""
                                    sx={{ m: 0 }}
                                />
                            </Stack>
                        </Box>
                    )}

                    {/* Toggle Face Verification (DeepFace) */}
                    <Box
                        sx={{
                            p: 2,
                            borderRadius: 2.5,
                            border: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                            bgcolor: isDark ? '#27272a' : '#f8fafc',
                        }}
                    >
                        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                                <FaceRetouchingNaturalIcon color={draft.use_face_verification ? 'success' : 'disabled'} />
                                <Box>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                                        Deteksi Wajah &amp; Muka Palsu (Anti-Spoofing)
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: isDark ? '#a1a1aa' : '#64748b', display: 'block' }}>
                                        Cocokkan wajah asli siswa dengan foto profil dan tolak foto/layar palsu saat scan.
                                    </Typography>
                                </Box>
                            </Stack>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={draft.use_face_verification}
                                        onChange={(e) =>
                                            onChangeDraft((prev) => ({ ...prev, use_face_verification: e.target.checked }))
                                        }
                                        color="success"
                                    />
                                }
                                label=""
                                sx={{ m: 0 }}
                            />
                        </Stack>
                    </Box>

                    {/* Toggle Geolocation */}
                    <Box
                        sx={{
                            p: 2,
                            borderRadius: 2.5,
                            border: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                            bgcolor: isDark ? '#27272a' : '#f8fafc',
                        }}
                    >
                        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                                <LocationOnIcon color={draft.use_geolocation ? 'info' : 'disabled'} />
                                <Box>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                                        Validasi Lokasi (Geolocation GPS)
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: isDark ? '#a1a1aa' : '#64748b', display: 'block' }}>
                                        Wajibkan lokasi GPS berada dalam radius sekolah/lokasi kegiatan saat scan presensi.
                                    </Typography>
                                </Box>
                            </Stack>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={draft.use_geolocation}
                                        onChange={(e) =>
                                            onChangeDraft((prev) => ({ ...prev, use_geolocation: e.target.checked }))
                                        }
                                        color="info"
                                    />
                                }
                                label=""
                                sx={{ m: 0 }}
                            />
                        </Stack>

                        {draft.use_geolocation && (
                            <>
                                <Divider sx={{ my: 2 }} />
                                <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: isDark ? '#d4d4d8' : '#334155' }}>
                                        Titik Koordinat Lokasi (Opsional)
                                    </Typography>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={isGettingLocation ? <CircularProgress size={14} /> : <MyLocationIcon />}
                                        onClick={onUseCurrentLocation}
                                        disabled={isGettingLocation}
                                        sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2, fontSize: '11.5px' }}
                                    >
                                        Gunakan Lokasi Saat Ini
                                    </Button>
                                </Stack>

                                <Grid container spacing={1.5}>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <TextField
                                            label="Latitude"
                                            type="number"
                                            size="small"
                                            fullWidth
                                            value={draft.school_latitude ?? ''}
                                            onChange={(e) =>
                                                onChangeDraft((prev) => ({
                                                    ...prev,
                                                    school_latitude: e.target.value === '' ? null : Number(e.target.value),
                                                }))
                                            }
                                            sx={{ '& .MuiInputBase-root': { bgcolor: isDark ? '#18181b' : '#ffffff', borderRadius: 2 } }}
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <TextField
                                            label="Longitude"
                                            type="number"
                                            size="small"
                                            fullWidth
                                            value={draft.school_longitude ?? ''}
                                            onChange={(e) =>
                                                onChangeDraft((prev) => ({
                                                    ...prev,
                                                    school_longitude: e.target.value === '' ? null : Number(e.target.value),
                                                }))
                                            }
                                            sx={{ '& .MuiInputBase-root': { bgcolor: isDark ? '#18181b' : '#ffffff', borderRadius: 2 } }}
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <TextField
                                            label="Radius Maks (meter)"
                                            type="number"
                                            size="small"
                                            fullWidth
                                            value={draft.max_radius_meters}
                                            onChange={(e) =>
                                                onChangeDraft((prev) => ({
                                                    ...prev,
                                                    max_radius_meters: Number(e.target.value) || 200,
                                                }))
                                            }
                                            sx={{ '& .MuiInputBase-root': { bgcolor: isDark ? '#18181b' : '#ffffff', borderRadius: 2 } }}
                                        />
                                    </Grid>
                                </Grid>
                            </>
                        )}
                    </Box>
                </Stack>
            </DialogBody>

            <DialogFooter
                onCancel={onClose}
                cancelText="Batal"
                onSubmit={onSave}
                submitText="Simpan Pengaturan"
                isLoading={isSaving}
            />
        </BaseDialog>
    );
};

export default PresenceSettingsDialog;
