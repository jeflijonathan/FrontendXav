import React, { useState } from 'react';
import {
    Box,
    Stack,
    Typography,
    Button,
    Chip,
    IconButton,
    Tooltip,
} from '@mui/material';
import { BaseDialog, DialogHeader, DialogBody, DialogFooter } from '@components/Dialog';
import { QRCodeSVG } from 'qrcode.react';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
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
    const [isFullscreen, setIsFullscreen] = useState(false);

    const handleClose = () => {
        setIsFullscreen(false);
        onClose();
    };

    return (
        <BaseDialog
            isOpen={isOpen}
            onClose={handleClose}
            maxWidth={isFullscreen ? 'xl' : 'md'}
        >
            <DialogHeader title={title} description={description} onClose={handleClose} />

            <DialogBody>
                <Box sx={{ p: { xs: 1, sm: 2 } }}>
                    <Stack
                        direction="row"
                        sx={{
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 1.5,
                            mb: 2.5,
                        }}
                    >
                        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                            {chips.map((c, idx) => (
                                <Chip
                                    key={idx}
                                    label={c.label}
                                    color={c.color || 'primary'}
                                    size="small"
                                    sx={{ fontWeight: 800 }}
                                />
                            ))}
                        </Stack>

                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                            {onRefresh && (
                                <Tooltip title="Muat ulang data presensi terkini">
                                    <IconButton size="small" onClick={onRefresh}>
                                        <RefreshIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            )}
                            <Button
                                size="small"
                                variant={isFullscreen ? 'contained' : 'outlined'}
                                color="inherit"
                                startIcon={isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
                                onClick={() => setIsFullscreen(!isFullscreen)}
                                sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
                            >
                                {isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
                            </Button>
                        </Stack>
                    </Stack>

                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', md: 'row' },
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 4,
                            p: { xs: 2.5, sm: 4 },
                            borderRadius: 3,
                            bgcolor: isDark ? '#1e293b' : '#f8fafc',
                            border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
                        }}
                    >
                        <Box
                            sx={{
                                p: { xs: 2.5, sm: 3 },
                                bgcolor: '#ffffff',
                                borderRadius: 3,
                                boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: qrPayload ? '3px solid #2563eb' : '3px solid #ef4444',
                                minWidth: isFullscreen ? 360 : 300,
                                minHeight: isFullscreen ? 360 : 300,
                            }}
                        >
                            {qrPayload ? (
                                <QRCodeSVG
                                    value={qrPayload}
                                    size={isFullscreen ? 320 : 260}
                                    level="L"
                                    includeMargin
                                />
                            ) : (
                                <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center', px: 2, py: 4 }}>
                                    <LockIcon sx={{ fontSize: 52, color: '#ef4444' }} />
                                    <Typography variant="subtitle1" sx={{ fontWeight: 900, color: '#0f172a' }}>
                                        Barcode Belum Tersedia
                                    </Typography>
                                </Stack>
                            )}
                            <Typography
                                variant="caption"
                                sx={{
                                    mt: 1.5,
                                    fontWeight: 900,
                                    color: '#1e293b',
                                    letterSpacing: 1.2,
                                    textTransform: 'uppercase',
                                    fontSize: '11px',
                                    textAlign: 'center',
                                }}
                            >
                                {footerCaption}
                            </Typography>
                        </Box>

                        <Stack spacing={2} sx={{ maxWidth: 320, width: '100%' }}>
                            <Box
                                sx={{
                                    p: 2,
                                    borderRadius: 2.5,
                                    bgcolor: isDark ? 'rgba(22, 163, 74, 0.14)' : '#f0fdf4',
                                    border: isDark ? '1px solid #166534' : '1px solid #bbf7d0',
                                }}
                            >
                                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                                    <CheckCircleIcon sx={{ color: '#16a34a', fontSize: 20 }} />
                                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: isDark ? '#4ade80' : '#166534' }}>
                                        Rekap Kehadiran Langsung
                                    </Typography>
                                </Stack>
                                <Typography variant="h4" sx={{ fontWeight: 900, color: isDark ? '#86efac' : '#15803d' }}>
                                    {hadirCount} / {totalCount}
                                </Typography>
                                <Typography variant="caption" sx={{ color: isDark ? '#86efac' : '#166534' }}>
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
                </Box>
            </DialogBody>

            <DialogFooter>
                <Button onClick={handleClose} variant="contained" sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}>
                    Tutup
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default BarcodePresenceDialog;
