import React, { useMemo, useState } from 'react';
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
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip,
    Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import TableChartIcon from '@mui/icons-material/TableChart';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteSweepOutlinedIcon from '@mui/icons-material/DeleteSweepOutlined';
import DownloadIcon from '@mui/icons-material/Download';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import LockIcon from '@mui/icons-material/Lock';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import SaveIcon from '@mui/icons-material/Save';
import SearchIcon from '@mui/icons-material/Search';
import { useScheduleStore } from '../store/useScheduleStore';
import { useSchedulePermissions } from '../utils/permissions';
import { parseGoogleDriveUrl } from '@utils/googleDrive';
import { snackbar } from '@utils/snackbar';
import axios from 'axios';
import { getCookie } from '@utils/cookie';
import type { DayName } from '../types';
import ClassSubjectDistributionDialog from './ClassSubjectDistributionDialog';

const DAYS: DayName[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const ScheduleControlBar: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const { canEditSchedule } = useSchedulePermissions();
    const {
        viewMode,
        setViewMode,
        setSelectedClassForInput,
        selectedDayFilter,
        setSelectedDayFilter,
        selectedClassFilter,
        setSelectedClassFilter,
        searchQuery,
        setSearchQuery,
        conflicts,
        classes,
        rows,
        teachers,
        setIsClassListModalOpen,
        schoolInformations,
        selectedSchoolInfoId,
        setSchoolInformationId,
        selectedSemester,
        setSelectedSemester,
        copyScheduleFromSemester,
        isSaving,
        saveSchedule,
        setPrintDialogOpen,
        shuffleScheduleFromBackend,
        clearScheduleSlots,
        approvalData,
    } = useScheduleStore();

    const [isShuffling, setIsShuffling] = useState(false);
    const [isDistDialogOpen, setIsDistDialogOpen] = useState(false);

    const handleDirectShuffleSchedule = async () => {
        if (isShuffling || isSaving) return;
        setIsShuffling(true);
        try {
            await shuffleScheduleFromBackend();
            setIsDistDialogOpen(true);
        } finally {
            setIsShuffling(false);
        }
    };

    const currentApproval =
        selectedSemester === 'Genap'
            ? approvalData?.semesterApprovals?.Genap
            : approvalData?.semesterApprovals?.Ganjil || approvalData;
    const isScheduleApproved = Boolean(currentApproval?.isApproved);
    const parsedDrive = useMemo(
        () => parseGoogleDriveUrl(currentApproval?.googleDriveUrl),
        [currentApproval?.googleDriveUrl]
    );

    const handleDownloadApprovedSchedule = () => {
        if (!isScheduleApproved) return;
        if (parsedDrive.isValid && parsedDrive.id && parsedDrive.type === 'file') {
            window.open(`https://drive.google.com/uc?export=download&id=${parsedDrive.id}`, '_blank');
            return;
        }
        if (parsedDrive.isValid && parsedDrive.originalUrl) {
            window.open(parsedDrive.originalUrl, '_blank');
            return;
        }
        setPrintDialogOpen(true);
    };

    const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
    const [selectedScope, setSelectedScope] = useState<string>('ALL');
    const [isClearing, setIsClearing] = useState(false);
    const [isExportingPdf, setIsExportingPdf] = useState(false);

    const handleDirectExportPdf = async () => {
        if (!selectedSchoolInfoId) {
            snackbar.error('Pilih Tahun Ajaran terlebih dahulu.');
            return;
        }
        setIsExportingPdf(true);
        try {
            const backendUrl = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/+$/, '');
            const token = getCookie('access_token') || getCookie('accessToken');
            const res = await axios.get(
                `${backendUrl}/api/matrix-schedules/${selectedSchoolInfoId}/export-pdf`,
                {
                    params: { semester: selectedSemester },
                    responseType: 'blob',
                    withCredentials: true,
                    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
                }
            );
            const activeInfo = schoolInformations.find((i) => i.id_school_information === selectedSchoolInfoId);
            const safePeriode = (activeInfo?.periode || '2026-2027').replace(/[/\s]+/g, '-');
            const blobUrl = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = `Jadwal_Pelajaran_${safePeriode}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(blobUrl);
            snackbar.success('Dokumen jadwal pelajaran berhasil diunduh.');
        } catch (err: any) {
            let msg = 'Gagal mengunduh dokumen jadwal pelajaran.';
            if (err?.response?.data instanceof Blob) {
                try {
                    const txt = await err.response.data.text();
                    const parsed = JSON.parse(txt);
                    if (parsed?.message || parsed?.detail) msg = parsed.message || parsed.detail;
                } catch {}
            }
            snackbar.error(msg);
        } finally {
            setIsExportingPdf(false);
        }
    };

    const filledSlotsCount = useMemo(() => {
        let count = 0;
        rows.forEach((r) => {
            if (r.specialActivity) return;
            if (selectedScope && selectedScope !== 'ALL' && selectedScope !== 'Semua') {
                const cell = r.classCells?.[selectedScope];
                if (cell && cell.teacherCode != null) count++;
            } else {
                Object.values(r.classCells || {}).forEach((cell) => {
                    if (cell && cell.teacherCode != null) count++;
                });
            }
        });
        return count;
    }, [rows, selectedScope]);

    const handleOpenClearDialog = () => {
        setSelectedScope(selectedClassFilter !== 'Semua' ? selectedClassFilter : 'ALL');
        setIsClearDialogOpen(true);
    };

    const handleConfirmClear = async () => {
        setIsClearing(true);
        try {
            await clearScheduleSlots(selectedScope);
            setIsClearDialogOpen(false);
        } finally {
            setIsClearing(false);
        }
    };

    const displayClasses = React.useMemo(() => {
        if (canEditSchedule || viewMode !== 'matrix') return classes;
        const withSubjects = new Set<string>();
        rows.forEach((row) => {
            if (row.specialActivity) return;
            Object.entries(row.classCells || {}).forEach(([clsName, cell]) => {
                if (cell && cell.teacherCode) withSubjects.add(clsName);
            });
        });
        if (withSubjects.size === 0) return classes;
        return classes.filter((c) => withSubjects.has(c.name));
    }, [classes, rows, viewMode, canEditSchedule]);

    const totalConflicts = conflicts.length;

    const getClassConflictCount = (className: string) => {
        return conflicts.filter((c) => c.conflictedClasses.includes(className)).length;
    };

    return (
        <Box
            sx={{
                mb: 2.5,
                p: { xs: 1.75, sm: 2 },
                bgcolor: isDark ? '#141416' : '#ffffff',
                borderRadius: 3,
                border: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
            }}
        >
            {/* Baris 1: Switcher Tampilan & Ringkasan Status */}
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{
                    alignItems: { xs: 'stretch', sm: 'center' },
                    justifyContent: 'space-between',
                    pb: 1.75,
                    borderBottom: isDark ? '1px solid #27272a' : '1px solid #f1f5f9',
                }}
            >
                <ToggleButtonGroup
                    value={viewMode}
                    exclusive
                    onChange={(_, newMode) => {
                        if (newMode) setViewMode(newMode);
                    }}
                    size="small"
                    sx={{
                        bgcolor: isDark ? '#1e1e24' : '#f1f5f9',
                        p: 0.5,
                        borderRadius: 2,
                        alignSelf: { xs: 'stretch', sm: 'auto' },
                        '& .MuiToggleButton-root': {
                            flex: { xs: 1, sm: 'initial' },
                            border: 'none',
                            borderRadius: 1.5,
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '12.5px',
                            px: { xs: 1.5, sm: 2 },
                            py: 0.65,
                            whiteSpace: 'nowrap',
                            color: isDark ? '#a1a1aa' : '#64748b',
                            '&.Mui-selected': {
                                bgcolor: isDark ? '#27272a' : '#ffffff',
                                color: isDark ? '#60a5fa' : '#1d4ed8',
                                boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.4)' : '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
                            },
                        },
                    }}
                >
                    <ToggleButton value="matrix">
                        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                            <TableChartIcon sx={{ fontSize: 16 }} />
                            <span>Matriks</span>
                        </Stack>
                    </ToggleButton>
                    <ToggleButton value="per_class">
                        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                            <CalendarMonthIcon sx={{ fontSize: 16 }} />
                            <span>Per Kelas</span>
                        </Stack>
                    </ToggleButton>
                </ToggleButtonGroup>

                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 0.75 }}>
                    <Chip
                        label={`${classes.length} Kelas • ${teachers.length} Guru`}
                        size="small"
                        sx={{
                            bgcolor: isDark ? '#1e1e24' : '#f1f5f9',
                            color: isDark ? '#cbd5e1' : '#334155',
                            fontWeight: 600,
                            fontSize: '11.5px',
                            border: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                        }}
                    />

                    {totalConflicts === 0 ? (
                        <Chip
                            icon={<CheckCircleOutlineIcon sx={{ fontSize: '15px !important' }} />}
                            label="0 Bentrok"
                            size="small"
                            sx={{
                                bgcolor: isDark ? 'rgba(4, 120, 87, 0.2)' : '#ecfdf5',
                                color: isDark ? '#6ee7b7' : '#047857',
                                fontWeight: 700,
                                fontSize: '11.5px',
                                border: isDark ? '1px solid rgba(4, 120, 87, 0.4)' : '1px solid #a7f3d0',
                            }}
                        />
                    ) : (
                        <Chip
                            clickable
                            onClick={() => setIsClassListModalOpen(true)}
                            icon={<ErrorOutlineIcon sx={{ fontSize: '15px !important' }} />}
                            label={`${totalConflicts} Bentrok`}
                            size="small"
                            sx={{
                                bgcolor: isDark ? 'rgba(185, 28, 28, 0.2)' : '#fef2f2',
                                color: isDark ? '#fca5a5' : '#b91c1c',
                                fontWeight: 700,
                                fontSize: '11.5px',
                                border: isDark ? '1px solid rgba(185, 28, 28, 0.4)' : '1px solid #fecaca',
                            }}
                        />
                    )}
                </Stack>
            </Stack>

            {/* Baris 2: Filter Responsif (Hari, Kelas, Pencarian, Daftar Kelas) */}
            <Grid container spacing={1.25} sx={{ pt: 1.75, alignItems: 'center' }}>
                <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel id="day-filter-label">Hari</InputLabel>
                        <Select
                            labelId="day-filter-label"
                            value={selectedDayFilter}
                            label="Hari"
                            onChange={(e) => setSelectedDayFilter(e.target.value as any)}
                        >
                            <MenuItem value="Semua">Semua Hari</MenuItem>
                            {DAYS.map((d) => (
                                <MenuItem key={d} value={d}>
                                    {d}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel id="class-filter-label">Kelas</InputLabel>
                        <Select
                            labelId="class-filter-label"
                            value={selectedClassFilter}
                            label="Kelas"
                            onChange={(e) => {
                                const val = e.target.value;
                                setSelectedClassFilter(val);
                                if (val !== 'Semua') {
                                    setSelectedClassForInput(val);
                                }
                            }}
                            sx={{
                                '& .MuiSelect-select': {
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                },
                            }}
                        >
                            <MenuItem value="Semua">Semua Kelas ({displayClasses.length})</MenuItem>
                            {displayClasses.map((cls) => {
                                const count = getClassConflictCount(cls.name);
                                return (
                                    <MenuItem key={cls.id || cls.name} value={cls.name}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 1 }}>
                                            <span>{cls.name}</span>
                                            {count > 0 && (
                                                <Box
                                                    sx={{
                                                        minWidth: 18,
                                                        height: 18,
                                                        px: 0.5,
                                                        borderRadius: '999px',
                                                        bgcolor: '#ef4444',
                                                        color: '#ffffff',
                                                        fontSize: '10px',
                                                        fontWeight: 800,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                    }}
                                                >
                                                    {count}
                                                </Box>
                                            )}
                                        </Box>
                                    </MenuItem>
                                );
                            })}
                        </Select>
                    </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 8, md: 4.5 }}>
                    <TextField
                        fullWidth
                        size="small"
                        placeholder="Cari kode, nama guru, atau mapel..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        slotProps={{
                            input: {
                                startAdornment: <SearchIcon fontSize="small" sx={{ color: isDark ? '#71717a' : '#94a3b8', mr: 1 }} />,
                            },
                        }}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                bgcolor: isDark ? '#18181b' : '#ffffff',
                                color: isDark ? '#f4f4f5' : '#0f172a',
                            },
                        }}
                    />
                </Grid>

                <Grid size={{ xs: 12, sm: 4, md: 2 }}>
                    <Button
                        fullWidth
                        variant="outlined"
                        size="small"
                        startIcon={<MeetingRoomIcon />}
                        onClick={() => setIsClassListModalOpen(true)}
                        sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            borderRadius: 2,
                            minHeight: 40,
                            whiteSpace: 'nowrap',
                            borderColor: totalConflicts > 0 ? '#fca5a5' : (isDark ? '#3f3f46' : '#cbd5e1'),
                            color: totalConflicts > 0 ? '#dc2626' : (isDark ? '#e4e4e7' : '#334155'),
                            bgcolor: totalConflicts > 0 ? (isDark ? 'rgba(239, 68, 68, 0.15)' : '#fff5f5') : 'transparent',
                            '&:hover': {
                                borderColor: totalConflicts > 0 ? '#ef4444' : '#3b82f6',
                                bgcolor: totalConflicts > 0 ? '#fee2e2' : (isDark ? '#27272a' : '#f8fafc'),
                            },
                        }}
                    >
                        Daftar Kelas
                    </Button>
                </Grid>
            </Grid>

            {/* Baris 3: Tahun Ajaran, Cetak, Simpan Jadwal, Generate Jadwal Acak, Kosongkan Slot */}
            <Box
                sx={{
                    mt: 1.75,
                    pt: 1.75,
                    borderTop: isDark ? '1px solid #27272a' : '1px solid #f1f5f9',
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    alignItems: { xs: 'stretch', md: 'center' },
                    justifyContent: 'space-between',
                    gap: 1.5,
                }}
            >
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
                    {schoolInformations.length > 0 && (
                        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 210 } }}>
                            <InputLabel id="control-school-info-label">Tahun Ajaran</InputLabel>
                            <Select
                                labelId="control-school-info-label"
                                value={selectedSchoolInfoId || ''}
                                label="Tahun Ajaran"
                                onChange={(e) => setSchoolInformationId(e.target.value)}
                                startAdornment={<AccountBalanceIcon fontSize="small" sx={{ color: isDark ? '#a1a1aa' : '#64748b', mr: 0.5 }} />}
                            >
                                {schoolInformations.map((info) => (
                                    <MenuItem key={info.id_school_information} value={info.id_school_information}>
                                        TP {info.periode || info.name_school}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    )}

                    <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 165 } }}>
                        <InputLabel id="control-semester-label">Semester</InputLabel>
                        <Select
                            labelId="control-semester-label"
                            value={selectedSemester}
                            label="Semester"
                            onChange={(e) => setSelectedSemester(e.target.value as 'Ganjil' | 'Genap')}
                        >
                            <MenuItem value="Ganjil">Semester Ganjil</MenuItem>
                            <MenuItem value="Genap">Semester Genap</MenuItem>
                        </Select>
                    </FormControl>

                    {canEditSchedule && (
                        <Tooltip
                            title={`Salin seluruh slot jadwal dari Semester ${
                                selectedSemester === 'Genap' ? 'Ganjil' : 'Genap'
                            } ke Semester ${selectedSemester}`}
                        >
                            <Button
                                variant="outlined"
                                size="small"
                                startIcon={<ContentCopyIcon />}
                                onClick={() =>
                                    copyScheduleFromSemester(
                                        selectedSemester === 'Genap' ? 'Ganjil' : 'Genap'
                                    )
                                }
                                sx={{
                                    borderColor: isDark ? '#3f3f46' : '#cbd5e1',
                                    color: isDark ? '#e4e4e7' : '#334155',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    borderRadius: 2,
                                    height: 40,
                                    whiteSpace: 'nowrap',
                                    '&:hover': { bgcolor: isDark ? '#27272a' : '#f8fafc' },
                                }}
                            >
                                {selectedSemester === 'Genap'
                                    ? 'Salin Jadwal Ganjil'
                                    : 'Salin Jadwal Genap'}
                            </Button>
                        </Tooltip>
                    )}
                </Stack>

                <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: { xs: 'flex-start', md: 'flex-end' },
                        gap: 1,
                    }}
                >
                    {canEditSchedule ? (
                        <Button
                            variant="outlined"
                            size="small"
                            disabled={isExportingPdf}
                            startIcon={isExportingPdf ? <CircularProgress size={16} /> : <PrintOutlinedIcon />}
                            onClick={handleDirectExportPdf}
                            sx={{
                                borderColor: isDark ? '#3f3f46' : '#e2e8f0',
                                color: isDark ? '#f4f4f5' : '#0f172a',
                                textTransform: 'none',
                                fontWeight: 600,
                                borderRadius: 2,
                                height: 36,
                                whiteSpace: 'nowrap',
                                '&:hover': { bgcolor: isDark ? '#27272a' : '#f8fafc' },
                            }}
                        >
                            {isExportingPdf ? 'Mengunduh...' : 'Cetak / Ekspor'}
                        </Button>
                    ) : isScheduleApproved ? (
                        <Button
                            variant="contained"
                            size="small"
                            color="success"
                            startIcon={<DownloadIcon />}
                            onClick={handleDownloadApprovedSchedule}
                            sx={{
                                textTransform: 'none',
                                fontWeight: 700,
                                borderRadius: 2,
                                height: 36,
                                whiteSpace: 'nowrap',
                            }}
                        >
                            Download Jadwal Sah
                        </Button>
                    ) : (
                        <Tooltip title="Jadwal baru dapat didownload setelah dicetak, ditandatangani, dan disahkan oleh Kepala Sekolah">
                            <span>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    disabled
                                    startIcon={<LockIcon />}
                                    sx={{
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        borderRadius: 2,
                                        height: 36,
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    Download Jadwal (Belum Disahkan)
                                </Button>
                            </span>
                        </Tooltip>
                    )}

                    {canEditSchedule && (
                        <>
                            <Button
                                variant="contained"
                                size="small"
                                startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                                onClick={saveSchedule}
                                disabled={isSaving}
                                sx={{
                                    bgcolor: '#4f46e5',
                                    color: '#ffffff',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    borderRadius: 2,
                                    height: 36,
                                    whiteSpace: 'nowrap',
                                    boxShadow: 'none',
                                    '&:hover': { bgcolor: '#4338ca' },
                                }}
                            >
                                {isSaving ? 'Menyimpan...' : 'Simpan Jadwal'}
                            </Button>

                            <Tooltip title="Lihat daftar lengkap kelas yang kebagian mata pelajaran dan pembagian JP hariannya">
                                <Button
                                    variant="outlined"
                                    size="small"
                                    startIcon={<FactCheckOutlinedIcon />}
                                    onClick={() => setIsDistDialogOpen(true)}
                                    sx={{
                                        borderColor: isDark ? '#3f3f46' : '#cbd5e1',
                                        color: isDark ? '#e4e4e7' : '#334155',
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        borderRadius: 2,
                                        height: 36,
                                        whiteSpace: 'nowrap',
                                        '&:hover': {
                                            borderColor: '#0284c7',
                                            color: '#0284c7',
                                            bgcolor: isDark ? 'rgba(2, 132, 199, 0.12)' : '#f0f9ff',
                                        },
                                    }}
                                >
                                    Info Mapel Kelas
                                </Button>
                            </Tooltip>

                            <Tooltip title="Acak dan susun slot KBM bebas bentrok secara otomatis (hanya KBM, tidak mengubah Ekstra)">
                                <span>
                                    <Button
                                        variant="contained"
                                        size="small"
                                        disabled={isShuffling || isSaving}
                                        startIcon={isShuffling ? <CircularProgress size={14} color="inherit" /> : <ShuffleIcon />}
                                        onClick={handleDirectShuffleSchedule}
                                        sx={{
                                            bgcolor: '#0284c7',
                                            color: '#ffffff',
                                            textTransform: 'none',
                                            fontWeight: 700,
                                            borderRadius: 2,
                                            height: 36,
                                            whiteSpace: 'nowrap',
                                            boxShadow: '0 4px 12px rgba(2, 132, 199, 0.25)',
                                            '&:hover': { bgcolor: '#0369a1' },
                                        }}
                                    >
                                        {isShuffling ? 'Mengacak KBM...' : 'Shuffle Jadwal KBM'}
                                    </Button>
                                </span>
                            </Tooltip>

                            <Tooltip title={filledSlotsCount > 0 ? 'Kosongkan seluruh atau sebagian slot jadwal KBM' : 'Belum ada slot KBM yang terisi'}>
                                <span>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        color="error"
                                        disabled={filledSlotsCount === 0}
                                        startIcon={<DeleteSweepOutlinedIcon />}
                                        onClick={handleOpenClearDialog}
                                        sx={{
                                            borderColor: isDark ? 'rgba(239, 68, 68, 0.4)' : '#fca5a5',
                                            color: isDark ? '#f87171' : '#dc2626',
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            borderRadius: 2,
                                            height: 36,
                                            whiteSpace: 'nowrap',
                                            '&:hover': {
                                                bgcolor: isDark ? 'rgba(239, 68, 68, 0.15)' : '#fef2f2',
                                                borderColor: '#ef4444',
                                            },
                                            '&.Mui-disabled': {
                                                borderColor: isDark ? '#27272a' : '#e2e8f0',
                                                color: isDark ? '#52525b' : '#94a3b8',
                                            },
                                        }}
                                    >
                                        Kosongkan Slot
                                    </Button>
                                </span>
                            </Tooltip>
                        </>
                    )}
                </Stack>
            </Box>

            {/* Dialog Konfirmasi Kosongkan Slot Jadwal */}
            <Dialog
                open={isClearDialogOpen}
                onClose={() => !isClearing && setIsClearDialogOpen(false)}
                maxWidth="xs"
                fullWidth
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: 3,
                            bgcolor: isDark ? '#18181b' : '#ffffff',
                            color: isDark ? '#f4f4f5' : '#0f172a',
                        },
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        p: 2.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        borderBottom: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                    }}
                >
                    <Box
                        sx={{
                            width: 38,
                            height: 38,
                            borderRadius: 2,
                            bgcolor: isDark ? 'rgba(239, 68, 68, 0.2)' : '#fee2e2',
                            color: '#ef4444',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <DeleteSweepOutlinedIcon />
                    </Box>
                    <Box>
                        <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '17px' }}>
                            Kosongkan Slot Jadwal
                        </Typography>
                        <Typography variant="caption" sx={{ color: isDark ? '#a1a1aa' : '#64748b' }}>
                            Hapus input nomor kode guru pada slot KBM
                        </Typography>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{ p: 2.5 }}>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        <Alert severity="warning" sx={{ fontSize: '12.5px' }}>
                            Tindakan ini akan <strong>mengosongkan nomor kode guru pengajar</strong> pada slot jam pelajaran yang dipilih dan langsung menyinkronkan ke database.
                        </Alert>

                        <Box
                            sx={{
                                p: 1.5,
                                bgcolor: isDark ? '#27272a' : '#f8fafc',
                                borderRadius: 2,
                                border: isDark ? '1px solid #3f3f46' : '1px solid #e2e8f0',
                            }}
                        >
                            <Typography variant="caption" sx={{ color: isDark ? '#a1a1aa' : '#64748b', fontWeight: 600, display: 'block' }}>
                                Slot KBM Terisi Saat Ini:
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 800, color: '#ef4444' }}>
                                {filledSlotsCount} slot KBM terisi pengajar
                            </Typography>
                        </Box>

                        {classes.length > 0 && (
                            <FormControl fullWidth size="small">
                                <Typography variant="caption" sx={{ fontWeight: 700, color: isDark ? '#cbd5e1' : '#334155', mb: 0.75 }}>
                                    Pilih Lingkup Kelas yang Ingin Dikosongkan:
                                </Typography>
                                <Select
                                    value={selectedScope}
                                    onChange={(e) => setSelectedScope(e.target.value)}
                                    size="small"
                                >
                                    <MenuItem value="ALL">
                                        Seluruh Ruang Kelas ({classes.length} Rombel)
                                    </MenuItem>
                                    {classes.map((c) => (
                                        <MenuItem key={c.id || c.name} value={c.name}>
                                            Hanya Kelas {c.name} {c.major ? `(${c.major})` : ''}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ p: 2, borderTop: isDark ? '1px solid #27272a' : '1px solid #e2e8f0' }}>
                    <Button
                        onClick={() => setIsClearDialogOpen(false)}
                        disabled={isClearing}
                        sx={{ textTransform: 'none', color: isDark ? '#a1a1aa' : '#64748b', fontWeight: 600 }}
                    >
                        Batal
                    </Button>
                    <Button
                        variant="contained"
                        color="error"
                        disabled={isClearing || filledSlotsCount === 0}
                        onClick={handleConfirmClear}
                        startIcon={isClearing ? <CircularProgress size={16} color="inherit" /> : <DeleteSweepOutlinedIcon />}
                        sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            borderRadius: 2,
                            px: 2.5,
                        }}
                    >
                        {isClearing ? 'Mengosongkan...' : 'Kosongkan Sekarang'}
                    </Button>
                </DialogActions>
            </Dialog>

            <ClassSubjectDistributionDialog
                open={isDistDialogOpen}
                onClose={() => setIsDistDialogOpen(false)}
            />
        </Box>
    );
};

export default ScheduleControlBar;
