import React, { useEffect, useState } from 'react';
import {
    Box,
    Card,
    Chip,
    CircularProgress,
    MenuItem,
    Stack,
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
import TableChartIcon from '@mui/icons-material/TableChart';
import { useTheme } from '@mui/material/styles';
import attendanceService from '@api/attendance/service';
import type { ClassSubjectMatrixResponse } from '@api/attendance/model';

interface AttendanceOverallMatrixTableProps {
    idSchoolInformation: string;
    idClass: string;
    subjectName: string;
    refreshTrigger?: number;
}

const STATUS_BADGE: Record<string, { bg: string; color: string; label: string }> = {
    H: { bg: '#dcfce7', color: '#15803d', label: 'Hadir' },
    I: { bg: '#fef9c3', color: '#a16207', label: 'Izin' },
    S: { bg: '#dbeafe', color: '#1d4ed8', label: 'Sakit' },
    A: { bg: '#fee2e2', color: '#b91c1c', label: 'Alpa' },
};

export const AttendanceOverallMatrixTable: React.FC<AttendanceOverallMatrixTableProps> = ({
    idSchoolInformation,
    idClass,
    subjectName,
    refreshTrigger = 0,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const [data, setData] = useState<ClassSubjectMatrixResponse>({ meetings: [], students: [] });
    const [isLoading, setIsLoading] = useState(false);
    const [semesterFilter, setSemesterFilter] = useState<string>('');

    useEffect(() => {
        if (!idSchoolInformation || !idClass || !subjectName) return;
        let cancelled = false;
        setIsLoading(true);
        attendanceService
            .getClassSubjectMatrix(idSchoolInformation, idClass, subjectName, semesterFilter || undefined)
            .then((res) => {
                if (!cancelled) {
                    setData(res || { meetings: [], students: [] });
                    setIsLoading(false);
                }
            })
            .catch(() => {
                if (!cancelled) setIsLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [idSchoolInformation, idClass, subjectName, semesterFilter, refreshTrigger]);

    const { meetings, students } = data;
    const headerBg = isDark ? '#1f2937' : '#f8fafc';
    const bodyBg = isDark ? '#18181b' : '#ffffff';

    return (
        <Card
            variant="outlined"
            sx={{
                mt: 2.5,
                borderRadius: 3,
                bgcolor: isDark ? '#18181b' : '#ffffff',
                borderColor: isDark ? '#27272a' : '#e2e8f0',
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    px: { xs: 2, sm: 2.5 },
                    py: 1.75,
                    borderBottom: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                }}
            >
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <TableChartIcon sx={{ fontSize: 20, color: '#2563eb' }} />
                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 800, color: isDark ? '#f4f4f5' : '#0f172a' }}
                        >
                            Rekap Keseluruhan Kehadiran Siswa ({subjectName})
                        </Typography>
                        <Typography variant="caption" sx={{ color: isDark ? '#a1a1aa' : '#64748b' }}>
                            Menampilkan status seluruh pertemuan (H = Hadir, I = Izin, S = Sakit, A = Alpa) & persentase kehadiran
                        </Typography>
                    </Box>
                </Stack>

                <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    <TextField
                        select
                        size="small"
                        label="Semester"
                        value={semesterFilter}
                        onChange={(e) => setSemesterFilter(e.target.value)}
                        sx={{ minWidth: 140 }}
                    >
                        <MenuItem value="">Semua Semester</MenuItem>
                        <MenuItem value="GANJIL">Ganjil</MenuItem>
                        <MenuItem value="GENAP">Genap</MenuItem>
                    </TextField>

                    <Chip
                        size="small"
                        label={`${meetings.length} Pertemuan • ${students.length} Siswa`}
                        color="primary"
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                    />
                </Stack>
            </Box>

            {isLoading ? (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                    <CircularProgress size={28} />
                </Box>
            ) : students.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                        Belum ada data siswa untuk rekap pertemuan.
                    </Typography>
                </Box>
            ) : (
                <TableContainer sx={{ overflowX: 'auto' }}>
                    <Table size="small">
                        <TableHead sx={{ bgcolor: headerBg }}>
                            <TableRow>
                                <TableCell
                                    rowSpan={2}
                                    sx={{
                                        width: 48,
                                        minWidth: 48,
                                        fontWeight: 800,
                                        textAlign: 'center',
                                        position: 'sticky',
                                        left: 0,
                                        zIndex: 3,
                                        bgcolor: headerBg,
                                        borderRight: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                    }}
                                >
                                    No
                                </TableCell>
                                <TableCell
                                    rowSpan={2}
                                    sx={{
                                        width: 100,
                                        minWidth: 100,
                                        fontWeight: 800,
                                        position: 'sticky',
                                        left: 48,
                                        zIndex: 3,
                                        bgcolor: headerBg,
                                        borderRight: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                    }}
                                >
                                    NIS
                                </TableCell>
                                <TableCell
                                    rowSpan={2}
                                    sx={{
                                        minWidth: 180,
                                        fontWeight: 800,
                                        position: 'sticky',
                                        left: 148,
                                        zIndex: 3,
                                        bgcolor: headerBg,
                                        boxShadow: '4px 0 6px -2px rgba(0,0,0,0.06)',
                                        borderRight: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                    }}
                                >
                                    Nama Siswa
                                </TableCell>
                                <TableCell
                                    colSpan={Math.max(1, meetings.length)}
                                    sx={{
                                        fontWeight: 800,
                                        textAlign: 'center',
                                        borderBottom: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                        borderRight: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                    }}
                                >
                                    Pertemuan
                                </TableCell>
                                <TableCell
                                    rowSpan={2}
                                    sx={{
                                        minWidth: 150,
                                        fontWeight: 800,
                                        textAlign: 'center',
                                        position: 'sticky',
                                        right: 0,
                                        zIndex: 3,
                                        bgcolor: headerBg,
                                        boxShadow: '-4px 0 6px -2px rgba(0,0,0,0.06)',
                                        borderLeft: isDark ? '1px solid #27272a' : '1px solid #e2e8f0',
                                    }}
                                >
                                    Persentase Kehadiran
                                </TableCell>
                            </TableRow>
                            <TableRow>
                                {meetings.length === 0 ? (
                                    <TableCell sx={{ textAlign: 'center', fontSize: '12px' }}>-</TableCell>
                                ) : (
                                    meetings.map((m) => (
                                        <TableCell
                                            key={`${m.meeting_no}-${m.date}`}
                                            sx={{
                                                minWidth: 42,
                                                textAlign: 'center',
                                                fontWeight: 800,
                                                fontSize: '12px',
                                                py: 0.75,
                                                px: 0.5,
                                                borderRight: isDark ? '1px solid #27272a' : '1px solid #f1f5f9',
                                            }}
                                        >
                                            <Tooltip
                                                title={`Pertemuan ${m.meeting_no} • ${m.day}, ${m.date} (JP ${m.jp})`}
                                                arrow
                                            >
                                                <span style={{ cursor: 'help' }}>{m.meeting_no}</span>
                                            </Tooltip>
                                        </TableCell>
                                    ))
                                )}
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {students.map((st, idx) => (
                                <TableRow key={st.id_student} hover>
                                    <TableCell
                                        sx={{
                                            textAlign: 'center',
                                            fontWeight: 700,
                                            position: 'sticky',
                                            left: 0,
                                            zIndex: 2,
                                            bgcolor: bodyBg,
                                            borderRight: isDark ? '1px solid #27272a' : '1px solid #f1f5f9',
                                        }}
                                    >
                                        {idx + 1}
                                    </TableCell>
                                    <TableCell
                                        sx={{
                                            fontSize: '12px',
                                            position: 'sticky',
                                            left: 48,
                                            zIndex: 2,
                                            bgcolor: bodyBg,
                                            borderRight: isDark ? '1px solid #27272a' : '1px solid #f1f5f9',
                                        }}
                                    >
                                        {st.nis}
                                    </TableCell>
                                    <TableCell
                                        sx={{
                                            fontWeight: 700,
                                            position: 'sticky',
                                            left: 148,
                                            zIndex: 2,
                                            bgcolor: bodyBg,
                                            boxShadow: '4px 0 6px -2px rgba(0,0,0,0.06)',
                                            borderRight: isDark ? '1px solid #27272a' : '1px solid #f1f5f9',
                                        }}
                                    >
                                        {st.name}
                                    </TableCell>

                                    {meetings.length === 0 ? (
                                        <TableCell sx={{ textAlign: 'center' }}>-</TableCell>
                                    ) : (
                                        st.statuses.map((code, mIdx) => {
                                            const badge = code ? STATUS_BADGE[code] : null;
                                            return (
                                                <TableCell
                                                    key={mIdx}
                                                    sx={{
                                                        textAlign: 'center',
                                                        p: 0.5,
                                                        borderRight: isDark ? '1px solid #27272a' : '1px solid #f1f5f9',
                                                    }}
                                                >
                                                    {badge ? (
                                                        <Tooltip title={badge.label} arrow>
                                                            <Box
                                                                component="span"
                                                                sx={{
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    width: 24,
                                                                    height: 24,
                                                                    borderRadius: 1,
                                                                    fontWeight: 800,
                                                                    fontSize: '11px',
                                                                    bgcolor: badge.bg,
                                                                    color: badge.color,
                                                                }}
                                                            >
                                                                {code}
                                                            </Box>
                                                        </Tooltip>
                                                    ) : (
                                                        <Typography variant="caption" color="text.disabled">
                                                            -
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                            );
                                        })
                                    )}

                                    <TableCell
                                        sx={{
                                            textAlign: 'center',
                                            position: 'sticky',
                                            right: 0,
                                            zIndex: 2,
                                            bgcolor: bodyBg,
                                            boxShadow: '-4px 0 6px -2px rgba(0,0,0,0.06)',
                                            borderLeft: isDark ? '1px solid #27272a' : '1px solid #f1f5f9',
                                        }}
                                    >
                                        <Chip
                                            size="small"
                                            label={`${st.percentage}% (${st.hadir_count}/${st.recorded_count})`}
                                            color={
                                                st.recorded_count === 0
                                                    ? 'default'
                                                    : st.percentage >= 75
                                                    ? 'success'
                                                    : 'warning'
                                            }
                                            variant={st.recorded_count === 0 ? 'outlined' : 'filled'}
                                            sx={{ fontWeight: 800, fontSize: '11px' }}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Card>
    );
};

export default AttendanceOverallMatrixTable;
