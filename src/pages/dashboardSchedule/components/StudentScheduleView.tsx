import React, { useEffect, useMemo, useState } from 'react';
import {
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CalendarViewWeekIcon from '@mui/icons-material/CalendarViewWeek';
import GridOnIcon from '@mui/icons-material/GridOn';
import DownloadIcon from '@mui/icons-material/Download';
import TodayIcon from '@mui/icons-material/Today';
import PersonIcon from '@mui/icons-material/Person';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import SchoolIcon from '@mui/icons-material/School';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import { useScheduleStore } from '../store/useScheduleStore';
import type { ClassColumn, DayName, ScheduleRow } from '../types';
import useAuthStore from '@common/store/useAuthStore';
import ClassService from '@api/class/service';
import attendanceService from '@api/attendance/service';
import ExtracurricularService from '@api/extracurricular/service';
import type { MyExtracurricularModel } from '@api/extracurricular/model';
import { parseGoogleDriveUrl } from '@utils/googleDrive';
import { snackbar } from '@utils/snackbar';

type StudentViewMode = 'matrix' | 'weekly' | 'daily';

const ALL_DAYS: DayName[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const DAY_INDEX_MAP: Record<number, DayName> = {
    1: 'Senin',
    2: 'Selasa',
    3: 'Rabu',
    4: 'Kamis',
    5: 'Jumat',
    6: 'Sabtu',
};

const getTodayDayName = (): DayName => {
    const dayIdx = new Date().getDay();
    return DAY_INDEX_MAP[dayIdx] || 'Senin';
};

interface MergedLessonItem {
    id: string;
    day: DayName;
    timeRange: string;
    subjectName: string;
    subjectCode: string;
    teacherName: string;
    className: string;
    floor: number | null;
    jpCount: number;
    category: string;
    isSpecial?: boolean;
    specialBg?: string;
    specialText?: string;
    specialBorder?: string;
}

const parseTimeParts = (timeRange: string): [string, string] => {
    const parts = (timeRange || '').split('-').map((p) => p.trim());
    return [parts[0] || '', parts[1] || parts[0] || ''];
};

const StudentScheduleView: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const { user } = useAuthStore();

    const {
        rows,
        classes,
        teachers,
        selectedSchoolInfoId,
        schoolInformations,
        isLoadingDatabase,
        approvalData,
        selectedSemester,
    } = useScheduleStore();

    const currentApproval =
        selectedSemester === 'Genap'
            ? approvalData?.semesterApprovals?.Genap
            : approvalData?.semesterApprovals?.Ganjil || approvalData;
    const isApprovedForSemester = Boolean(currentApproval?.isApproved);
    const savedDriveUrl = currentApproval?.googleDriveUrl || approvalData?.googleDriveUrl || '';
    const driveParse = parseGoogleDriveUrl(savedDriveUrl);

    const [studentViewMode, setStudentViewMode] = useState<StudentViewMode>('weekly');
    const [selectedDay, setSelectedDay] = useState<DayName>(getTodayDayName);
    const [enrolledClassNames, setEnrolledClassNames] = useState<string[]>([]);
    const [isLoadingEnrollment, setIsLoadingEnrollment] = useState<boolean>(false);
    const [myExtras, setMyExtras] = useState<MyExtracurricularModel[]>([]);

    const todayDayName = useMemo(() => getTodayDayName(), []);

    useEffect(() => {
        const extraSvc = new ExtracurricularService();
        extraSvc.getMyExtracurriculars({
            onSuccess: (data) => setMyExtras(data.filter((e) => e.status_peserta === 'aktif')),
            onError: () => {},
        });
    }, []);

    // Cari kelas yang diikuti siswa pada Tahun Ajaran terpilih
    useEffect(() => {
        let active = true;
        const loadStudentClass = async () => {
            if (!selectedSchoolInfoId || !user) return;
            setIsLoadingEnrollment(true);
            try {
                const classService = new ClassService();
                let matchedNames: string[] = [];

                await classService.getAll(
                    {
                        onSuccess: (res) => {
                            const list: any[] = Array.isArray(res.data)
                                ? res.data
                                : Array.isArray((res.data as any)?.data)
                                ? (res.data as any).data
                                : [];
                            const periodClasses = list.filter(
                                (c: any) =>
                                    c.id_school_information === selectedSchoolInfoId ||
                                    c.school_information?.id_school_information === selectedSchoolInfoId
                            );
                            const pool = periodClasses.length > 0 ? periodClasses : list;
                            const userNis = String(user.identifier || '').trim();
                            const userId = String(user.id || '').trim();

                            matchedNames = pool
                                .filter((c: any) =>
                                    (c.students || []).some(
                                        (s: any) =>
                                            (userNis && String(s.nis || '').trim() === userNis) ||
                                            (userId && String(s.id || '').trim() === userId)
                                    )
                                )
                                .map((c: any) => String(c.name || '').trim())
                                .filter(Boolean);
                        },
                        onError: () => {},
                    },
                    { params: { id_school_information: selectedSchoolInfoId, limit: 100 } }
                );

                // Fallback via student-matrix jika list class tidak memuat relasi students
                if (matchedNames.length === 0) {
                    try {
                        const matrixRes = await attendanceService.getStudentMatrix(selectedSchoolInfoId);
                        const clsName = matrixRes?.data?.student?.class_name;
                        if (clsName) matchedNames = [String(clsName).trim()];
                    } catch {
                        // ignore fallback error
                    }
                }

                if (active) {
                    setEnrolledClassNames(matchedNames);
                }
            } finally {
                if (active) setIsLoadingEnrollment(false);
            }
        };

        loadStudentClass();
        return () => {
            active = false;
        };
    }, [selectedSchoolInfoId, user]);

    // Kelas siswa yang ditemukan pada daftar ClassColumn (memuat floor/lantai)
    const studentClasses: ClassColumn[] = useMemo(() => {
        if (enrolledClassNames.length === 0) return [];
        return classes.filter((c) => enrolledClassNames.includes(c.name));
    }, [classes, enrolledClassNames]);

    const activePeriodLabel = useMemo(() => {
        const found = schoolInformations.find(
            (s) => s.id_school_information === selectedSchoolInfoId
        );
        return found?.periode || '-';
    }, [schoolInformations, selectedSchoolInfoId]);

    const teacherMap = useMemo(() => {
        const m = new Map<number, { name: string; subjectCode?: string }>();
        for (const t of teachers) {
            m.set(t.code, { name: t.name, subjectCode: t.subjectCode });
        }
        return m;
    }, [teachers]);

    // Gabungkan slot berurutan dengan mapel + guru + kelas yang sama per hari (untuk tampilan seperti Gambar 2)
    const weeklyLessons: MergedLessonItem[] = useMemo(() => {
        if (studentClasses.length === 0) return [];
        const items: MergedLessonItem[] = [];

        for (const cls of studentClasses) {
            for (const day of ALL_DAYS) {
                const dayRows = rows.filter((r) => r.day === day);
                let current: MergedLessonItem | null = null;

                for (const row of dayRows) {
                    const cell = row.classCells?.[cls.name];
                    const isKbm = Boolean(cell && cell.teacherCode !== null && !row.specialActivity);

                    if (!isKbm) {
                        if (current) {
                            items.push(current);
                            current = null;
                        }
                        continue;
                    }

                    const tInfo = cell.teacherCode !== null ? teacherMap.get(cell.teacherCode) : undefined;
                    const subjectName = cell.subjectName || 'Mata Pelajaran';
                    const subjectCode = cell.subjectCode || tInfo?.subjectCode || '-';
                    const teacherName = cell.teacherName || tInfo?.name || '-';
                    const [startT, endT] = parseTimeParts(row.timeRange);

                    if (
                        current &&
                        current.subjectName === subjectName &&
                        current.teacherName === teacherName &&
                        current.className === cls.name
                    ) {
                        const [curStart] = parseTimeParts(current.timeRange);
                        current.timeRange = `${curStart} - ${endT}`;
                        current.jpCount += 1;
                    } else {
                        if (current) items.push(current);
                        current = {
                            id: `${cls.name}-${day}-${row.id}`,
                            day,
                            timeRange: `${startT} - ${endT}`,
                            subjectName,
                            subjectCode,
                            teacherName,
                            className: cls.name,
                            floor: cls.floor ?? null,
                            jpCount: 1,
                            category: cell.category || 'KBM',
                        };
                    }
                }
                if (current) items.push(current);
            }
        }

        return items;
    }, [rows, studentClasses, teacherMap]);

    // Slot harian untuk mode Jadwal Harian (Gambar 3)
    const dailyScheduleSlots: Array<{
        id: string;
        timeRange: string;
        lesson: MergedLessonItem | null;
    }> = useMemo(() => {
        if (studentClasses.length === 0) return [];
        const cls = studentClasses[0];
        const dayRows: ScheduleRow[] = rows.filter((r) => r.day === selectedDay);

        const result: Array<{ id: string; timeRange: string; lesson: MergedLessonItem | null }> = [];
        let i = 0;
        while (i < dayRows.length) {
            const row = dayRows[i];
            const [startT, endT] = parseTimeParts(row.timeRange);

            if (row.specialActivity) {
                result.push({
                    id: row.id,
                    timeRange: `${startT} - ${endT}`,
                    lesson: {
                        id: row.id,
                        day: selectedDay,
                        timeRange: `${startT} - ${endT}`,
                        subjectName: row.specialActivity.title,
                        subjectCode: row.specialActivity.activityType,
                        teacherName: row.specialActivity.subtitle || 'Kegiatan Sekolah',
                        className: cls.name,
                        floor: cls.floor ?? null,
                        jpCount: 0,
                        category: 'KEGIATAN',
                        isSpecial: true,
                        specialBg: row.specialActivity.colorScheme?.bg,
                        specialText: row.specialActivity.colorScheme?.text,
                        specialBorder: row.specialActivity.colorScheme?.border,
                    },
                });
                i += 1;
                continue;
            }

            const cell = row.classCells?.[cls.name];
            if (cell && cell.teacherCode !== null) {
                const tInfo = teacherMap.get(cell.teacherCode);
                const subjectName = cell.subjectName || 'Mata Pelajaran';
                const subjectCode = cell.subjectCode || tInfo?.subjectCode || '-';
                const teacherName = cell.teacherName || tInfo?.name || '-';
                let mergedEnd = endT;
                let jpCount = 1;
                let j = i + 1;

                while (j < dayRows.length) {
                    const nextRow = dayRows[j];
                    if (nextRow.specialActivity) break;
                    const nextCell = nextRow.classCells?.[cls.name];
                    if (!nextCell || nextCell.teacherCode === null) break;
                    const nextTInfo = teacherMap.get(nextCell.teacherCode);
                    const nextSub = nextCell.subjectName || 'Mata Pelajaran';
                    const nextTeacher = nextCell.teacherName || nextTInfo?.name || '-';
                    if (nextSub === subjectName && nextTeacher === teacherName) {
                        mergedEnd = parseTimeParts(nextRow.timeRange)[1];
                        jpCount += 1;
                        j += 1;
                    } else {
                        break;
                    }
                }

                const mergedRange = `${startT} - ${mergedEnd}`;
                result.push({
                    id: row.id,
                    timeRange: mergedRange,
                    lesson: {
                        id: `${row.id}-${j}`,
                        day: selectedDay,
                        timeRange: mergedRange,
                        subjectName,
                        subjectCode,
                        teacherName,
                        className: cls.name,
                        floor: cls.floor ?? null,
                        jpCount,
                        category: cell.category || 'KBM',
                    },
                });
                i = j;
                continue;
            }

            // Slot kosong (seperti baris bawah Gambar 3)
            result.push({
                id: row.id,
                timeRange: `${startT} - ${endT}`,
                lesson: null,
            });
            i += 1;
        }

        return result;
    }, [rows, studentClasses, selectedDay, teacherMap]);

    if (isLoadingDatabase || isLoadingEnrollment) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8, gap: 1.5 }}>
                <CircularProgress size={24} />
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Memuat jadwal pelajaran kelas Anda...
                </Typography>
            </Box>
        );
    }

    if (studentClasses.length === 0) {
        return (
            <Card
                variant="outlined"
                sx={{
                    p: 4,
                    textAlign: 'center',
                    borderRadius: 3,
                    bgcolor: isDark ? '#18181b' : '#ffffff',
                }}
            >
                <MenuBookIcon sx={{ fontSize: 44, color: 'text.disabled', mb: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Jadwal Kelas Belum Tersedia
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Akun Anda belum terdaftar pada kelas aktif untuk Tahun Ajaran {activePeriodLabel}.
                </Typography>
            </Card>
        );
    }

    const primaryClass = studentClasses[0];

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Info Kelas & Switcher Versi Tampilan */}
            <Card
                variant="outlined"
                sx={{
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: 3,
                    bgcolor: isDark ? '#18181b' : '#ffffff',
                    borderColor: isDark ? '#27272a' : '#e2e8f0',
                }}
            >
                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={2}
                    sx={{ alignItems: { xs: 'stretch', md: 'center' }, justifyContent: 'space-between' }}
                >
                    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                        <Chip
                            icon={<SchoolIcon sx={{ fontSize: '16px !important' }} />}
                            label={`Kelas ${primaryClass.name}`}
                            color="primary"
                            sx={{ fontWeight: 800 }}
                        />
                        <Chip
                            icon={<LayersOutlinedIcon sx={{ fontSize: '16px !important' }} />}
                            label={primaryClass.floor != null ? `Lantai ${primaryClass.floor}` : 'Lantai belum diatur'}
                            variant="outlined"
                            color={primaryClass.floor != null ? 'info' : 'default'}
                            sx={{ fontWeight: 700 }}
                        />
                        <Chip
                            label={`TP ${activePeriodLabel}`}
                            size="small"
                            variant="outlined"
                            sx={{ fontWeight: 600 }}
                        />
                    </Stack>

                    <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" sx={{ gap: 1 }}>
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<DownloadIcon />}
                            disabled={!isApprovedForSemester || !driveParse.isValid}
                            onClick={() => {
                                if (!isApprovedForSemester || !driveParse.isValid) {
                                    snackbar.warning('Dokumen jadwal yang disahkan Kepala Sekolah belum tersedia.');
                                    return;
                                }
                                const dlUrl =
                                    driveParse.id && driveParse.type === 'file'
                                        ? `https://drive.google.com/uc?export=download&id=${driveParse.id}`
                                        : driveParse.originalUrl;
                                if (dlUrl) window.open(dlUrl, '_blank');
                            }}
                            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2, whiteSpace: 'nowrap' }}
                        >
                            Download Jadwal Sah
                        </Button>

                        <ToggleButtonGroup
                            value={studentViewMode}
                            exclusive
                            size="small"
                            onChange={(_, val) => {
                                if (val) setStudentViewMode(val);
                            }}
                            sx={{
                                bgcolor: isDark ? '#27272a' : '#f1f5f9',
                                p: 0.5,
                                borderRadius: 2,
                                alignSelf: { xs: 'flex-start', md: 'auto' },
                                '& .MuiToggleButton-root': {
                                    border: 'none',
                                    borderRadius: 1.5,
                                    textTransform: 'none',
                                    fontWeight: 700,
                                    px: 1.75,
                                    py: 0.75,
                                    '&.Mui-selected': {
                                        bgcolor: isDark ? '#18181b' : '#ffffff',
                                        color: '#2563eb',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                    },
                                },
                            }}
                        >
                            <ToggleButton value="matrix">
                                <GridOnIcon sx={{ fontSize: 18, mr: 0.75 }} />
                                Matrix
                            </ToggleButton>
                            <ToggleButton value="weekly">
                                <CalendarViewWeekIcon sx={{ fontSize: 18, mr: 0.75 }} />
                                Jadwal Mingguan
                            </ToggleButton>
                            <ToggleButton value="daily">
                                <TodayIcon sx={{ fontSize: 18, mr: 0.75 }} />
                                Jadwal Harian
                            </ToggleButton>
                        </ToggleButtonGroup>
                    </Stack>
                </Stack>
            </Card>

            {/* VERSI 1: MATRIX ROSTER (Seperti Gambar 1) */}
            {studentViewMode === 'matrix' && (
                <TableContainer
                    component={Paper}
                    variant="outlined"
                    sx={{
                        borderRadius: 3,
                        bgcolor: isDark ? '#18181b' : '#ffffff',
                        borderColor: isDark ? '#27272a' : '#e2e8f0',
                        overflowX: 'auto',
                        maxHeight: 640,
                    }}
                >
                    <Table size="small" stickyHeader sx={{ minWidth: 680 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ bgcolor: '#1e293b', color: '#fff', fontWeight: 800, textAlign: 'center', width: 110 }}>
                                    HARI
                                </TableCell>
                                <TableCell sx={{ bgcolor: '#1e293b', color: '#fff', fontWeight: 800, textAlign: 'center', width: 90 }}>
                                    JAM KE
                                </TableCell>
                                <TableCell sx={{ bgcolor: '#1e293b', color: '#fff', fontWeight: 800, textAlign: 'center', width: 140 }}>
                                    WAKTU
                                </TableCell>
                                <TableCell sx={{ bgcolor: '#1e293b', color: '#fff', fontWeight: 800, textAlign: 'center' }}>
                                    KELAS ({primaryClass.name})
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {ALL_DAYS.map((day) => {
                                const dayRows = rows.filter((r) => r.day === day);
                                return dayRows.map((row, rIdx) => {
                                    const cell = row.classCells?.[primaryClass.name];
                                    const tInfo = cell?.teacherCode != null ? teacherMap.get(cell.teacherCode) : undefined;
                                    const isEkstra =
                                        Boolean(row.specialActivity) &&
                                        (`${row.specialActivity?.title || ''} ${row.specialActivity?.activityType || ''}`)
                                            .toUpperCase()
                                            .includes('EKSTRA');
                                    return (
                                        <TableRow key={`${day}-${row.id}`}>
                                            {rIdx === 0 && (
                                                <TableCell
                                                    rowSpan={dayRows.length}
                                                    sx={{
                                                        fontWeight: 800,
                                                        textAlign: 'center',
                                                        verticalAlign: 'middle',
                                                        bgcolor: day === todayDayName ? (isDark ? 'rgba(37,99,235,0.12)' : '#eff6ff') : 'inherit',
                                                        borderRight: '1px solid',
                                                        borderColor: 'divider',
                                                    }}
                                                >
                                                    <Chip
                                                        size="small"
                                                        label={day}
                                                        color={day === todayDayName ? 'primary' : 'default'}
                                                        variant={day === todayDayName ? 'filled' : 'outlined'}
                                                        sx={{ fontWeight: 700 }}
                                                    />
                                                </TableCell>
                                            )}
                                            <TableCell align="center" sx={{ fontWeight: 700 }}>
                                                {row.jp ?? '-'}
                                            </TableCell>
                                            <TableCell align="center" sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}>
                                                {row.timeRange}
                                            </TableCell>
                                            <TableCell>
                                                {row.specialActivity ? (
                                                    <Box
                                                        sx={{
                                                            px: 1.5,
                                                            py: 0.75,
                                                            borderRadius: 1.5,
                                                            bgcolor: row.specialActivity.colorScheme?.bg || '#fef3c7',
                                                            color: row.specialActivity.colorScheme?.text || '#92400e',
                                                            border: '1px solid',
                                                            borderColor: row.specialActivity.colorScheme?.border || '#fde68a',
                                                        }}
                                                    >
                                                        <Typography variant="body2" fontWeight={800}>
                                                            {row.specialActivity.title}
                                                        </Typography>
                                                        {(row.specialActivity.subtitle || (isEkstra && myExtras.length > 0)) && (
                                                            <Typography variant="caption" sx={{ display: 'block', opacity: 0.9 }}>
                                                                {[
                                                                    row.specialActivity.subtitle,
                                                                    isEkstra && myExtras.length > 0
                                                                        ? `Ekstra Diikuti: ${myExtras.map((e) => e.nama_ekstra).join(', ')}`
                                                                        : null,
                                                                ]
                                                                    .filter(Boolean)
                                                                    .join(' • ')}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                ) : cell && cell.teacherCode != null ? (
                                                    <Box
                                                        sx={{
                                                            px: 1.5,
                                                            py: 0.75,
                                                            borderRadius: 1.5,
                                                            bgcolor: isDark ? 'rgba(37,99,235,0.12)' : '#eff6ff',
                                                            border: '1px solid',
                                                            borderColor: isDark ? 'rgba(59,130,246,0.35)' : '#bfdbfe',
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            alignItems: 'center',
                                                        }}
                                                    >
                                                        <Box>
                                                            <Typography variant="body2" fontWeight={700} color="primary.main">
                                                                {cell.subjectName || 'Mata Pelajaran'}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                {cell.teacherName || tInfo?.name || '-'}
                                                            </Typography>
                                                        </Box>
                                                        <Chip size="small" label={`#${cell.teacherCode}`} color="primary" sx={{ height: 20, fontSize: '10px', fontWeight: 800 }} />
                                                    </Box>
                                                ) : (
                                                    <Typography variant="caption" color="text.disabled">
                                                        —
                                                    </Typography>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                });
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* VERSI 1: JADWAL MINGGUAN (Seperti Gambar 2) */}
            {studentViewMode === 'weekly' && (
                <TableContainer
                    component={Paper}
                    variant="outlined"
                    sx={{
                        borderRadius: 3,
                        bgcolor: isDark ? '#18181b' : '#ffffff',
                        borderColor: isDark ? '#27272a' : '#e2e8f0',
                        overflowX: 'auto',
                    }}
                >
                    <Table size="medium" sx={{ minWidth: 720 }}>
                        <TableHead>
                            <TableRow sx={{ bgcolor: isDark ? '#27272a' : '#f8fafc' }}>
                                <TableCell sx={{ fontWeight: 700, width: 52 }}>No</TableCell>
                                <TableCell sx={{ fontWeight: 700, width: 100 }}>Hari</TableCell>
                                <TableCell sx={{ fontWeight: 700, width: 135 }}>Jam</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Mata Pelajaran</TableCell>
                                <TableCell sx={{ fontWeight: 700, width: 70, textAlign: 'center' }}>JP</TableCell>
                                <TableCell sx={{ fontWeight: 700, width: 180 }}>Ruang &amp; Lantai</TableCell>
                                <TableCell sx={{ fontWeight: 700, width: 110, textAlign: 'center' }}>Kelas</TableCell>
                                <TableCell sx={{ fontWeight: 700, width: 220 }}>Guru Pengampu</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {weeklyLessons.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Belum ada mata pelajaran yang dijadwalkan untuk kelas {primaryClass.name}.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                weeklyLessons.map((item, idx) => {
                                    const isToday = item.day === todayDayName;
                                    return (
                                        <TableRow
                                            key={item.id}
                                            sx={{
                                                bgcolor: isToday
                                                    ? isDark
                                                        ? 'rgba(37, 99, 235, 0.12)'
                                                        : 'rgba(239, 246, 255, 0.7)'
                                                    : 'transparent',
                                                '&:hover': {
                                                    bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                                                },
                                            }}
                                        >
                                            <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>
                                                {idx + 1}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={item.day}
                                                    size="small"
                                                    color={isToday ? 'primary' : 'default'}
                                                    variant={isToday ? 'filled' : 'outlined'}
                                                    sx={{ fontWeight: 700 }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                                                {item.timeRange}
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                    {item.subjectName}
                                                </Typography>
                                                {item.subjectCode && item.subjectCode !== '-' && (
                                                    <Typography variant="caption" color="text.secondary">
                                                        {item.subjectCode}
                                                    </Typography>
                                                )}
                                            </TableCell>
                                            <TableCell align="center">
                                                <Typography variant="body2" sx={{ fontWeight: 800 }}>
                                                    {item.jpCount}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                    Ruang {item.className}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {item.floor != null ? `Lantai ${item.floor}` : 'Lantai -'}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={item.className}
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{ fontWeight: 700 }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                    {item.teacherName}
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* VERSI 2: JADWAL HARIAN (Seperti Gambar 3) */}
            {studentViewMode === 'daily' && (
                <Card
                    variant="outlined"
                    sx={{
                        borderRadius: 3,
                        overflow: 'hidden',
                        bgcolor: isDark ? '#18181b' : '#ffffff',
                        borderColor: isDark ? '#27272a' : '#e2e8f0',
                    }}
                >
                    {/* Pill Pemilih Hari */}
                    <Box
                        sx={{
                            p: 1.5,
                            borderBottom: '1px solid',
                            borderColor: isDark ? '#27272a' : '#e2e8f0',
                            display: 'flex',
                            gap: 1,
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            bgcolor: isDark ? '#1f1f23' : '#f8fafc',
                        }}
                    >
                        {ALL_DAYS.map((day) => {
                            const active = day === selectedDay;
                            const isToday = day === todayDayName;
                            return (
                                <Chip
                                    key={day}
                                    label={isToday ? `${day} (Hari Ini)` : day}
                                    onClick={() => setSelectedDay(day)}
                                    color={active ? 'primary' : 'default'}
                                    variant={active ? 'filled' : 'outlined'}
                                    sx={{ fontWeight: 700, cursor: 'pointer' }}
                                />
                            );
                        })}
                    </Box>

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow sx={{ bgcolor: isDark ? '#27272a' : '#f8fafc' }}>
                                    <TableCell sx={{ fontWeight: 700, width: { xs: 110, sm: 150 }, textAlign: 'center' }}>
                                        Jam
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Pembelajaran Hari {selectedDay}
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {dailyScheduleSlots.map((slot) => (
                                    <TableRow key={slot.id}>
                                        <TableCell
                                            align="center"
                                            sx={{
                                                fontWeight: 600,
                                                color: 'text.secondary',
                                                whiteSpace: 'nowrap',
                                                verticalAlign: 'middle',
                                            }}
                                        >
                                            {slot.timeRange}
                                        </TableCell>
                                        <TableCell sx={{ py: 1.25 }}>
                                            {!slot.lesson ? (
                                                <Typography variant="body2" color="text.disabled">
                                                    —
                                                </Typography>
                                            ) : slot.lesson.isSpecial ? (
                                                <Box
                                                    sx={{
                                                        px: 2,
                                                        py: 1.25,
                                                        borderRadius: 2,
                                                        bgcolor: slot.lesson.specialBg || (isDark ? '#27272a' : '#fef3c7'),
                                                        border: '1px solid',
                                                        borderColor: slot.lesson.specialBorder || (isDark ? '#3f3f46' : '#fde68a'),
                                                        color: slot.lesson.specialText || (isDark ? '#fde68a' : '#92400e'),
                                                    }}
                                                >
                                                    <Typography variant="body2" sx={{ fontWeight: 800 }}>
                                                        {slot.lesson.subjectName}
                                                    </Typography>
                                                    {(slot.lesson.teacherName ||
                                                        (slot.lesson.subjectName.toUpperCase().includes('EKSTRA') &&
                                                            myExtras.length > 0)) && (
                                                        <Typography variant="caption" sx={{ display: 'block', mt: 0.25, opacity: 0.9 }}>
                                                            {[
                                                                slot.lesson.teacherName,
                                                                slot.lesson.subjectName.toUpperCase().includes('EKSTRA') &&
                                                                myExtras.length > 0
                                                                    ? `Ekstra Diikuti: ${myExtras
                                                                          .map((e) => `${e.nama_ekstra}${e.coaches.length ? ` (${e.coaches.join(', ')})` : ''}`)
                                                                          .join(', ')}`
                                                                    : null,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(' • ')}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            ) : (
                                                <Box
                                                    sx={{
                                                        p: { xs: 1.5, sm: 2 },
                                                        borderRadius: 2.5,
                                                        bgcolor: isDark ? 'rgba(37, 99, 235, 0.12)' : '#f0f7ff',
                                                        border: '1px solid',
                                                        borderColor: isDark ? 'rgba(59, 130, 246, 0.35)' : '#bfdbfe',
                                                    }}
                                                >
                                                    <Stack
                                                        direction="row"
                                                        sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}
                                                    >
                                                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                                                            <Chip
                                                                label={slot.lesson.category === 'KEJURUAN' ? 'KEJURUAN' : 'KBM'}
                                                                size="small"
                                                                sx={{
                                                                    bgcolor: '#0284c7',
                                                                    color: '#ffffff',
                                                                    fontWeight: 800,
                                                                    fontSize: '11px',
                                                                    height: 22,
                                                                }}
                                                            />
                                                            <Chip
                                                                label={slot.lesson.className}
                                                                size="small"
                                                                variant="outlined"
                                                                sx={{
                                                                    fontWeight: 700,
                                                                    fontSize: '11px',
                                                                    height: 22,
                                                                    bgcolor: isDark ? '#18181b' : '#ffffff',
                                                                }}
                                                            />
                                                        </Stack>
                                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                                                            {slot.lesson.jpCount} JP
                                                        </Typography>
                                                    </Stack>

                                                    <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.75 }}>
                                                        {slot.lesson.subjectName}
                                                    </Typography>

                                                    <Stack
                                                        direction={{ xs: 'column', sm: 'row' }}
                                                        spacing={{ xs: 0.5, sm: 2 }}
                                                        sx={{ color: 'text.secondary', alignItems: { sm: 'center' } }}
                                                    >
                                                        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                                                            <PersonIcon sx={{ fontSize: 16 }} />
                                                            <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                                                {slot.lesson.teacherName}
                                                            </Typography>
                                                        </Stack>
                                                        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                                                            <LocationOnOutlinedIcon sx={{ fontSize: 16 }} />
                                                            <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                                                Ruang {slot.lesson.className}
                                                                {slot.lesson.floor != null ? ` • Lantai ${slot.lesson.floor}` : ''}
                                                            </Typography>
                                                        </Stack>
                                                    </Stack>
                                                </Box>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            )}
        </Box>
    );
};

export default StudentScheduleView;
