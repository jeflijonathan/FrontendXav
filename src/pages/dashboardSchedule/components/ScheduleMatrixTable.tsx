import React, { useState, useMemo } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    Checkbox,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    MenuItem,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { useScheduleStore, sortClassesByGradeAndName } from '../store/useScheduleStore';
import { useSchedulePermissions } from '../utils/permissions';
import type {
    ClassColumn,
    DragPayload,
    ScheduleCell,
    ScheduleRow,
} from '../types';

const ScheduleMatrixTable: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const { canEditSchedule } = useSchedulePermissions();

    const {
        rows,
        classes,
        teachers,
        conflicts,
        selectedDayFilter,
        selectedGradeFilter,
        selectedClassFilter,
        searchQuery,
        setCellTeacher,
        setBatchCellTeacher,
        swapCells,
        applySpecialActivityToRow,
        setClassExtraActivity,
        categoryExtras,
        effectiveWeekAllocations,
        draggedItem,
        setDraggedItem,
    } = useScheduleStore();

    // Dialog state for editing a cell
    const [selectedCellTarget, setSelectedCellTarget] = useState<{
        rowId: string;
        day: string;
        jp: number | string;
        timeRange: string;
        className: string;
        currentCode: number | null;
    } | null>(null);

    const [selectedTeacherCode, setSelectedTeacherCode] = useState<number | ''>('');
    const [selectedSubjectCode, setSelectedSubjectCode] = useState<string>('');
    const [showAllTeachers, setShowAllTeachers] = useState(false);
    const [fillDown, setFillDown] = useState(false);
    const [fillDownCount, setFillDownCount] = useState(1);

    // Filter daftar guru sesuai tingkat kelas & jurusan pada slot yang sedang diedit
    const filteredTeachersForSlot = useMemo(() => {
        if (!selectedCellTarget || showAllTeachers) return teachers;

        const targetClassName = selectedCellTarget.className.trim().toUpperCase();
        const targetClassObj = classes.find((c) => c.name.trim().toUpperCase() === targetClassName);

        const normGrade = (val?: string | null): string => {
            const raw = (val || '').trim().toUpperCase().replace(/KELAS/g, '').trim();
            const first = raw.split(/\s+/)[0] || '';
            if (first === '10' || first === 'X') return 'X';
            if (first === '11' || first === 'XI') return 'XI';
            if (first === '12' || first === 'XII') return 'XII';
            return first;
        };

        const genericMajors = new Set(['GENERAL (ALL MAJORS)', 'UMUM', 'SEMUA', 'ALL', 'ALL MAJORS']);
        const stopWords = new Set(['DAN', 'DI', 'KE', 'DARI', 'YANG', 'OF', 'AND', '&', '-']);

        const getMajorTokens = (text?: string | null): Set<string> => {
            const norm = (text || '').trim().toUpperCase();
            const tokens = new Set<string>();
            if (!norm) return tokens;
            tokens.add(norm);
            const words = norm.replace(/[()]/g, ' ').split(/\s+/).filter((w) => w && !stopWords.has(w));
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

        const classGrade = normGrade(targetClassObj?.grade || targetClassName);
        const extractedMajor = targetClassName.split(/\s+/).slice(1).join(' ');
        const classTokens = new Set<string>([
            ...getMajorTokens(targetClassObj?.major),
            ...getMajorTokens(extractedMajor),
        ]);

        const majorsMatch = (allocMajors: string[]): boolean => {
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

        const isSubjectEligibleByAlloc = (subjCode?: string, subjName?: string): boolean => {
            if (!effectiveWeekAllocations || effectiveWeekAllocations.length === 0) return true;
            const matchingAllocs = effectiveWeekAllocations.filter((alloc: any) => {
                const codeMatch =
                    alloc?.code_subject &&
                    subjCode &&
                    String(alloc.code_subject).trim().toUpperCase() === subjCode.trim().toUpperCase();
                const nameMatch =
                    alloc?.subject_name &&
                    subjName &&
                    String(alloc.subject_name).trim().toLowerCase() === subjName.trim().toLowerCase();
                return codeMatch || nameMatch;
            });
            if (matchingAllocs.length === 0) return false;

            return matchingAllocs.some((alloc: any) => {
                const allocKelasRaw = String(alloc?.kelas || alloc?.subject?.kelas || '').trim().toUpperCase();
                if (allocKelasRaw && allocKelasRaw !== 'SEMUA') {
                    const allocGrade = normGrade(allocKelasRaw);
                    if (classGrade && allocGrade && allocGrade !== classGrade) return false;
                }
                const allocMajors: string[] = [];
                if (Array.isArray(alloc?.major_names)) {
                    alloc.major_names.forEach((m: any) => {
                        const n = String(m || '').trim().toUpperCase();
                        if (n && !genericMajors.has(n)) allocMajors.push(n);
                    });
                }
                if (allocMajors.length === 0 && Array.isArray(alloc?.majors)) {
                    alloc.majors.forEach((m: any) => {
                        const n = String(typeof m === 'string' ? m : m?.name || '').trim().toUpperCase();
                        if (n && !genericMajors.has(n)) allocMajors.push(n);
                    });
                }
                if (allocMajors.length === 0 && alloc?.major_name) {
                    String(alloc.major_name)
                        .split(',')
                        .forEach((part) => {
                            const n = part.trim().toUpperCase();
                            if (n && !genericMajors.has(n)) allocMajors.push(n);
                        });
                }
                if (allocMajors.length > 0 && !majorsMatch(allocMajors)) return false;
                return true;
            });
        };

        const filtered = teachers.filter((t) => {
            // Selalu tampilkan guru yang sedang terpilih di sel ini agar Select tetap sinkron
            if (selectedTeacherCode !== '' && t.code === Number(selectedTeacherCode)) return true;

            const subjectsToCheck =
                t.subjects && t.subjects.length > 0
                    ? t.subjects
                    : [{ subjectCode: t.subjectCode, subjectName: t.subjectName, assignedClassNames: t.assignedClassNames }];

            return subjectsToCheck.some((s: any) => {
                const allocOk = isSubjectEligibleByAlloc(s.subjectCode, s.subjectName);
                if (!allocOk) return false;
                if (Array.isArray(s.assignedClassNames) && s.assignedClassNames.length > 0) {
                    return s.assignedClassNames.some((cn: string) => {
                        const clean = cn.trim().toUpperCase();
                        return clean === targetClassName || clean.includes(targetClassName) || targetClassName.includes(clean);
                    });
                }
                return true;
            });
        });

        // Urutkan guru yang eksplisit ditugaskan di kelas ini di bagian atas
        return [...filtered].sort((a, b) => {
            const aAssigned = a.assignedClassNames?.some((c) => c.trim().toUpperCase() === targetClassName) ? 1 : 0;
            const bAssigned = b.assignedClassNames?.some((c) => c.trim().toUpperCase() === targetClassName) ? 1 : 0;
            if (bAssigned !== aAssigned) return bAssigned - aAssigned;
            return a.name.localeCompare(b.name);
        });
    }, [selectedCellTarget, showAllTeachers, teachers, classes, effectiveWeekAllocations, selectedTeacherCode]);

    // Calculate JP usage for a given teacher + subject in the active target class
    const getJpUsage = useMemo(() => {
        return (teacherCode: number, subjectCode?: string, targetClassName?: string) => {
            let used = 0;
            rows.forEach((row) => {
                if (row.specialActivity) return;
                Object.entries(row.classCells).forEach(([className, cell]) => {
                    if (targetClassName && className !== targetClassName) return;
                    if (cell.teacherCode === teacherCode) {
                        if (subjectCode) {
                            if (cell.subjectCode === subjectCode) used++;
                        } else {
                            used++;
                        }
                    }
                });
            });
            return used;
        };
    }, [rows]);

    // Get the selected teacher's subject options and JP info
    const selectedTeacher = selectedTeacherCode !== '' ? teachers.find((t) => t.code === Number(selectedTeacherCode)) : null;
    const selectedSubjects = selectedTeacher?.subjects || [];
    const selectedSubject = selectedSubjects.find((s) => s.subjectCode === selectedSubjectCode) || null;

    const jpUsedForSubject = selectedTeacher && selectedSubject
        ? getJpUsage(selectedTeacher.code, selectedSubject.subjectCode, selectedCellTarget?.className)
        : 0;
    const jpTargetForSubject = Math.round(Number(selectedSubject?.targetJp) || 0);
    const jpRemainingForSubject = Math.max(0, jpTargetForSubject - jpUsedForSubject);
    const isJpFulfilled = jpTargetForSubject > 0 && jpUsedForSubject === jpTargetForSubject;
    const isJpExceeded = jpTargetForSubject > 0 && jpUsedForSubject > jpTargetForSubject;

    // Get KBM rows after current row for fill-down calculation
    const getKbmRowsAfter = (rowId: string, _className?: string): ScheduleRow[] => {
        const currentIndex = rows.findIndex((r) => r.id === rowId);
        if (currentIndex < 0) return [];
        const currentRow = rows[currentIndex];
        const result: ScheduleRow[] = [];
        for (let i = currentIndex + 1; i < rows.length; i++) {
            const r = rows[i];
            if (r.day !== currentRow.day) break; // hanya dalam hari yang sama
            if (r.specialActivity) continue; // skip Istirahat, Upacara, etc
            result.push(r);
        }
        return result;
    };

    const availableFillDownRows = selectedCellTarget
        ? getKbmRowsAfter(selectedCellTarget.rowId, selectedCellTarget.className)
        : [];

    const classesWithSubjects = useMemo(() => {
        const set = new Set<string>();
        rows.forEach((row) => {
            if (row.specialActivity) return;
            Object.entries(row.classCells || {}).forEach(([clsName, cell]) => {
                if (cell && cell.teacherCode) {
                    set.add(clsName);
                }
            });
        });
        return set;
    }, [rows]);

    // Filtered and properly sorted classes according to selected room/class or grade
    // Mengurutkan secara konsisten: Kelas X (10) -> Kelas XI (11) -> Kelas XII (12), lalu menurut Jurusan/Nama
    const filteredClasses = useMemo(() => {
        return classes
            .filter((c) => {
                if (selectedClassFilter && selectedClassFilter !== 'Semua') {
                    return c.name === selectedClassFilter || c.id === selectedClassFilter;
                }
                const matchesGrade = selectedGradeFilter === 'Semua' || c.grade === selectedGradeFilter;
                if (!matchesGrade) return false;
                if (!canEditSchedule && classesWithSubjects.size > 0) {
                    return classesWithSubjects.has(c.name);
                }
                return true;
            })
            .sort(sortClassesByGradeAndName);
    }, [classes, selectedClassFilter, selectedGradeFilter, classesWithSubjects, canEditSchedule]);

    // Filtered rows according to selected day
    const filteredRows = rows.filter((r) => {
        if (selectedDayFilter === 'Semua') return true;
        return r.day === selectedDayFilter;
    });

    // Check if a teacher code is conflicted in a particular row
    const isTeacherConflictedInRow = (
        day: string,
        jp: number | string,
        teacherCode: number | null
    ): boolean => {
        if (!teacherCode) return false;
        return conflicts.some(
            (c) => c.day === day && c.jp === jp && c.teacherCode === teacherCode
        );
    };

    // Open cell editor
    const handleCellClick = (
        row: ScheduleRow,
        className: string,
        cell: ScheduleCell
    ) => {
        if (!canEditSchedule) return;
        setSelectedCellTarget({
            rowId: row.id,
            day: row.day,
            jp: row.jp,
            timeRange: row.timeRange,
            className,
            currentCode: cell.teacherCode,
        });
        const currentTeacher = teachers.find((t) => t.code === cell.teacherCode);
        setSelectedTeacherCode(cell.teacherCode || '');
        setSelectedSubjectCode(
            cell.subjectCode || currentTeacher?.subjects?.[0]?.subjectCode || ''
        );
        setFillDown(false);
        setFillDownCount(1);
    };

    // Save cell change
    const handleSaveCell = () => {
        if (selectedCellTarget) {
            const teacherCode = selectedTeacherCode === '' ? null : Number(selectedTeacherCode);
            if (fillDown && teacherCode && availableFillDownRows.length > 0) {
                const countToFill = Math.min(fillDownCount, availableFillDownRows.length);
                const targetRowIds = [
                    selectedCellTarget.rowId,
                    ...availableFillDownRows.slice(0, countToFill).map((r) => r.id),
                ];
                setBatchCellTeacher(
                    targetRowIds,
                    selectedCellTarget.className,
                    teacherCode,
                    selectedSubjectCode
                );
            } else {
                setCellTeacher(
                    selectedCellTarget.rowId,
                    selectedCellTarget.className,
                    teacherCode,
                    selectedSubjectCode
                );
            }
            setSelectedCellTarget(null);
        }
    };

    // Direct scroll to teacher in bottom table
    const handleDirectToTeacher = (code: number) => {
        setSelectedCellTarget(null);
        const el = document.getElementById(`teacher-row-${code}`);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.classList.add('bg-amber-100');
            setTimeout(() => {
                el.classList.remove('bg-amber-100');
            }, 2500);
        } else {
            const tableEl = document.getElementById('daftar-guru-section');
            if (tableEl) tableEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    // Drag and Drop handlers
    const handleCellDragStart = (
        e: React.DragEvent,
        rowId: string,
        className: string,
        cell: ScheduleCell
    ) => {
        if (!cell.teacherCode) return;
        const payload: DragPayload = {
            type: 'SCHEDULE_CELL',
            teacherCode: cell.teacherCode,
            fromRowId: rowId,
            fromClassName: className,
        };
        e.dataTransfer.setData('text/plain', JSON.stringify(payload));
        e.dataTransfer.effectAllowed = 'copyMove';
        setDraggedItem(payload);
    };

    const handleCellDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleCellDrop = (
        e: React.DragEvent,
        targetRowId: string,
        targetClassName: string
    ) => {
        e.preventDefault();
        try {
            const raw = e.dataTransfer.getData('text/plain');
            const data: DragPayload = raw ? JSON.parse(raw) : draggedItem;

            if (!data) return;

            if (data.type === 'TEACHER_ITEM' && data.teacherCode) {
                setCellTeacher(targetRowId, targetClassName, data.teacherCode);
            } else if (
                data.type === 'SCHEDULE_CELL' &&
                data.fromRowId &&
                data.fromClassName
            ) {
                swapCells(
                    data.fromRowId,
                    data.fromClassName,
                    targetRowId,
                    targetClassName
                );
            } else if (data.type === 'SPECIAL_ACTIVITY' && data.activityType) {
                applySpecialActivityToRow(
                    targetRowId,
                    data.activityType,
                    data.activityTitle || data.activityType
                );
            }
        } catch (err) {
            console.error('Failed to parse dropped data', err);
        } finally {
            setDraggedItem(null);
        }
    };

    const handleRowDrop = (e: React.DragEvent, targetRowId: string) => {
        e.preventDefault();
        try {
            const raw = e.dataTransfer.getData('text/plain');
            const data: DragPayload = raw ? JSON.parse(raw) : draggedItem;
            if (data && data.type === 'SPECIAL_ACTIVITY' && data.activityType) {
                applySpecialActivityToRow(
                    targetRowId,
                    data.activityType,
                    data.activityTitle || data.activityType
                );
            }
        } catch (err) {
            console.error('Drop on row failed', err);
        } finally {
            setDraggedItem(null);
        }
    };

    // Calculate grouping by Grade for the top table header
    const gradeGroups = useMemo(() => {
        const groups: { grade: string; count: number; classes: ClassColumn[] }[] = [];
        ['X', 'XI', 'XII'].forEach((g) => {
            const cls = filteredClasses.filter((c) => {
                const k = (c.grade || '').toUpperCase().trim();
                const n = (c.name || '').toUpperCase().trim();
                if (g === 'XII') return k === 'XII' || k === '12' || n.startsWith('12 ') || n.startsWith('12-') || n.startsWith('XII ') || n.startsWith('XII-') || n === '12' || n === 'XII';
                if (g === 'XI') return k === 'XI' || k === '11' || n.startsWith('11 ') || n.startsWith('11-') || n.startsWith('XI ') || n.startsWith('XI-') || n === '11' || n === 'XI';
                if (g === 'X') return k === 'X' || k === '10' || n.startsWith('10 ') || n.startsWith('10-') || n.startsWith('X ') || n.startsWith('X-') || n === '10' || n === 'X';
                return false;
            });
            if (cls.length > 0) {
                groups.push({ grade: `KELAS ${g}`, count: cls.length, classes: cls });
            }
        });
        return groups;
    }, [filteredClasses]);

    return (
        <Card
            elevation={0}
            sx={{
                borderRadius: 3,
                border: isDark ? '1px solid #27272a' : '1px solid #cbd5e1',
                overflow: 'hidden',
                bgcolor: isDark ? '#141416' : '#ffffff',
                mb: 4,
                boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            }}
        >
            {/* Header Document Bar */}
            <Box
                sx={{
                    p: 2,
                    bgcolor: isDark ? '#18181b' : '#f8fafc',
                    borderBottom: isDark ? '2px solid #27272a' : '2px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                <Box>
                    <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 800, color: isDark ? '#f4f4f5' : '#0f172a', letterSpacing: 0.5 }}
                    >
                        TABEL MATRIKS JADWAL PELAJARAN (LAMPIRAN 3)
                    </Typography>
                    <Typography variant="caption" sx={{ color: isDark ? '#a1a1aa' : '#64748b' }}>
                        SMK XAVERIUS PALEMBANG • Angka pada sel adalah Nomor Kode Guru Pengajar
                    </Typography>
                </Box>
                <Chip
                    size="small"
                    label={`${filteredRows.length} Slot Waktu • ${filteredClasses.length} Kelas Aktif`}
                    sx={{ bgcolor: isDark ? '#27272a' : '#e2e8f0', color: isDark ? '#e4e4e7' : '#0f172a', fontWeight: 700 }}
                />
            </Box>

            <TableContainer sx={{ maxHeight: '78vh', overflowX: 'auto', bgcolor: isDark ? '#141416' : '#ffffff' }}>
                <Table stickyHeader size="small" sx={{ minWidth: 1050, bgcolor: isDark ? '#141416' : '#ffffff' }}>
                    {/* Multi-tiered Table Head */}
                    <TableHead>
                        {/* Tier 1: Top Grouping */}
                        <TableRow>
                            <TableCell
                                rowSpan={2}
                                sx={{
                                    bgcolor: '#1e293b',
                                    color: '#ffffff',
                                    fontWeight: 800,
                                    fontSize: '12px',
                                    textAlign: 'center',
                                    borderRight: '1px solid #334155',
                                    width: 80,
                                    minWidth: 80,
                                    maxWidth: 80,
                                    boxSizing: 'border-box',
                                    position: 'sticky',
                                    left: 0,
                                    zIndex: 4,
                                }}
                            >
                                HARI
                            </TableCell>
                            <TableCell
                                rowSpan={2}
                                sx={{
                                    bgcolor: '#1e293b',
                                    color: '#ffffff',
                                    fontWeight: 800,
                                    fontSize: '11px',
                                    textAlign: 'center',
                                    borderRight: '1px solid #334155',
                                    width: 56,
                                    minWidth: 56,
                                    maxWidth: 56,
                                    boxSizing: 'border-box',
                                    position: 'sticky',
                                    left: 80,
                                    zIndex: 4,
                                }}
                            >
                                JAM KE
                            </TableCell>
                            <TableCell
                                rowSpan={2}
                                sx={{
                                    bgcolor: '#1e293b',
                                    color: '#ffffff',
                                    fontWeight: 800,
                                    fontSize: '11px',
                                    textAlign: 'center',
                                    borderRight: '2px solid #334155',
                                    width: 112,
                                    minWidth: 112,
                                    maxWidth: 112,
                                    boxSizing: 'border-box',
                                    position: 'sticky',
                                    left: 136,
                                    zIndex: 4,
                                }}
                            >
                                WAKTU
                            </TableCell>

                            {/* Class Category Spans */}
                            {gradeGroups.map((group) => (
                                <TableCell
                                    key={group.grade}
                                    colSpan={group.count}
                                    sx={{
                                        bgcolor:
                                            group.grade.includes('X ')
                                                ? '#334155'
                                                : group.grade.includes('XI ')
                                                ? '#1e293b'
                                                : '#0f172a',
                                        color: '#ffffff',
                                        fontWeight: 800,
                                        fontSize: '12px',
                                        textAlign: 'center',
                                        letterSpacing: 1,
                                        borderRight: '2px solid #475569',
                                        py: 0.75,
                                    }}
                                >
                                    {group.grade}
                                </TableCell>
                            ))}
                        </TableRow>

                        {/* Tier 2: Sub-columns for Classes */}
                        <TableRow>
                            {filteredClasses.map((cls) => {
                                const classConflictsCount = conflicts.filter((c) =>
                                    c.conflictedClasses.includes(cls.name)
                                ).length;
                                return (
                                    <TableCell
                                        key={cls.id || cls.name}
                                        sx={{
                                            bgcolor: isDark ? '#1e1e24' : '#f1f5f9',
                                            color: isDark ? '#f4f4f5' : '#0f172a',
                                            fontWeight: 800,
                                            fontSize: '11px',
                                            textAlign: 'center',
                                            borderRight: isDark ? '1px solid #27272a' : '1px solid #cbd5e1',
                                            borderBottom: isDark ? '1px solid #27272a' : undefined,
                                            py: 1,
                                            width: `${100 / (filteredClasses.length + 3)}%`,
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 0.75 }}>
                                            <Tooltip title={cls.major || cls.name}>
                                                <span>{cls.name}</span>
                                            </Tooltip>
                                            {classConflictsCount > 0 && (
                                                <Tooltip title={`${classConflictsCount} jadwal bentrok di ${cls.name}`}>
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
                                                            boxShadow: '0 1px 3px rgba(239, 68, 68, 0.4)',
                                                        }}
                                                    >
                                                        {classConflictsCount}
                                                    </Box>
                                                </Tooltip>
                                            )}
                                        </Box>
                                    </TableCell>
                                );
                            })}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {filteredRows.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={filteredClasses.length + 3}
                                    sx={{ py: 6, textAlign: 'center' }}
                                >
                                    <Box
                                        sx={{
                                            maxWidth: 480,
                                            mx: 'auto',
                                            p: 3,
                                            bgcolor: isDark ? '#18181b' : '#f8fafc',
                                            borderRadius: 3,
                                            border: isDark ? '1px dashed #3f3f46' : '1px dashed #cbd5e1',
                                        }}
                                    >
                                        <Typography
                                            variant="subtitle1"
                                            sx={{ fontWeight: 800, color: isDark ? '#f4f4f5' : '#334155', mb: 0.5 }}
                                        >
                                            Belum Ada Slot Waktu pada Roster Jam Belajar
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            sx={{ color: isDark ? '#a1a1aa' : '#64748b', fontSize: '13px' }}
                                        >
                                            Struktur baris tabel jadwal pelajaran mengikuti konfigurasi Roster Jam Belajar. Silakan atur slot jam KBM pada menu <strong>Jam & JP (Roster Jam Belajar)</strong> terlebih dahulu.
                                        </Typography>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredRows.map((row, index) => {
                            const isNewDay =
                                index === 0 || filteredRows[index - 1].day !== row.day;
                            const sameDayRows = filteredRows.filter(
                                (r) => r.day === row.day
                            );

                            // Check if this row is EKSTRA type
                            const isEkstra = Boolean(
                                row.specialActivity && (
                                    row.specialActivity.activityType.toString().includes('EKSTRA') ||
                                    row.specialActivity.activityType === 'PRAMUKA' ||
                                    row.specialActivity.title.toUpperCase().includes('EKSTRA')
                                )
                            );

                            // Calculate visual row span (EKSTRA rows take 2 visual rows due to merged label)
                            const ekstraCountInDay = sameDayRows.filter((r) =>
                                r.specialActivity && (
                                    r.specialActivity.activityType.toString().includes('EKSTRA') ||
                                    r.specialActivity.activityType === 'PRAMUKA' ||
                                    (r.specialActivity.title || '').toUpperCase().includes('EKSTRA')
                                )
                            ).length;
                            const visualRowSpan = sameDayRows.length + ekstraCountInDay;

                            // ========== EKSTRA: 2 visual rows (merged label + per-class Select) ==========
                            if (isEkstra) {
                                return (
                                    <React.Fragment key={row.id}>
                                        {/* Row 1: Merged EKSTRA banner */}
                                        <TableRow>
                                            {isNewDay && (
                                                <TableCell
                                                    rowSpan={visualRowSpan}
                                                    sx={{
                                                        bgcolor: isDark ? '#18181b' : '#f8fafc',
                                                        color: isDark ? '#f4f4f5' : '#0f172a',
                                                        fontWeight: 800,
                                                        fontSize: '13px',
                                                        textAlign: 'center',
                                                        verticalAlign: 'middle',
                                                        borderRight: isDark ? '1px solid #27272a' : '1px solid #cbd5e1',
                                                        letterSpacing: 1,
                                                        width: 80,
                                                        minWidth: 80,
                                                        maxWidth: 80,
                                                        boxSizing: 'border-box',
                                                        position: 'sticky',
                                                        left: 0,
                                                        zIndex: 2,
                                                    }}
                                                >
                                                    {row.day.toUpperCase()}
                                                </TableCell>
                                            )}
                                            <TableCell
                                                rowSpan={2}
                                                sx={{
                                                    textAlign: 'center',
                                                    fontWeight: 700,
                                                    fontSize: '12px',
                                                    color: isDark ? '#86efac' : '#64748b',
                                                    borderRight: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                                    bgcolor: isDark ? '#142a1d' : '#f0fdf4',
                                                    verticalAlign: 'middle',
                                                    width: 56,
                                                    minWidth: 56,
                                                    maxWidth: 56,
                                                    boxSizing: 'border-box',
                                                    position: 'sticky',
                                                    left: 80,
                                                    zIndex: 2,
                                                }}
                                            >
                                                {row.jp}
                                            </TableCell>
                                            <TableCell
                                                rowSpan={2}
                                                sx={{
                                                    textAlign: 'center',
                                                    fontSize: '11px',
                                                    fontFamily: 'monospace',
                                                    fontWeight: 600,
                                                    color: isDark ? '#86efac' : '#475569',
                                                    borderRight: isDark ? '2px solid #27272a' : '2px solid #cbd5e1',
                                                    whiteSpace: 'nowrap',
                                                    bgcolor: isDark ? '#142a1d' : '#f0fdf4',
                                                    verticalAlign: 'middle',
                                                    width: 112,
                                                    minWidth: 112,
                                                    maxWidth: 112,
                                                    boxSizing: 'border-box',
                                                    position: 'sticky',
                                                    left: 136,
                                                    zIndex: 2,
                                                }}
                                            >
                                                {row.timeRange}
                                            </TableCell>
                                            <TableCell
                                                colSpan={filteredClasses.length}
                                                sx={{
                                                    bgcolor: isDark ? 'rgba(22, 101, 52, 0.45)' : '#dcfce7',
                                                    color: isDark ? '#86efac' : '#166534',
                                                    fontWeight: 800,
                                                    textAlign: 'center',
                                                    py: 0.6,
                                                    letterSpacing: 1.5,
                                                    fontSize: '12px',
                                                    borderBottom: isDark ? '1px solid rgba(22, 101, 52, 0.6)' : '1px solid #bbf7d0',
                                                }}
                                            >
                                                EKSTRA
                                            </TableCell>
                                        </TableRow>
                                        {/* Row 2: Per-class Select dropdowns */}
                                        <TableRow sx={{ borderBottom: isDark ? '1px solid #27272a' : '1px solid #e2e8f0' }}>
                                            {filteredClasses.map((cls) => {
                                                const allCats = categoryExtras.length > 0
                                                    ? categoryExtras
                                                    : [
                                                          { id_category_extra: '1', name: 'Pramuka', status: true },
                                                          { id_category_extra: '2', name: 'PMR', status: true },
                                                          { id_category_extra: '3', name: 'Paskibra', status: true },
                                                          { id_category_extra: '4', name: 'Futsal / Olahraga', status: true },
                                                          { id_category_extra: '5', name: 'Seni Tari & Musik', status: true },
                                                          { id_category_extra: '6', name: 'Rohani / Katolik', status: true },
                                                      ];
                                                const activeCats = allCats.filter((cat) => cat.status !== false);
                                                const activeOptions = activeCats.map((cat) => cat.name);
                                                const rawVal = row.classExtraActivities?.[cls.name] !== undefined
                                                    ? row.classExtraActivities[cls.name]
                                                    : (cls.id && row.classExtraActivities?.[cls.id] !== undefined
                                                        ? row.classExtraActivities[cls.id]
                                                        : undefined);
                                                const currentExtra = rawVal !== undefined
                                                    ? rawVal
                                                    : (row.specialActivity?.subtitle ?? (activeOptions.length > 0 ? activeOptions[0] : ''));
                                                const isSelectedEmpty = currentExtra === '';
                                                const selectValue = (isSelectedEmpty || activeOptions.includes(currentExtra))
                                                    ? currentExtra
                                                    : (activeOptions[0] || '');
                                                const isMatchingSearch =
                                                    searchQuery.trim() !== '' &&
                                                    ((currentExtra && currentExtra.toLowerCase().includes(searchQuery.toLowerCase())) ||
                                                     'ekstra'.includes(searchQuery.toLowerCase()));
                                                return (
                                                    <TableCell
                                                        key={cls.id || cls.name}
                                                        sx={{
                                                            bgcolor: isDark
                                                                ? (isMatchingSearch ? 'rgba(234, 179, 8, 0.25)' : (isSelectedEmpty ? '#18181b' : 'rgba(22, 101, 52, 0.15)'))
                                                                : (isMatchingSearch ? '#fef08a' : (isSelectedEmpty ? '#f8fafc' : '#f0fdf4')),
                                                            border: isDark ? '1px solid #27272a' : (isSelectedEmpty ? '1px solid #e2e8f0' : '1px solid #bbf7d0'),
                                                            textAlign: 'center',
                                                            p: 0.5,
                                                            verticalAlign: 'middle',
                                                        }}
                                                    >
                                                        <Select
                                                            size="small"
                                                            displayEmpty
                                                            value={selectValue}
                                                            onChange={(e) => {
                                                                setClassExtraActivity(row.id, cls.name, e.target.value as string);
                                                            }}
                                                            sx={{
                                                                height: 28,
                                                                fontSize: '11px',
                                                                fontWeight: isSelectedEmpty ? 500 : 700,
                                                                fontStyle: isSelectedEmpty ? 'italic' : 'normal',
                                                                color: isSelectedEmpty
                                                                    ? (isDark ? '#a1a1aa' : '#64748b')
                                                                    : (isDark ? '#86efac' : '#15803d'),
                                                                bgcolor: isDark ? '#27272a' : '#ffffff',
                                                                borderRadius: 1,
                                                                minWidth: 100,
                                                                '& .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: isDark
                                                                        ? (isSelectedEmpty ? '#3f3f46' : '#166534')
                                                                        : (isSelectedEmpty ? '#cbd5e1' : '#86efac'),
                                                                },
                                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: isDark ? '#22c55e' : '#22c55e',
                                                                },
                                                                '& .MuiSelect-select': {
                                                                    py: '4px',
                                                                    px: 1,
                                                                },
                                                            }}
                                                        >
                                                            <MenuItem value="" sx={{ fontSize: '12px', fontStyle: 'italic', color: isDark ? '#a1a1aa' : '#64748b' }}>
                                                                <em>- Kosong -</em>
                                                            </MenuItem>
                                                            {activeOptions.map((opt) => (
                                                                <MenuItem key={opt} value={opt} sx={{ fontSize: '12px' }}>
                                                                    {opt}
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                    </TableCell>
                                                );
                                            })}
                                        </TableRow>
                                    </React.Fragment>
                                );
                            }

                            return (
                                <TableRow
                                    key={row.id}
                                    onDragOver={handleCellDragOver}
                                    onDrop={(e) => handleRowDrop(e, row.id)}
                                    sx={{
                                        '&:hover': { bgcolor: isDark ? '#1e1e24' : '#f8fafc' },
                                        borderBottom: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                    }}
                                >
                                    {/* Hari Column (Rowspan per Day) */}
                                    {isNewDay && (
                                        <TableCell
                                            rowSpan={visualRowSpan}
                                            sx={{
                                                bgcolor: isDark ? '#18181b' : '#f8fafc',
                                                color: isDark ? '#f4f4f5' : '#0f172a',
                                                fontWeight: 800,
                                                fontSize: '13px',
                                                textAlign: 'center',
                                                verticalAlign: 'middle',
                                                borderRight: isDark ? '1px solid #27272a' : '1px solid #cbd5e1',
                                                letterSpacing: 1,
                                                width: 80,
                                                minWidth: 80,
                                                maxWidth: 80,
                                                boxSizing: 'border-box',
                                                position: 'sticky',
                                                left: 0,
                                                zIndex: 2,
                                            }}
                                        >
                                            {row.day.toUpperCase()}
                                        </TableCell>
                                    )}

                                    {/* Jam Ke */}
                                    <TableCell
                                        sx={{
                                            textAlign: 'center',
                                            fontWeight: 700,
                                            fontSize: '12px',
                                            color: isDark
                                                ? (row.jp === 0 || row.jp === '-' ? '#71717a' : '#f4f4f5')
                                                : (row.jp === 0 || row.jp === '-' ? '#64748b' : '#1e293b'),
                                            borderRight: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                            bgcolor: isDark
                                                ? (row.jp === 0 || row.jp === '-' ? '#18181b' : '#141416')
                                                : (row.jp === 0 || row.jp === '-' ? '#f8fafc' : '#ffffff'),
                                            width: 56,
                                            minWidth: 56,
                                            maxWidth: 56,
                                            boxSizing: 'border-box',
                                            position: 'sticky',
                                            left: 80,
                                            zIndex: 2,
                                        }}
                                    >
                                        {row.jp}
                                    </TableCell>

                                    {/* Waktu */}
                                    <TableCell
                                        sx={{
                                            textAlign: 'center',
                                            fontSize: '11px',
                                            fontFamily: 'monospace',
                                            fontWeight: 600,
                                            color: isDark ? '#a1a1aa' : '#475569',
                                            borderRight: isDark ? '2px solid #27272a' : '2px solid #cbd5e1',
                                            whiteSpace: 'nowrap',
                                            bgcolor: isDark
                                                ? (row.jp === 0 || row.jp === '-' ? '#18181b' : '#141416')
                                                : (row.jp === 0 || row.jp === '-' ? '#f8fafc' : '#ffffff'),
                                            width: 112,
                                            minWidth: 112,
                                            maxWidth: 112,
                                            boxSizing: 'border-box',
                                            position: 'sticky',
                                            left: 136,
                                            zIndex: 2,
                                        }}
                                    >
                                        {row.timeRange}
                                    </TableCell>

                                    {/* Special Activity or KBM Cells */}
                                    {row.specialActivity ? (
                                        /* ========== Full-span: Istirahat, Upacara, Senam, Literasi ========== */
                                        <TableCell
                                            colSpan={filteredClasses.length}
                                            sx={{
                                                bgcolor: isDark ? 'rgba(234, 179, 8, 0.12)' : row.specialActivity.colorScheme.bg,
                                                color: isDark ? '#fde047' : row.specialActivity.colorScheme.text,
                                                border: `1px dashed ${isDark ? '#eab308' : row.specialActivity.colorScheme.border}`,
                                                textAlign: 'center',
                                                py: 0.8,
                                            }}
                                        >
                                            <Chip
                                                label={row.specialActivity.title}
                                                size="small"
                                                sx={{
                                                    fontWeight: 900,
                                                    letterSpacing: 1,
                                                    fontSize: '11px',
                                                    bgcolor: isDark ? 'rgba(234, 179, 8, 0.2)' : row.specialActivity.colorScheme.bg,
                                                    color: isDark ? '#fde047' : row.specialActivity.colorScheme.text,
                                                    border: `1px solid ${isDark ? '#eab308' : row.specialActivity.colorScheme.border}`,
                                                    height: 24,
                                                }}
                                            />
                                        </TableCell>
                                    ) : (
                                        /* Standard KBM Cells */
                                        filteredClasses.map((cls) => {
                                            const cell = row.classCells[cls.name] || { teacherCode: null };
                                            const hasConflict = isTeacherConflictedInRow(
                                                row.day,
                                                row.jp,
                                                cell.teacherCode
                                            );
                                            const conflictObj = hasConflict ? conflicts.find(
                                                (c) => c.day === row.day && String(c.jp) === String(row.jp) && c.teacherCode === cell.teacherCode
                                            ) : undefined;
                                            const teacher = teachers.find(
                                                (t) => t.code === cell.teacherCode
                                            );

                                            const isMatchingSearch =
                                                searchQuery.trim() !== '' &&
                                                cell.teacherCode &&
                                                (String(cell.teacherCode) === searchQuery.trim() ||
                                                    (teacher?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                                                    (teacher?.subjectName || '').toLowerCase().includes(searchQuery.toLowerCase()));

                                            return (
                                                <TableCell
                                                    key={cls.id || cls.name}
                                                    draggable={canEditSchedule && Boolean(cell.teacherCode)}
                                                    onDragStart={(e) =>
                                                        canEditSchedule && handleCellDragStart(e, row.id, cls.name, cell)
                                                    }
                                                    onDragOver={handleCellDragOver}
                                                    onDrop={(e) => canEditSchedule && handleCellDrop(e, row.id, cls.name)}
                                                    onClick={() => handleCellClick(row, cls.name, cell)}
                                                    sx={{
                                                        textAlign: 'center',
                                                        borderRight: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                                        p: 0.75,
                                                        cursor: canEditSchedule ? 'pointer' : 'default',
                                                        bgcolor: hasConflict
                                                            ? (isDark ? 'rgba(239, 68, 68, 0.25)' : '#fee2e2')
                                                            : isMatchingSearch
                                                            ? (isDark ? 'rgba(234, 179, 8, 0.25)' : '#fef08a')
                                                            : cell.category === 'KEJURUAN'
                                                            ? (isDark ? 'rgba(249, 115, 22, 0.15)' : '#fffbeb')
                                                            : (isDark ? '#141416' : '#ffffff'),
                                                        transition: 'all 0.15s ease',
                                                        '&:hover': {
                                                            bgcolor: hasConflict
                                                                ? (isDark ? 'rgba(239, 68, 68, 0.35)' : '#fecaca')
                                                                : (isDark ? '#1e1e24' : '#f1f5f9'),
                                                            transform: 'scale(1.02)',
                                                            zIndex: 2,
                                                            boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.4)' : '0 2px 4px rgba(0,0,0,0.08)',
                                                        },
                                                    }}
                                                >
                                                    {cell.teacherCode ? (
                                                        <Tooltip
                                                            title={
                                                                <Box sx={{ p: 0.5 }}>
                                                                    <Typography variant="body2" sx={{ fontWeight: 800 }}>
                                                                        #{cell.teacherCode} {teacher?.name || 'Guru'}
                                                                    </Typography>
                                                                    <Typography variant="caption" sx={{ display: 'block', color: '#cbd5e1' }}>
                                                                        Mapel: {teacher?.subjectName || '-'} ({teacher?.category || 'UMUM'})
                                                                    </Typography>
                                                                    <Typography variant="caption" sx={{ display: 'block', color: '#93c5fd', mt: 0.5 }}>
                                                                        💡 {teacher?.recommendedJp || 'Jam Fleksibel'}
                                                                    </Typography>
                                                                    {hasConflict && (
                                                                        <Typography variant="caption" sx={{ color: '#f87171', fontWeight: 700, mt: 0.5, display: 'block' }}>
                                                                            ⚠️ {conflictObj?.conflictReason || 'BENTROK: Mengajar di kelas lain pada jam yang sama!'}
                                                                        </Typography>
                                                                    )}
                                                                </Box>
                                                            }
                                                        >
                                                            <Box
                                                                sx={{
                                                                    display: 'flex',
                                                                    flexDirection: 'column',
                                                                    alignItems: 'flex-start',
                                                                    justifyContent: 'center',
                                                                    gap: 0.35,
                                                                    minWidth: filteredClasses.length > 3 ? 130 : 180,
                                                                    maxWidth: filteredClasses.length === 1 ? '100%' : 190,
                                                                    mx: 'auto',
                                                                    px: 1,
                                                                    py: 0.6,
                                                                    borderRadius: 1.5,
                                                                    border: '1px solid',
                                                                    borderColor: hasConflict
                                                                        ? '#ef4444'
                                                                        : cell.category === 'KEJURUAN'
                                                                        ? (isDark ? 'rgba(249, 115, 22, 0.5)' : '#fdba74')
                                                                        : (isDark ? 'rgba(59, 130, 246, 0.45)' : '#93c5fd'),
                                                                    bgcolor: hasConflict
                                                                        ? (isDark ? 'rgba(239, 68, 68, 0.2)' : '#fef2f2')
                                                                        : cell.category === 'KEJURUAN'
                                                                        ? (isDark ? 'rgba(249, 115, 22, 0.14)' : '#fff7ed')
                                                                        : (isDark ? 'rgba(59, 130, 246, 0.14)' : '#eff6ff'),
                                                                    textAlign: 'left',
                                                                }}
                                                            >
                                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 0.5 }}>
                                                                    <Typography
                                                                        variant="caption"
                                                                        sx={{
                                                                            fontWeight: 800,
                                                                            fontSize: '11px',
                                                                            lineHeight: 1.2,
                                                                            color: hasConflict
                                                                                ? (isDark ? '#fca5a5' : '#b91c1c')
                                                                                : cell.category === 'KEJURUAN'
                                                                                ? (isDark ? '#fdba74' : '#c2410c')
                                                                                : (isDark ? '#93c5fd' : '#1d4ed8'),
                                                                            overflow: 'hidden',
                                                                            textOverflow: 'ellipsis',
                                                                            whiteSpace: 'nowrap',
                                                                        }}
                                                                    >
                                                                        {cell.subjectName || teacher?.subjectName || 'Mata Pelajaran'}
                                                                    </Typography>
                                                                    <Box
                                                                        component="span"
                                                                        sx={{
                                                                            px: 0.5,
                                                                            py: 0.1,
                                                                            borderRadius: 0.75,
                                                                            fontSize: '10px',
                                                                            fontWeight: 800,
                                                                            flexShrink: 0,
                                                                            bgcolor: hasConflict
                                                                                ? '#ef4444'
                                                                                : cell.category === 'KEJURUAN'
                                                                                ? '#f97316'
                                                                                : '#3b82f6',
                                                                            color: '#ffffff',
                                                                        }}
                                                                    >
                                                                        #{cell.teacherCode}
                                                                    </Box>
                                                                </Box>
                                                                <Typography
                                                                    variant="caption"
                                                                    sx={{
                                                                        fontSize: '10.5px',
                                                                        fontWeight: 600,
                                                                        lineHeight: 1.2,
                                                                        color: isDark ? '#e4e4e7' : '#334155',
                                                                        width: '100%',
                                                                        overflow: 'hidden',
                                                                        textOverflow: 'ellipsis',
                                                                        whiteSpace: 'nowrap',
                                                                    }}
                                                                >
                                                                    {teacher?.name || `Guru #${cell.teacherCode}`}
                                                                </Typography>
                                                            </Box>
                                                        </Tooltip>
                                                    ) : (
                                                        <Box
                                                            sx={{
                                                                width: 28,
                                                                height: 28,
                                                                borderRadius: 1,
                                                                border: isDark ? '1px dashed #3f3f46' : '1px dashed #cbd5e1',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: isDark ? '#71717a' : '#94a3b8',
                                                                fontSize: '11px',
                                                                fontWeight: 600,
                                                            }}
                                                        >
                                                            -
                                                        </Box>
                                                    )}
                                                </TableCell>
                                            );
                                        })
                                    )}
                                </TableRow>
                            );
                        })
                    )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Quick Edit Dialog */}
            <Dialog
                open={Boolean(selectedCellTarget)}
                onClose={() => setSelectedCellTarget(null)}
                maxWidth="xs"
                fullWidth
                slotProps={{
                    paper: {
                        sx: {
                            bgcolor: isDark ? '#18181b' : '#ffffff',
                            color: isDark ? '#f4f4f5' : '#0f172a',
                            border: isDark ? '1px solid #27272a' : undefined,
                            borderRadius: 3,
                        },
                    },
                }}
            >
                <DialogTitle sx={{ fontWeight: 800, pb: 1, color: isDark ? '#f4f4f5' : '#0f172a' }}>
                    Input / Ubah Nomor Guru
                </DialogTitle>
                <DialogContent>
                    {selectedCellTarget && (
                        <Box sx={{ pt: 1 }}>
                            <Box sx={{ mb: 2, p: 1.5, bgcolor: isDark ? '#27272a' : '#f8fafc', borderRadius: 2 }}>
                                <Typography variant="caption" sx={{ color: isDark ? '#a1a1aa' : '#64748b', display: 'block' }}>
                                    Target Slot:
                                </Typography>
                                <Typography variant="body2" sx={{ fontWeight: 800, color: isDark ? '#f4f4f5' : '#0f172a' }}>
                                    {selectedCellTarget.day} • Jam Ke-{selectedCellTarget.jp} ({selectedCellTarget.timeRange})
                                </Typography>
                                <Typography variant="caption" sx={{ color: isDark ? '#818cf8' : '#4338ca', fontWeight: 700 }}>
                                    Kelas: {selectedCellTarget.className}
                                </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, gap: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: isDark ? '#f4f4f5' : '#0f172a' }}>
                                    Pilih Guru / Nomor Kode:
                                </Typography>
                                {teachers.length > 0 && (
                                    <Button
                                        size="small"
                                        variant="text"
                                        onClick={() => setShowAllTeachers((prev) => !prev)}
                                        sx={{ py: 0, px: 0.75, minWidth: 0, fontSize: '0.72rem', fontWeight: 700, textTransform: 'none' }}
                                    >
                                        {showAllTeachers
                                            ? `Filter sesuai ${selectedCellTarget.className}`
                                            : `Tampilkan Semua (${teachers.length})`}
                                    </Button>
                                )}
                            </Box>
                            {teachers.length === 0 ? (
                                <Alert severity="warning" sx={{ mb: 2, fontSize: '12px' }}>
                                    ⚠️ Belum ada pengajar yang diinput pada periode ini. Silakan input penugasan mengajar di menu <strong>Pengajaran</strong> terlebih dahulu.
                                </Alert>
                            ) : (
                                <>
                                    {!showAllTeachers && filteredTeachersForSlot.length === 0 && (
                                        <Alert severity="info" sx={{ mb: 1.5, py: 0.25, fontSize: '12px' }}>
                                            Belum ada guru yang cocok dengan alokasi kelas &amp; jurusan <strong>{selectedCellTarget.className}</strong>. Klik <strong>Tampilkan Semua</strong> jika ingin memilih guru lain.
                                        </Alert>
                                    )}
                                    <Select
                                        fullWidth
                                        size="small"
                                        value={selectedTeacherCode}
                                        onChange={(e) => {
                                            const val = e.target.value as any;
                                            setSelectedTeacherCode(val);
                                            if (val !== '') {
                                                const t = teachers.find((item) => item.code === Number(val));
                                                if (t && t.subjects && t.subjects.length > 0) {
                                                    setSelectedSubjectCode(t.subjects[0].subjectCode);
                                                }
                                            }
                                        }}
                                        displayEmpty
                                        sx={{ mb: 2 }}
                                    >
                                        <MenuItem value="">
                                            <em>-- Kosongkan Slot (Tanpa Guru) --</em>
                                        </MenuItem>
                                        {filteredTeachersForSlot.map((t) => {
                                        const isAssignedToThisClass = selectedCellTarget?.className &&
                                            t.assignedClassNames &&
                                            t.assignedClassNames.some((c) =>
                                                c.trim().toUpperCase() === selectedCellTarget.className.trim().toUpperCase()
                                            );
                                        return (
                                            <MenuItem key={t.code} value={t.code}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                                                    <Chip
                                                        size="small"
                                                        label={`#${t.code}`}
                                                        sx={{
                                                            fontWeight: 800,
                                                            bgcolor: t.category === 'KEJURUAN' ? '#ffedd5' : '#e0e7ff',
                                                            color: t.category === 'KEJURUAN' ? '#c2410c' : '#3730a3',
                                                        }}
                                                    />
                                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                        {t.name}
                                                    </Typography>
                                                    {isAssignedToThisClass && (
                                                        <Chip
                                                            size="small"
                                                            label="Mengajar di Kelas Ini"
                                                            color="success"
                                                            variant="outlined"
                                                            sx={{ height: 20, fontSize: '10px', fontWeight: 700 }}
                                                        />
                                                    )}
                                                    <Typography variant="caption" sx={{ ml: 'auto', color: '#64748b' }}>
                                                        {t.subjectCode}
                                                    </Typography>
                                                </Box>
                                            </MenuItem>
                                        );
                                    })}
                                    </Select>
                                </>
                            )}

                            {/* Pilihan Mata Pelajaran Pengajaran */}
                            {selectedTeacher && selectedSubjects.length > 0 && (
                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                                        Pilih Mata Pelajaran:
                                    </Typography>
                                    <Select
                                        fullWidth
                                        size="small"
                                        value={selectedSubjectCode}
                                        onChange={(e) => setSelectedSubjectCode(e.target.value)}
                                    >
                                        {selectedSubjects.map((s) => (
                                            <MenuItem key={s.subjectCode} value={s.subjectCode}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                        {s.subjectName} ({s.subjectCode})
                                                    </Typography>
                                                    <Chip
                                                        size="small"
                                                        label={`${Math.round(Number(s.targetJp) || 4)} JP`}
                                                        sx={{ height: 20, fontSize: '10px', fontWeight: 700 }}
                                                    />
                                                </Box>
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </Box>
                            )}

                            {/* Detail JP Pemenuhan */}
                            {selectedTeacher && selectedSubject && (
                                <Box
                                    sx={{
                                        mb: 2,
                                        p: 1.5,
                                        borderRadius: 2,
                                        bgcolor: isJpExceeded ? '#fef2f2' : '#f0fdf4',
                                        border: '1px solid',
                                        borderColor: isJpExceeded ? '#fca5a5' : '#bbf7d0',
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                                        <Typography variant="caption" sx={{ fontWeight: 700, color: '#334155' }}>
                                            Pemenuhan JP ({selectedSubject.subjectName} di {selectedCellTarget?.className || 'Kelas'}):
                                        </Typography>
                                        <Chip
                                            size="small"
                                            label={
                                                isJpExceeded
                                                    ? `Kelebihan (${jpUsedForSubject}/${jpTargetForSubject} JP)`
                                                    : isJpFulfilled
                                                        ? `Terpenuhi Pas (${jpUsedForSubject}/${jpTargetForSubject} JP)`
                                                        : `Sisa ${jpRemainingForSubject} JP (${jpUsedForSubject}/${jpTargetForSubject} JP)`
                                            }
                                            sx={{
                                                fontWeight: 800,
                                                fontSize: '11px',
                                                bgcolor: isJpExceeded ? '#ef4444' : '#16a34a',
                                                color: '#ffffff',
                                            }}
                                        />
                                    </Box>

                                    {isJpExceeded && (
                                        <Alert severity="error" sx={{ mt: 1, py: 0.25, fontSize: '12px' }}>
                                            ⚠️ Kelebihan JP! Terpakai {jpUsedForSubject} JP dari target {jpTargetForSubject} JP.
                                        </Alert>
                                    )}
                                    {isJpFulfilled && (
                                        <Alert severity="success" sx={{ mt: 1, py: 0.25, fontSize: '12px' }}>
                                            Target JP untuk mapel ini minggu ini sudah terpenuhi pas ({jpUsedForSubject}/{jpTargetForSubject} JP).
                                        </Alert>
                                    )}
                                </Box>
                            )}

                            {/* Fitur Tarik / Fill-Down ke Bawah Seperti Excel */}
                            {selectedTeacherCode !== '' && availableFillDownRows.length > 0 && (
                                <Box sx={{ mb: 2, p: 1.5, bgcolor: isDark ? '#27272a' : '#f1f5f9', borderRadius: 2 }}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={fillDown}
                                                onChange={(e) => setFillDown(e.target.checked)}
                                                sx={{ color: '#4f46e5', '&.Mui-checked': { color: '#4f46e5' } }}
                                            />
                                        }
                                        label={
                                            <Typography variant="body2" sx={{ fontWeight: 700, color: isDark ? '#f4f4f5' : '#0f172a' }}>
                                                Tarik data ke bawah (seperti Excel)
                                            </Typography>
                                        }
                                    />

                                    {fillDown && (
                                        <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="caption" sx={{ color: isDark ? '#a1a1aa' : '#475569', fontWeight: 600 }}>
                                                Isi sebanyak:
                                            </Typography>
                                            <TextField
                                                size="small"
                                                type="number"
                                                value={fillDownCount}
                                                onChange={(e) => {
                                                    const val = Math.max(1, Math.min(Number(e.target.value), availableFillDownRows.length));
                                                    setFillDownCount(val);
                                                }}
                                                slotProps={{
                                                    htmlInput: {
                                                        min: 1,
                                                        max: availableFillDownRows.length,
                                                        style: { width: 45, textAlign: 'center', padding: '4px' },
                                                    },
                                                }}
                                            />
                                            <Typography variant="caption" sx={{ color: isDark ? '#a1a1aa' : '#475569' }}>
                                                slot KBM berikutnya (tersedia maks {availableFillDownRows.length})
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            )}

                            {selectedTeacherCode !== '' && (
                                <Alert
                                    severity="info"
                                    icon={<ArrowDownwardIcon />}
                                    sx={{
                                        cursor: 'pointer',
                                        '&:hover': { bgcolor: isDark ? 'rgba(56, 189, 248, 0.2)' : '#e0f2fe' },
                                    }}
                                    onClick={() => handleDirectToTeacher(Number(selectedTeacherCode))}
                                >
                                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                                        Direct ke detail guru #{selectedTeacherCode} di tabel bawah
                                    </Typography>
                                </Alert>
                            )}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 2, bgcolor: isDark ? '#18181b' : '#ffffff', borderTop: isDark ? '1px solid #27272a' : '1px solid #e2e8f0' }}>
                    <Button
                        onClick={() => setSelectedCellTarget(null)}
                        sx={{ textTransform: 'none', color: '#64748b' }}
                    >
                        Batal
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleSaveCell}
                        sx={{
                            bgcolor: '#4f46e5',
                            textTransform: 'none',
                            fontWeight: 700,
                            borderRadius: 2,
                        }}
                    >
                        Simpan Slot
                    </Button>
                </DialogActions>
            </Dialog>
        </Card>
    );
};

export default ScheduleMatrixTable;

