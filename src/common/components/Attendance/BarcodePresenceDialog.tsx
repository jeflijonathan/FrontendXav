import React from 'react';
import {
    Box,
    Stack,
    Typography,
    Button,
    Chip,
    Dialog,
    IconButton,
    Tooltip,
} from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import FaceRetouchingNaturalIcon from '@mui/icons-material/FaceRetouchingNatural';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import LockIcon from '@mui/icons-material/Lock';
import { useTheme } from '@mui/material/styles';

interface BarcodePresenceDialogProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
    chips?: Array<{ label: string; color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'default' }>;
    qrPayload: string;
    footerCaption: string;
    hadirCount: number;
    totalCount: number;
    onRefresh?: () => void;
    useFaceVerification?: boolean;
    useGeolocation?: boolean;
}

export const BarcodePresenceDialog: React.FC<BarcodePresenceDialogProps> = ({
    isOpen,
    onClose,
    title = 'Barcode / QR Presensi',
    description = 'Tampilkan barcode ini di layar atau proyektor agar siswa dapat memindai presensi.',
    chips = [],
    qrPayload,
    footerCaption,
    hadirCount,
    totalCount,
    onRefresh,
    useFaceVerification = true,
    useGeolocation = false,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    return (
        <Dialog
            fullScreen
            open={isOpen}
            onClose={onClose}
            PaperProps={{
                sx: {
                    bgcolor: isDark ? '#0b1120' : '#f8fafc',
                    backgroundImage: 'none',
                },
            }}
        >
            {/* Top Bar */}
            <Box
                sx={{
                    px: { xs: 2, sm: 4 },
                    py: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    bgcolor: isDark ? '#111827' : '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1.5,
                }}
            >
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        {title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {description}
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    {chips.map((c, idx) => (
                        <Chip
                            key={idx}
                            label={c.label}
                            color={c.color || 'primary'}
                            size="small"
                            sx={{ fontWeight: 800 }}
                        />
                    ))}
                    {onRefresh && (
                        <Tooltip title="Muat ulang data presensi terkini">
                            <IconButton size="small" onClick={onRefresh}>
                                <RefreshIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                    <Button
                        variant="contained"
                        color="error"
                        size="small"
                        startIcon={<CloseIcon />}
                        onClick={onClose}
                        sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
                    >
                        Tutup
                    </Button>
                </Stack>
            </Box>

            {/* Full Screen Centered QR Content */}
            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: { xs: 3, md: 6 },
                    p: { xs: 2.5, sm: 5 },
                }}
            >
                <Box
                    sx={{
                        p: { xs: 3, sm: 4 },
                        bgcolor: '#ffffff',
                        borderRadius: 4,
                        boxShadow: '0 20px 50px rgba(0,0,0,0.18)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: qrPayload ? '4px solid #2563eb' : '4px solid #ef4444',
                        minWidth: { xs: 300, sm: 380 },
                        minHeight: { xs: 300, sm: 380 },
                    }}
                >
                    {qrPayload ? (
                        <QRCodeSVG
                            value={qrPayload}
                            size={340}
                            level="L"
                            includeMargin
                        />
                    ) : (
                        <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center', px: 2, py: 4 }}>
                            <LockIcon sx={{ fontSize: 64, color: '#ef4444' }} />
                            <Typography variant="h6" sx={{ fontWeight: 900, color: '#0f172a' }}>
                                Barcode Belum Tersedia
                            </Typography>
                        </Stack>
                    )}
                    <Typography
                        variant="subtitle2"
                        sx={{
                            mt: 2,
                            fontWeight: 900,
                            color: '#1e293b',
                            letterSpacing: 1.5,
                            textTransform: 'uppercase',
                            textAlign: 'center',
                        }}
                    >
                        {footerCaption}
                    </Typography>
                </Box>

                <Stack spacing={2.5} sx={{ maxWidth: 340, width: '100%' }}>
                    <Box
                        sx={{
                            p: 3,
                            borderRadius: 3,
                            bgcolor: isDark ? 'rgba(22, 163, 74, 0.14)' : '#f0fdf4',
                            border: isDark ? '1px solid #166534' : '1px solid #bbf7d0',
                        }}
                    >
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
                            <CheckCircleIcon sx={{ color: '#16a34a', fontSize: 22 }} />
                            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: isDark ? '#4ade80' : '#166534' }}>
                                Rekap Kehadiran Langsung
                            </Typography>
                        </Stack>
                        <Typography variant="h3" sx={{ fontWeight: 900, color: isDark ? '#86efac' : '#15803d' }}>
                            {hadirCount} / {totalCount}
                        </Typography>
                        <Typography variant="body2" sx={{ color: isDark ? '#86efac' : '#166534', mt: 0.5 }}>
                            Peserta sudah tercatat Hadir
                        </Typography>
                    </Box>

                    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                        <Chip
                            icon={<FaceRetouchingNaturalIcon sx={{ fontSize: '15px !important' }} />}
                            label={useFaceVerification ? 'Anti-Fake Face: Aktif' : 'Deteksi Wajah: Off'}
                            size="small"
                            color={useFaceVerification ? 'success' : 'default'}
                            variant="outlined"
                            sx={{ fontWeight: 700 }}
                        />
                        <Chip
                            icon={<LocationOnIcon sx={{ fontSize: '15px !important' }} />}
                            label={useGeolocation ? 'Validasi GPS: Aktif' : 'Validasi GPS: Off'}
                            size="small"
                            color={useGeolocation ? 'info' : 'default'}
                            variant="outlined"
                            sx={{ fontWeight: 700 }}
                        />
                    </Stack>
                </Stack>
            </Box>
        </Dialog>
    );
};

export default BarcodePresenceDialog;
