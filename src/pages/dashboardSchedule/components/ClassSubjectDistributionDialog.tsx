import React, { useMemo, useState } from 'react';
import {
    Alert,
    AlertTitle,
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
    useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SchoolIcon from '@mui/icons-material/School';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import { useScheduleStore } from '../store/useScheduleStore';

interface ClassSubjectDistributionDialogProps {
    open: boolean;
    onClose: () => void;
}

interface SubjectSummaryItem {
    subjectCode: string;
    subjectName: string;
    teacherName: string;
    teacherCode: number | null;
    category: string;
    totalJp: number;
    dayDetails: Record<string, number[]>;
    isScheduled: boolean;
}

const DAY_ORDER: Record<string, number> = {
    Senin: 1,
    Selasa: 2,
    Rabu: 3,
    Kamis: 4,
    Jumat: 5,
    Sabtu: 6,
};

const GENERIC_MAJORS = new Set(['GENERAL (ALL MAJORS)', 'UMUM', 'SEMUA', 'ALL', 'ALL MAJORS']);
const STOP_WORDS = new Set(['DAN', 'DI', 'KE', 'DARI', 'YANG', 'OF', 'AND', '&', '-']);

const normalizeGrade = (val?: string | null): string => {
    const raw = (val || '').trim().toUpperCase().replace(/KELAS/g, '').trim();
    const first = raw.split(/\s+/)[0] || '';
    if (first === '10' || first === 'X') return 'X';
    if (first === '11' || first === 'XI') return 'XI';
    if (first === '12' || first === 'XII') return 'XII';
    return first;
};

const getMajorTokens = (text?: string | null): Set<string> => {
    const norm = (text || '').trim().toUpperCase();
    const tokens = new Set<string>();
    if (!norm) return tokens;
    tokens.add(norm);
    const words = norm
        .replace(/[()]/g, ' ')
        .split(/\s+/)
        .filter((w) => w && !STOP_WORDS.has(w));
    if (words.length >= 2) {
        const acronym = words.map((w) => w[0]).filter((ch) => /[A-Z]/.test(ch)).join('');
        if (acronym.length >= 2) tokens.add(acronym);
    }
    words.forEach((w) => {
        if (w.length >= 2 && !/^\d+$/.test(w) && !['X', 'XI', 'XII', 'KELAS'].includes(w)) {
            tokens.add(w);
        }
    });
    return tokens;
};

const majorsMatch = (allocMajors: string[], classTokens: Set<string>): boolean => {
    for (const am of allocMajors) {
        const amTokens = getMajorTokens(am);
        for (const at of amTokens) {
            if (classTokens.has(at)) return true;
            for (const ct of classTokens) {
                if (at.length >= 3 && ct.length >= 3 && (at.includes(ct) || ct.includes(at))) {
                    return true;
                }
            }
        }
    }
    return false;
};

const extractAllocMajors = (alloc: any): string[] => {
    const majors: string[] = [];
    if (Array.isArray(alloc?.major_names)) {
        alloc.major_names.forEach((m: any) => {
            const norm = String(m || '').trim().toUpperCase();
            if (norm && !GENERIC_MAJORS.has(norm)) majors.push(norm);
        });
    }
    if (majors.length === 0 && Array.isArray(alloc?.majors)) {
        alloc.majors.forEach((m: any) => {
            const norm = String(typeof m === 'string' ? m : m?.name || '').trim().toUpperCase();
            if (norm && !GENERIC_MAJORS.has(norm)) majors.push(norm);
        });
    }
    if (majors.length === 0 && alloc?.major_name) {
        String(alloc.major_name)
            .split(',')
            .forEach((part) => {
                const norm = part.trim().toUpperCase();
                if (norm && !GENERIC_MAJORS.has(norm)) majors.push(norm);
            });
    }
    return majors;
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
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const { classes, rows, teachers, effectiveWeekAllocations, shuffleWarnings } = useScheduleStore();

    const [search, setSearch] = useState('');
    const [gradeFilter, setGradeFilter] = useState<string>('Semua');
    const [statusFilter, setStatusFilter] = useState<'Semua' | 'Masuk' | 'Belum'>('Semua');

    const teacherByCode = useMemo(() => {
        const map = new Map<number, (typeof teachers)[number]>();
        teachers.forEach((t) => map.set(t.code, t));
        return map;
    }, [teachers]);

    const classSummaries = useMemo(() => {
        return classes.map((cls) => {
            const subjectMap = new Map<string, SubjectSummaryItem>();
            const scheduledKeySet = new Set<string>();
            let totalJpClass = 0;

            const classGrade = normalizeGrade(cls.grade || cls.name);
            const extractedMajor = cls.name.split(/\s+/).slice(1).join(' ');
            const classTokens = new Set<string>([
                ...getMajorTokens(cls.major),
                ...getMajorTokens(extractedMajor),
            ]);

            // 1. Kumpulkan semua mapel yang SUDAH masuk jadwal di kelas ini
            rows.forEach((row) => {
                if (row.specialActivity) return;
                const cell = row.classCells?.[cls.name];
                if (!cell || !cell.teacherCode) return;

                const t = teacherByCode.get(cell.teacherCode);
                const subjCode = (cell.subjectCode || t?.subjectCode || `G-${cell.teacherCode}`).trim();
                const subjName = (cell.subjectName || t?.subjectName || 'Mata Pelajaran').trim();
                const teacherName = cell.teacherName || t?.name || `Guru #${cell.teacherCode}`;
                const category = cell.category || t?.category || 'UMUM';
                const jpNum = Number(row.jp) || 0;

                totalJpClass += 1;
                scheduledKeySet.add(subjCode.toUpperCase());
                scheduledKeySet.add(subjName.toLowerCase());

                const key = `${subjCode.toUpperCase()}__${cell.teacherCode}`;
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
                        isScheduled: true,
                    });
                }
            });

            // 2. Bandingkan dengan Alokasi Waktu (effectiveWeekAllocations) untuk mendeteksi mapel yang BELUM masuk
            const missingSeen = new Set<string>();
            (effectiveWeekAllocations || []).forEach((alloc: any) => {
                const allocKelasRaw = (alloc?.kelas || alloc?.subject?.kelas || '').trim().toUpperCase();
                if (allocKelasRaw && allocKelasRaw !== 'SEMUA') {
                    const allocGrade = normalizeGrade(allocKelasRaw);
                    if (classGrade && allocGrade && allocGrade !== classGrade) return;
                }

                const allocMajors = extractAllocMajors(alloc);
                if (allocMajors.length > 0 && !majorsMatch(allocMajors, classTokens)) {
                    return;
                }

                const code = String(alloc?.code_subject || alloc?.subject?.code_subject || '').trim();
                const name = String(alloc?.subject_name || alloc?.subject?.name || '').trim();
                if (!name && !code) return;

                const isAlreadyScheduled =
                    (code && scheduledKeySet.has(code.toUpperCase())) ||
                    (name && scheduledKeySet.has(name.toLowerCase()));

                const missingKey = (code || name).toUpperCase();
                if (!isAlreadyScheduled && !missingSeen.has(missingKey)) {
                    missingSeen.add(missingKey);
                    const cat = String(alloc?.category_name || 'UMUM').toUpperCase().includes('KEJURUAN')
                        ? 'KEJURUAN'
                        : 'UMUM';
                    const hasTeacherForSubject = teachers.some((t) =>
                        (t.subjects || []).some(
                            (s) =>
                                (code && s.subjectCode?.trim().toUpperCase() === code.toUpperCase()) ||
                                (name && s.subjectName?.trim().toLowerCase() === name.toLowerCase())
                        ) ||
                        (code && t.subjectCode?.trim().toUpperCase() === code.toUpperCase()) ||
                        (name && t.subjectName?.trim().toLowerCase() === name.toLowerCase())
                    );
                    subjectMap.set(`MISSING__${missingKey}`, {
                        subjectCode: code || '-',
                        subjectName: name || code,
                        teacherName: hasTeacherForSubject
                            ? 'Belum terjadwal (guru kurang / slot bentrok)'
                            : 'Belum ada guru — tambah di menu Pengajar',
                        teacherCode: null,
                        category: cat,
                        totalJp: 0,
                        dayDetails: {},
                        isScheduled: false,
                    });
                }
            });

            // Urutkan: Belum masuk di atas agar langsung terlihat, lalu Masuk (abjad)
            const subjects = Array.from(subjectMap.values()).sort((a, b) => {
                if (a.isScheduled !== b.isScheduled) return a.isScheduled ? 1 : -1;
                return a.subjectName.localeCompare(b.subjectName);
            });

            const scheduledCount = subjects.filter((s) => s.isScheduled).length;
            const missingCount = subjects.filter((s) => !s.isScheduled).length;

            return {
                className: cls.name,
                grade: cls.grade || cls.name.split(' ')[0] || '-',
                major: cls.major || '-',
                totalJpClass,
                scheduledCount,
                missingCount,
                subjects,
            };
        });
    }, [classes, rows, teachers, teacherByCode, effectiveWeekAllocations]);

    const filteredSummaries = useMemo(() => {
        const q = search.trim().toLowerCase();
        return classSummaries
            .filter((item) => {
                if (gradeFilter !== 'Semua' && item.grade.toUpperCase() !== gradeFilter) {
                    return false;
                }
                const byStatus = item.subjects.filter((s) => {
                    if (statusFilter === 'Masuk') return s.isScheduled;
                    if (statusFilter === 'Belum') return !s.isScheduled;
                    return true;
                });
                if (statusFilter !== 'Semua' && byStatus.length === 0) return false;

                if (!q) return true;
                if (
                    item.className.toLowerCase().includes(q) ||
                    item.major.toLowerCase().includes(q)
                ) {
                    return true;
                }
                return byStatus.some(
                    (s) =>
                        s.subjectName.toLowerCase().includes(q) ||
                        s.subjectCode.toLowerCase().includes(q) ||
                        s.teacherName.toLowerCase().includes(q)
                );
            })
            .map((item) => {
                let subs = item.subjects.filter((s) => {
                    if (statusFilter === 'Masuk') return s.isScheduled;
                    if (statusFilter === 'Belum') return !s.isScheduled;
                    return true;
                });
                if (q && !item.className.toLowerCase().includes(q) && !item.major.toLowerCase().includes(q)) {
                    subs = subs.filter(
                        (s) =>
                            s.subjectName.toLowerCase().includes(q) ||
                            s.subjectCode.toLowerCase().includes(q) ||
                            s.teacherName.toLowerCase().includes(q)
                    );
                }
                return { ...item, subjects: subs };
            });
    }, [classSummaries, search, gradeFilter, statusFilter]);

    const totalScheduledSubjects = useMemo(
        () => classSummaries.reduce((acc, c) => acc + c.scheduledCount, 0),
        [classSummaries]
    );
    const totalMissingSubjects = useMemo(
        () => classSummaries.reduce((acc, c) => acc + c.missingCount, 0),
        [classSummaries]
    );
    const totalSlotsFilled = useMemo(
        () => classSummaries.reduce((acc, c) => acc + c.totalJpClass, 0),
        [classSummaries]
    );

    const renderStatusChip = (isScheduled: boolean) => (
        <Chip
            icon={
                isScheduled ? (
                    <CheckCircleOutlineIcon sx={{ fontSize: '14px !important' }} />
                ) : (
                    <HighlightOffIcon sx={{ fontSize: '14px !important' }} />
                )
            }
            label={isScheduled ? 'Masuk' : 'Belum'}
            size="small"
            sx={{
                height: 22,
                fontSize: '0.68rem',
                fontWeight: 700,
                bgcolor: isScheduled
                    ? isDark
                        ? 'rgba(34, 197, 94, 0.18)'
                        : '#dcfce7'
                    : isDark
                        ? 'rgba(239, 68, 68, 0.18)'
                        : '#fee2e2',
                color: isScheduled
                    ? isDark
                        ? '#4ade80'
                        : '#15803d'
                    : isDark
                        ? '#f87171'
                        : '#b91c1c',
                '& .MuiChip-icon': {
                    color: 'inherit',
                    ml: 0.5,
                },
            }}
        />
    );

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="lg"
            fullWidth
            fullScreen={isMobile}
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: isMobile ? 0 : 3,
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
                    gap: 1.5,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    py: 1.5,
                    px: { xs: 2, sm: 2.5 },
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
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
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle1" noWrap sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                            Distribusi Mapel per Kelas
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.3 }}>
                            Status mata pelajaran yang sudah masuk &amp; belum masuk berdasarkan Alokasi Waktu.
                        </Typography>
                    </Box>
                </Box>
                <IconButton size="small" onClick={onClose}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: { xs: 1.5, sm: 2.5 } }}>
                {shuffleWarnings && shuffleWarnings.length > 0 && (
                    <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
                        <AlertTitle sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                            Peringatan Shuffle KBM ({shuffleWarnings.length} mapel perlu perhatian)
                        </AlertTitle>
                        <Box component="ul" sx={{ m: 0, pl: 2, fontSize: '0.78rem' }}>
                            {shuffleWarnings.slice(0, 6).map((w, idx) => (
                                <li key={`${w.className}-${w.subjectCode}-${idx}`}>
                                    <strong>{w.className}</strong> — {w.subjectName}: {w.message}
                                </li>
                            ))}
                            {shuffleWarnings.length > 6 && (
                                <li>...dan {shuffleWarnings.length - 6} peringatan lainnya (filter status "Belum" di bawah).</li>
                            )}
                        </Box>
                    </Alert>
                )}
                {/* Ringkasan & Filter Responsif */}
                <Stack spacing={1.5} sx={{ mb: 2.25, mt: 0.5 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', md: 'row' },
                            alignItems: { xs: 'stretch', md: 'center' },
                            justifyContent: 'space-between',
                            gap: 1.5,
                        }}
                    >
                        {/* Ringkasan Hijau / Merah + Status Filter */}
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, alignItems: 'center' }}>
                            <Chip
                                icon={<SchoolIcon sx={{ fontSize: 15 }} />}
                                label={`${totalSlotsFilled} JP`}
                                size="small"
                                color="primary"
                                variant="outlined"
                                sx={{ fontWeight: 700 }}
                            />
                            <Chip
                                icon={<CheckCircleOutlineIcon sx={{ fontSize: 15 }} />}
                                label={`${totalScheduledSubjects} Masuk`}
                                size="small"
                                clickable
                                onClick={() => setStatusFilter(statusFilter === 'Masuk' ? 'Semua' : 'Masuk')}
                                sx={{
                                    fontWeight: 700,
                                    bgcolor: statusFilter === 'Masuk' ? '#16a34a' : (isDark ? 'rgba(34, 197, 94, 0.16)' : '#dcfce7'),
                                    color: statusFilter === 'Masuk' ? '#ffffff' : (isDark ? '#4ade80' : '#15803d'),
                                    '& .MuiChip-icon': { color: 'inherit' },
                                }}
                            />
                            <Chip
                                icon={<HighlightOffIcon sx={{ fontSize: 15 }} />}
                                label={`${totalMissingSubjects} Belum`}
                                size="small"
                                clickable
                                onClick={() => setStatusFilter(statusFilter === 'Belum' ? 'Semua' : 'Belum')}
                                sx={{
                                    fontWeight: 700,
                                    bgcolor: statusFilter === 'Belum' ? '#dc2626' : (isDark ? 'rgba(239, 68, 68, 0.16)' : '#fee2e2'),
                                    color: statusFilter === 'Belum' ? '#ffffff' : (isDark ? '#f87171' : '#b91c1c'),
                                    '& .MuiChip-icon': { color: 'inherit' },
                                }}
                            />
                            {(['Semua', 'X', 'XI', 'XII'] as const).map((g) => (
                                <Chip
                                    key={g}
                                    label={g === 'Semua' ? 'Semua' : `Kls ${g}`}
                                    size="small"
                                    clickable
                                    color={gradeFilter === g ? 'primary' : 'default'}
                                    variant={gradeFilter === g ? 'filled' : 'outlined'}
                                    onClick={() => setGradeFilter(g)}
                                    sx={{ fontWeight: 700 }}
                                />
                            ))}
                        </Box>

                        <TextField
                            size="small"
                            placeholder="Cari kelas, mapel, atau guru..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            sx={{ minWidth: { xs: '100%', md: 250 } }}
                            slotProps={{
                                input: {
                                    startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />,
                                    sx: { borderRadius: 2 },
                                },
                            }}
                        />
                    </Box>
                </Stack>

                {/* Daftar Kartu per Kelas */}
                {filteredSummaries.length === 0 ? (
                    <Box sx={{ py: 6, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                            Tidak ada data yang cocok dengan filter pencarian.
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
                                            flexWrap: 'wrap',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: 1,
                                        }}
                                    >
                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                                                {cls.className}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {cls.major} • Kelas {cls.grade}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6 }}>
                                            <Chip
                                                label={`${cls.scheduledCount} Masuk`}
                                                size="small"
                                                sx={{
                                                    fontWeight: 700,
                                                    height: 22,
                                                    fontSize: '0.68rem',
                                                    bgcolor: isDark ? 'rgba(34, 197, 94, 0.18)' : '#dcfce7',
                                                    color: isDark ? '#4ade80' : '#15803d',
                                                }}
                                            />
                                            {cls.missingCount > 0 && (
                                                <Chip
                                                    label={`${cls.missingCount} Belum`}
                                                    size="small"
                                                    sx={{
                                                        fontWeight: 700,
                                                        height: 22,
                                                        fontSize: '0.68rem',
                                                        bgcolor: isDark ? 'rgba(239, 68, 68, 0.18)' : '#fee2e2',
                                                        color: isDark ? '#f87171' : '#b91c1c',
                                                    }}
                                                />
                                            )}
                                            <Chip
                                                label={`${cls.totalJpClass} JP`}
                                                size="small"
                                                variant="outlined"
                                                sx={{ fontWeight: 700, height: 22, fontSize: '0.68rem' }}
                                            />
                                        </Box>
                                    </Box>

                                    {cls.subjects.length === 0 ? (
                                        <Box sx={{ p: 3, textAlign: 'center' }}>
                                            <Typography variant="caption" color="text.secondary">
                                                Tidak ada alokasi mata pelajaran untuk kelas ini.
                                            </Typography>
                                        </Box>
                                    ) : isMobile ? (
                                        /* Tampilan Mobile: Kartu vertikal rapi tanpa scroll horizontal */
                                        <Stack divider={<Box sx={{ borderBottom: '1px solid', borderColor: 'divider' }} />}>
                                            {cls.subjects.map((s) => {
                                                const sortedDays = Object.entries(s.dayDetails).sort(
                                                    ([dA], [dB]) => (DAY_ORDER[dA] || 99) - (DAY_ORDER[dB] || 99)
                                                );
                                                return (
                                                    <Box
                                                        key={`${cls.className}-${s.subjectCode}-${s.teacherCode ?? 'missing'}`}
                                                        sx={{
                                                            px: 1.75,
                                                            py: 1.15,
                                                            bgcolor: !s.isScheduled
                                                                ? isDark
                                                                    ? 'rgba(239, 68, 68, 0.06)'
                                                                    : '#fff5f5'
                                                                : 'transparent',
                                                        }}
                                                    >
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                                                            <Box sx={{ minWidth: 0 }}>
                                                                <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem', lineHeight: 1.25 }}>
                                                                    {s.subjectName}{' '}
                                                                    <Typography component="span" variant="caption" color="text.secondary">
                                                                        ({s.subjectCode})
                                                                    </Typography>
                                                                </Typography>
                                                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                                                    {s.isScheduled
                                                                        ? `${s.teacherName} • #${s.teacherCode}`
                                                                        : 'Belum ada di jadwal kelas ini'}
                                                                </Typography>
                                                            </Box>
                                                            {renderStatusChip(s.isScheduled)}
                                                        </Box>
                                                        {s.isScheduled && (
                                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.75 }}>
                                                                <Chip
                                                                    label={`${s.totalJp} JP`}
                                                                    size="small"
                                                                    color={s.category === 'KEJURUAN' ? 'warning' : 'info'}
                                                                    variant="outlined"
                                                                    sx={{ fontWeight: 800, height: 20, fontSize: '0.67rem' }}
                                                                />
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
                                                            </Box>
                                                        )}
                                                    </Box>
                                                );
                                            })}
                                        </Stack>
                                    ) : (
                                        /* Tampilan Desktop / Tablet: Tabel rapi */
                                        <TableContainer sx={{ overflowX: 'auto' }}>
                                            <Table size="small">
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', py: 0.75 }}>
                                                            Mata Pelajaran &amp; Guru
                                                        </TableCell>
                                                        <TableCell align="center" sx={{ fontWeight: 700, fontSize: '0.72rem', py: 0.75, width: 84 }}>
                                                            Status
                                                        </TableCell>
                                                        <TableCell align="center" sx={{ fontWeight: 700, fontSize: '0.72rem', py: 0.75, width: 62 }}>
                                                            JP
                                                        </TableCell>
                                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', py: 0.75 }}>
                                                            Jadwal
                                                        </TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {cls.subjects.map((s) => {
                                                        const sortedDays = Object.entries(s.dayDetails).sort(
                                                            ([dA], [dB]) => (DAY_ORDER[dA] || 99) - (DAY_ORDER[dB] || 99)
                                                        );
                                                        return (
                                                            <TableRow
                                                                key={`${cls.className}-${s.subjectCode}-${s.teacherCode ?? 'missing'}`}
                                                                hover
                                                                sx={{
                                                                    bgcolor: !s.isScheduled
                                                                        ? isDark
                                                                            ? 'rgba(239, 68, 68, 0.07)'
                                                                            : '#fff5f5'
                                                                        : undefined,
                                                                }}
                                                            >
                                                                <TableCell sx={{ py: 0.85 }}>
                                                                    <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.78rem', lineHeight: 1.25 }}>
                                                                        {s.subjectName}{' '}
                                                                        <Typography component="span" variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                                                                            ({s.subjectCode})
                                                                        </Typography>
                                                                    </Typography>
                                                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                                                        {s.isScheduled
                                                                            ? `${s.teacherName} • #${s.teacherCode}`
                                                                            : 'Belum ada di jadwal'}
                                                                    </Typography>
                                                                </TableCell>
                                                                <TableCell align="center" sx={{ py: 0.85 }}>
                                                                    {renderStatusChip(s.isScheduled)}
                                                                </TableCell>
                                                                <TableCell align="center" sx={{ py: 0.85 }}>
                                                                    {s.isScheduled ? (
                                                                        <Chip
                                                                            label={`${s.totalJp} JP`}
                                                                            size="small"
                                                                            color={s.category === 'KEJURUAN' ? 'warning' : 'info'}
                                                                            variant="outlined"
                                                                            sx={{ fontWeight: 800, height: 20, fontSize: '0.68rem' }}
                                                                        />
                                                                    ) : (
                                                                        <Typography variant="caption" color="error.main" sx={{ fontWeight: 700 }}>
                                                                            0 JP
                                                                        </Typography>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell sx={{ py: 0.85 }}>
                                                                    {s.isScheduled ? (
                                                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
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
                                                                        </Box>
                                                                    ) : (
                                                                        <Typography variant="caption" color="text.disabled">
                                                                            —
                                                                        </Typography>
                                                                    )}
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
