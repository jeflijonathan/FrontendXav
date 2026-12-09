import React from 'react';
import { Box, Card, Typography, Button, Stack, Chip } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';

interface AttendanceApprovalAlertProps {
    isApproved: boolean;
    approvalData?: {
        isApproved?: boolean;
        googleDriveUrl?: string;
        approvedBy?: string;
        headmasterNiy?: string;
        approvedAt?: string;
        notes?: string;
    } | null;
    periodeName?: string;
}

export const AttendanceApprovalAlert: React.FC<AttendanceApprovalAlertProps> = ({
    isApproved,
    periodeName,
}) => {
    const navigate = useNavigate();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    if (isApproved) {
        return null;
    }

    return (
        <Card
            variant="outlined"
            sx={{
                p: 3,
                mb: 3,
                borderRadius: 3,
                bgcolor: isDark ? 'rgba(153, 27, 27, 0.2)' : '#fef2f2',
                borderColor: isDark ? '#dc2626' : '#fecaca',
            }}
        >
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    <Box
                        sx={{
                            width: 48,
                            height: 48,
                            borderRadius: 2.5,
                            bgcolor: isDark ? '#7f1d1d' : '#fee2e2',
                            color: isDark ? '#f87171' : '#dc2626',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            mt: 0.5,
                        }}
                    >
                        <LockIcon sx={{ fontSize: 28 }} />
                    </Box>
                    <Box>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', mb: 0.5 }}>
                            <Typography variant="h6" sx={{ fontWeight: 800, color: isDark ? '#f87171' : '#991b1b', fontSize: '17px' }}>
                                Presensi Terkunci — Roster Jadwal Belum Disahkan
                            </Typography>
                            <Chip
                                label="Akses Kehadiran Ditutup"
                                size="small"
                                color="error"
                                sx={{ fontWeight: 800, fontSize: '11px', height: 22 }}
                            />
                        </Stack>
                        <Typography variant="body2" sx={{ color: isDark ? '#fca5a5' : '#b91c1c', fontSize: '13.5px', lineHeight: 1.5, maxWidth: 800 }}>
                            Sesuai ketentuan akademik, pembukaan presensi kehadiran siswa <strong>wajib berdasarkan jadwal pelajaran resmi</strong>.
                            Karena jadwal pada periode <strong>{periodeName || 'aktif'}</strong> belum dikonfirmasi atau disahkan oleh Kepala Sekolah,
                            maka <strong>data guru dan daftar siswa belum dapat ditampilkan</strong>.
                            Silakan tunggu sampai jadwal disahkan terlebih dahulu untuk mulai mencatat presensi.
                        </Typography>
                    </Box>
                </Box>

                <Button
                    variant="contained"
                    color="error"
                    startIcon={<CalendarMonthIcon />}
                    onClick={() => navigate('/jadwal-pelajaran')}
                    sx={{
                        textTransform: 'none',
                        fontWeight: 700,
                        borderRadius: 2,
                        px: 2.5,
                        py: 1,
                        whiteSpace: 'nowrap',
                    }}
                >
                    Lihat Jadwal Pelajaran
                </Button>
            </Stack>
        </Card>
    );
};

export default AttendanceApprovalAlert;
