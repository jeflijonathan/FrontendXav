import React from 'react';
import { Box, Grid, Typography, Stack } from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import CheckIcon from '@mui/icons-material/Check';
import { BaseButton } from '@components/Button';
import RosterConfig from './components/RosterConfig';
import RosterSummary from './components/RosterSummary';
import DayScheduleCard from './components/DayScheduleCard';
import RosterLegend from './components/RosterLegend';
import AddSlotDialog from './components/AddSlotDialog';
import RosterJamSkeleton from './components/RosterJamSkeleton';
import { useRosterJam } from './hook/useRosterJam';
import type { DayName } from './store';

const DAYS: DayName[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const DashboardRosterJam: React.FC = () => {
    const { state, handleSaveAll, handleExport } = useRosterJam();

    const activeDays = state.showSabtu
        ? DAYS
        : state.hariKerja.includes('5')
            ? DAYS.filter((d) => d !== 'Sabtu')
            : DAYS;

    return (
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
            {/* Page Header */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 800 }} color="text.primary">
                    Roster Jam Belajar
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Konfigurasi struktur jam pembelajaran (JP), alokasi durasi menit, serta jadwal harian SMK Xaverius Palembang.
                </Typography>
            </Box>

            {/* Content or Skeleton Loader */}
            {state.isLoading ? (
                <RosterJamSkeleton daysCount={activeDays.length} />
            ) : (
                <>
                    {/* Top Configuration Controls */}
                    <RosterConfig />

                    {/* Metric Summary Cards */}
                    <RosterSummary />

                    {/* Action Bar right above Daily Schedule Cards */}
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            justifyContent: 'space-between',
                            alignItems: { xs: 'flex-start', sm: 'center' },
                            gap: 1.5,
                            mb: 2,
                        }}
                    >
                        <Typography variant="subtitle1" sx={{ fontWeight: 800 }} color="text.primary">
                            Jadwal Harian ({activeDays.length} Hari)
                        </Typography>
                        <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', alignItems: 'center', flexShrink: 0 }}>
                            <BaseButton
                                variant="outlined"
                                colorScheme="secondary"
                                startIcon={<FileDownloadOutlinedIcon fontSize="small" />}
                                disabled={state.isLoading}
                                onClick={handleExport}
                                sx={(theme) => ({
                                    whiteSpace: 'nowrap',
                                    backgroundColor: theme.palette.mode === 'dark' ? '#18181b' : '#ffffff',
                                    borderColor: 'divider',
                                    color: 'text.primary',
                                    '&:hover': {
                                        backgroundColor: 'action.hover',
                                        borderColor: 'text.secondary',
                                    },
                                })}
                            >
                                Export Format
                            </BaseButton>
                            <BaseButton
                                variant="contained"
                                colorScheme="primary"
                                customColor="#4f46e5"
                                startIcon={<CheckIcon fontSize="small" />}
                                isLoading={state.isSaving}
                                disabled={state.isLoading}
                                onClick={handleSaveAll}
                                sx={{ whiteSpace: 'nowrap' }}
                            >
                                Simpan Perubahan
                            </BaseButton>
                        </Stack>
                    </Box>

                    {/* Daily Schedule Grid */}
                    <Grid container spacing={2.5}>
                        {activeDays.map((day) => (
                            <Grid size={{ xs: 12, md: 6, xl: 4 }} key={day}>
                                <DayScheduleCard day={day} />
                            </Grid>
                        ))}
                    </Grid>

                    {/* Bottom Legend */}
                    <RosterLegend />
                </>
            )}

            {/* Add / Edit Slot Dialog */}
            <AddSlotDialog />
        </Box>
    );
};

export default DashboardRosterJam;
