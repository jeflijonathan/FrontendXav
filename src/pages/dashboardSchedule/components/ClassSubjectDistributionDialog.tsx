import React, { useMemo, useState } from 'react';
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    IconButton,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SchoolIcon from '@mui/icons-material/School';
import { useScheduleStore } from '../store/useScheduleStore';

interface ClassSubjectDistributionDialogProps {
    open: boolean;
    onClose: () => void;
}

interface SubjectSummaryItem {
    subjectCode: string;
    subjectName: string;
    teacherName: string;
    teacherCode: number;
    category: string;
    totalJp: number;
    dayDetails: Record<string, number[]>;
}

const DAY_ORDER: Record<string, number> = {
    Senin: 1,
    Selasa: 2,
    Rabu: 3,
    Kamis: 4,
    Jumat: 5,
    Sabtu: 6,
};

const formatJpList = (jps: number[]): string => {
    const sorted = [...new Set(jps)].sort((a, b) => a - b);
    if (sorted.length === 0) return '';
    const ranges: string[] = [];
    let start = sorted[0];
    let prev = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i] === prev + 1) {
            prev = sorted[i];
        } else {
            ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
            start = sorted[i];
            prev = sorted[i];
        }
    }
    ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
    return `JP ${ranges.join(', ')}`;
};

export const ClassSubjectDistributionDialog: React.FC<ClassSubjectDistributionDialogProps> = ({
    open,
    onClose,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const { classes, rows, teachers } = useScheduleStore();

    const [search, setSearch] = useState('');
    const [gradeFilter, setGradeFilter] = useState<string>('Semua');

    const teacherByCode = useMemo(() => {
        const map = new Map<number, (typeof teachers)[number]>();
        teachers.forEach((t) => map.set(t.code, t));
        return map;
    }, [teachers]);

    const classSummaries = useMemo(() => {
        return classes.map((cls) => {
            const subjectMap = new Map<string, SubjectSummaryItem>();
            let totalJpClass = 0;

            rows.forEach((row) => {
                if (row.specialActivity) return;
                const cell = row.classCells?.[cls.name];
                if (!cell || !cell.teacherCode) return;

                const t = teacherByCode.get(cell.teacherCode);
                const subjCode = cell.subjectCode || t?.subjectCode || `G-${cell.teacherCode}`;
                const subjName = cell.subjectName || t?.subjectName || 'Mata Pelajaran';
                const teacherName = cell.teacherName || t?.name || `Guru #${cell.teacherCode}`;
                const category = cell.category || t?.category || 'UMUM';
                const jpNum = Number(row.jp) || 0;

                totalJpClass += 1;

                const key = `${subjCode}__${cell.teacherCode}`;
                const existing = subjectMap.get(key);
                if (existing) {
                    existing.totalJp += 1;
                    if (!existing.dayDetails[row.day]) {
                        existing.dayDetails[row.day] = [];
                    }
                    if (jpNum > 0) existing.dayDetails[row.day].push(jpNum);
                } else {
                    subjectMap.set(key, {
                        subjectCode: subjCode,
                        subjectName: subjName,
                        teacherName,
                        teacherCode: cell.teacherCode,
                        category,
                        totalJp: 1,
                        dayDetails: { [row.day]: jpNum > 0 ? [jpNum] : [] },
                    });
                }
            });

            const subjects = Array.from(subjectMap.values()).sort((a, b) =>
                a.subjectName.localeCompare(b.subjectName)
            );

            return {
                className: cls.name,
                grade: cls.grade || cls.name.split(' ')[0] || '-',
                major: cls.major || '-',
                totalJpClass,
                subjects,
            };
        });
    }, [classes, rows, teacherByCode]);

    const filteredSummaries = useMemo(() => {
        const q = search.trim().toLowerCase();
        return classSummaries
            .filter((item) => {
                if (gradeFilter !== 'Semua' && item.grade.toUpperCase() !== gradeFilter) {
                    return false;
                }
                if (!q) return true;
                if (
                    item.className.toLowerCase().includes(q) ||
                    item.major.toLowerCase().includes(q)
                ) {
                    return true;
                }
                return item.subjects.some(
                    (s) =>
                        s.subjectName.toLowerCase().includes(q) ||
                        s.subjectCode.toLowerCase().includes(q) ||
                        s.teacherName.toLowerCase().includes(q)
                );
            })
            .map((item) => {
                if (!q || item.className.toLowerCase().includes(q) || item.major.toLowerCase().includes(q)) {
                    return item;
                }
                return {
                    ...item,
                    subjects: item.subjects.filter(
                        (s) =>
                            s.subjectName.toLowerCase().includes(q) ||
                            s.subjectCode.toLowerCase().includes(q) ||
                            s.teacherName.toLowerCase().includes(q)
                    ),
                };
            });
    }, [classSummaries, search, gradeFilter]);

    const totalSlotsFilled = useMemo(
        () => classSummaries.reduce((acc, c) => acc + c.totalJpClass, 0),
        [classSummaries]
    );
    const classesWithSubjects = useMemo(
        () => classSummaries.filter((c) => c.subjects.length > 0).length,
        [classSummaries]
    );

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="lg"
            fullWidth
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: 3,
                        bgcolor: isDark ? '#09090b' : '#ffffff',
                        border: isDark ? '1px solid #27272a' : 'none',
                    },
                },
            }}
        >
            <DialogTitle
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    py: 1.75,
                    px: 2.5,
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    <Box
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 2,
                            bgcolor: isDark ? 'rgba(2, 132, 199, 0.2)' : '#e0f2fe',
                            color: '#0284c7',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}
                    >
                        <FactCheckOutlinedIcon fontSize="small" />
                    </Box>
                    <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                            Informasi Distribusi Mata Pelajaran per Kelas
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Ringkasan kelas yang mendapatkan mata pelajaran, guru pengampu, dan pembagian JP harian.
                        </Typography>
                    </Box>
                </Box>
                <IconButton size="small" onClick={onClose}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 2.5 }}>
                {/* Ringkasan & Filter */}
                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={1.5}
                    sx={{ mb: 2.5, mt: 0.5, alignItems: { xs: 'stretch', md: 'center' }, justifyContent: 'space-between' }}
                >
                    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
                        <Chip
                            icon={<SchoolIcon sx={{ fontSize: 16 }} />}
                            label={`${classesWithSubjects}/${classes.length} Kelas Terisi`}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{ fontWeight: 700 }}
                        />
                        <Chip
                            label={`Total ${totalSlotsFilled} JP KBM`}
                            size="small"
                            color="success"
                            variant="outlined"
                            sx={{ fontWeight: 700 }}
                        />
                        {(['Semua', 'X', 'XI', 'XII'] as const).map((g) => (
                            <Chip
                                key={g}
                                label={g === 'Semua' ? 'Semua Tingkat' : `Kelas ${g}`}
                                size="small"
                                clickable
                                color={gradeFilter === g ? 'primary' : 'default'}
                                variant={gradeFilter === g ? 'filled' : 'outlined'}
                                onClick={() => setGradeFilter(g)}
                                sx={{ fontWeight: 700 }}
                            />
                        ))}
                    </Stack>

                    <TextField
                        size="small"
                        placeholder="Cari kelas, mapel, atau guru..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        sx={{ minWidth: { xs: '100%', md: 260 } }}
                        slotProps={{
                            input: {
                                startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />,
                                sx: { borderRadius: 2 },
                            },
                        }}
                    />
                </Stack>

                {/* Daftar Kartu per Kelas */}
                {filteredSummaries.length === 0 ? (
                    <Box sx={{ py: 6, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                            Tidak ada kelas atau mata pelajaran yang cocok dengan filter pencarian.
                        </Typography>
                    </Box>
                ) : (
                    <Grid container spacing={2}>
                        {filteredSummaries.map((cls) => (
                            <Grid size={{ xs: 12, md: 6 }} key={cls.className}>
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        borderRadius: 2.5,
                                        overflow: 'hidden',
                                        height: '100%',
                                        bgcolor: isDark ? '#18181b' : '#ffffff',
                                    }}
                                >
                                    <Box
                                        sx={{
                                            px: 2,
                                            py: 1.25,
                                            bgcolor: isDark ? '#27272a' : '#f8fafc',
                                            borderBottom: '1px solid',
                                            borderColor: 'divider',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: 1,
                                        }}
                                    >
                                        <Box>
                                            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                                                {cls.className}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {cls.major} • Kelas {cls.grade}
                                            </Typography>
                                        </Box>
                                        <Stack direction="row" spacing={0.75}>
                                            <Chip
                                                label={`${cls.subjects.length} Mapel`}
                                                size="small"
                                                color={cls.subjects.length > 0 ? 'primary' : 'default'}
                                                sx={{ fontWeight: 700, height: 22, fontSize: '0.7rem' }}
                                            />
                                            <Chip
                                                label={`${cls.totalJpClass} JP`}
                                                size="small"
                                                variant="outlined"
                                                sx={{ fontWeight: 700, height: 22, fontSize: '0.7rem' }}
                                            />
                                        </Stack>
                                    </Box>

                                    {cls.subjects.length === 0 ? (
                                        <Box sx={{ p: 3, textAlign: 'center' }}>
                                            <Typography variant="caption" color="text.secondary">
                                                Belum ada mata pelajaran KBM yang terjadwal untuk kelas ini.
                                            </Typography>
                                        </Box>
                                    ) : (
                                        <TableContainer>
                                            <Table size="small">
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', py: 0.75 }}>
                                                            Mata Pelajaran &amp; Guru
                                                        </TableCell>
                                                        <TableCell align="center" sx={{ fontWeight: 700, fontSize: '0.72rem', py: 0.75, width: 64 }}>
                                                            Total
                                                        </TableCell>
                                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', py: 0.75 }}>
                                                            Hari &amp; Slot JP
                                                        </TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {cls.subjects.map((s) => {
                                                        const sortedDays = Object.entries(s.dayDetails).sort(
                                                            ([dA], [dB]) => (DAY_ORDER[dA] || 99) - (DAY_ORDER[dB] || 99)
                                                        );
                                                        return (
                                                            <TableRow key={`${cls.className}-${s.subjectCode}-${s.teacherCode}`} hover>
                                                                <TableCell sx={{ py: 0.85 }}>
                                                                    <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.78rem', lineHeight: 1.25 }}>
                                                                        {s.subjectName}{' '}
                                                                        <Typography component="span" variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                                                                            ({s.subjectCode})
                                                                        </Typography>
                                                                    </Typography>
                                                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                                                        {s.teacherName} • #{s.teacherCode}
                                                                    </Typography>
                                                                </TableCell>
                                                                <TableCell align="center" sx={{ py: 0.85 }}>
                                                                    <Chip
                                                                        label={`${s.totalJp} JP`}
                                                                        size="small"
                                                                        color={s.category === 'KEJURUAN' ? 'warning' : 'info'}
                                                                        variant="outlined"
                                                                        sx={{ fontWeight: 800, height: 20, fontSize: '0.68rem' }}
                                                                    />
                                                                </TableCell>
                                                                <TableCell sx={{ py: 0.85 }}>
                                                                    <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                                                                        {sortedDays.map(([day, jps]) => (
                                                                            <Chip
                                                                                key={day}
                                                                                label={`${day}: ${formatJpList(jps)}`}
                                                                                size="small"
                                                                                sx={{
                                                                                    height: 20,
                                                                                    fontSize: '0.67rem',
                                                                                    fontWeight: 600,
                                                                                    bgcolor: isDark ? '#27272a' : '#f1f5f9',
                                                                                }}
                                                                            />
                                                                        ))}
                                                                    </Stack>
                                                                </TableCell>
                                                            </TableRow>
                                                        );
                                                    })}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    )}
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </DialogContent>

            <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                <Button variant="contained" size="small" onClick={onClose} sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}>
                    Tutup
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ClassSubjectDistributionDialog;
