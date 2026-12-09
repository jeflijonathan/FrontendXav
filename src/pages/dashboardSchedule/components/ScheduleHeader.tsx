import React from 'react';
import {
    Box,
    Chip,
    CircularProgress,
    Stack,
    Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { useScheduleStore } from '../store/useScheduleStore';
import { useSchedulePermissions } from '../utils/permissions';

const ScheduleHeader: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const { isLoadingDatabase } = useScheduleStore();
    const { canEditSchedule } = useSchedulePermissions();

    return (
        <Box
            sx={{
                mb: 2.5,
                p: 2.5,
                bgcolor: isDark ? '#141416' : '#ffffff',
                borderRadius: 3,
                border: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 2,
                }}
            >
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    <Box
                        sx={{
                            width: 44,
                            height: 44,
                            borderRadius: 2.5,
                            bgcolor: isDark ? 'rgba(79, 70, 229, 0.2)' : '#e0e7ff',
                            color: isDark ? '#818cf8' : '#4338ca',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <CalendarMonthIcon />
                    </Box>
                    <Box>
                        <Typography variant="h5" sx={{ fontWeight: 800, color: isDark ? '#f4f4f5' : '#0f172a' }}>
                            Jadwal Pelajaran (Matrix KBM)
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                            <Typography variant="body2" sx={{ color: isDark ? '#a1a1aa' : '#64748b' }}>
                                SMK Xaverius Palembang
                            </Typography>
                            {isLoadingDatabase && (
                                <Chip
                                    icon={<CircularProgress size={12} color="inherit" />}
                                    label="Memuat Database..."
                                    size="small"
                                    sx={{
                                        height: 20,
                                        fontSize: '10px',
                                        bgcolor: isDark ? 'rgba(2, 132, 199, 0.2)' : '#e0f2fe',
                                        color: isDark ? '#38bdf8' : '#0284c7',
                                    }}
                                />
                            )}
                        </Stack>
                    </Box>
                </Stack>

                {!canEditSchedule && (
                    <Chip
                        icon={<VisibilityOutlinedIcon sx={{ fontSize: '15px !important' }} />}
                        label="Mode Lihat (Read-Only)"
                        size="small"
                        color="info"
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                    />
                )}
            </Box>
        </Box>
    );
};

export default ScheduleHeader;
