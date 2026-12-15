import React, { useEffect, useMemo, useState } from "react";
import {
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Grid,
    MenuItem,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import ClassIcon from "@mui/icons-material/Class";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import VerifiedIcon from "@mui/icons-material/Verified";
import TableChartIcon from "@mui/icons-material/TableChart";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SchoolInformationService from "@api/schoolinformation/service";
import type { SchoolInformationResponseModel } from "@api/schoolinformation/model";
import ClassService from "@api/class/service";
import SubjectService from "@api/subject/service";
import { MatrixScheduleService } from "@api/schedule/service";
import type { ClassResponseModel } from "@api/class/model";

const KurikulumDashboard: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const navigate = useNavigate();

    const schoolService = useMemo(() => new SchoolInformationService(), []);
    const classService = useMemo(() => new ClassService(), []);
    const subjectService = useMemo(() => new SubjectService(), []);
    const matrixService = useMemo(() => new MatrixScheduleService(), []);

    const [schoolInfos, setSchoolInfos] = useState<SchoolInformationResponseModel[]>([]);
    const [selectedSchoolInfoId, setSelectedSchoolInfoId] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [classes, setClasses] = useState<ClassResponseModel[]>([]);
    const [subjectCount, setSubjectCount] = useState(0);
    const [teacherCount, setTeacherCount] = useState(0);
    const [isApproved, setIsApproved] = useState(false);
    const [slotCountByClass, setSlotCountByClass] = useState<Record<string, number>>({});

    useEffect(() => {
        let mounted = true;
        schoolService.getAll(
            {
                onSuccess: (res: any) => {
                    if (!mounted) return;
                    const list: SchoolInformationResponseModel[] = Array.isArray(res?.data)
                        ? res.data
                        : Array.isArray(res)
                        ? res
                        : [];
                    setSchoolInfos(list);
                    const active = list.find((s) => s.status === true) || list[0];
                    const activeId = active?.id_school_information || (active as any)?.id || "";
                    if (activeId) {
                        setSelectedSchoolInfoId(activeId);
                    } else {
                        setLoading(false);
                    }
                },
                onError: () => {
                    if (mounted) setLoading(false);
                },
            },
            { params: { limit: 50 } }
        );
        return () => {
            mounted = false;
        };
    }, [schoolService]);

    useEffect(() => {
        if (!selectedSchoolInfoId) return;
        let mounted = true;
        setLoading(true);

        let doneCount = 0;
        const markDone = () => {
            doneCount += 1;
            if (doneCount >= 3 && mounted) setLoading(false);
        };

        classService.getAll(
            {
                onSuccess: (cRes: any) => {
                    if (mounted) setClasses(Array.isArray(cRes?.data) ? cRes.data : []);
                },
                onError: () => {},
                onFullfilled: markDone,
            },
            { params: { limit: 200, id_school_information: selectedSchoolInfoId } } as any
        );

        subjectService.getAll(
            {
                onSuccess: (sRes: any) => {
                    const total = sRes?.pagination?.total_data ?? (Array.isArray(sRes?.data) ? sRes.data.length : 0);
                    if (mounted) setSubjectCount(Number(total || 0));
                },
                onError: () => {},
                onFullfilled: markDone,
            },
            { params: { limit: 200 } } as any
        );

        matrixService.getBySchoolInformation(selectedSchoolInfoId, {
            onSuccess: (mData: any) => {
                if (!mounted) return;
                const teachers = Array.isArray(mData?.teachers_data) ? mData.teachers_data : [];
                setTeacherCount(teachers.length);

                const approval = mData?.approval_data;
                setIsApproved(Boolean(approval?.is_approved || approval?.approved_at || mData?.is_synced));

                const counts: Record<string, number> = {};
                const matrix = mData?.matrix_data || {};
                Object.values(matrix).forEach((dayObj: any) => {
                    if (!dayObj || typeof dayObj !== "object") return;
                    Object.values(dayObj).forEach((jpObj: any) => {
                        if (!jpObj || typeof jpObj !== "object") return;
                        Object.entries(jpObj).forEach(([classKey, cell]: [string, any]) => {
                            if (cell && (cell.subject_name || cell.teacher_code || cell.teacher_name)) {
                                counts[classKey] = (counts[classKey] || 0) + 1;
                            }
                        });
                    });
                });
                setSlotCountByClass(counts);
            },
            onError: () => {},
            onFullfilled: markDone,
        });

        return () => {
            mounted = false;
        };
    }, [selectedSchoolInfoId, classService, subjectService, matrixService]);

    const selectedSchool = schoolInfos.find(
        (s) => (s.id_school_information || (s as any).id) === selectedSchoolInfoId
    );
    const periodeLabel = selectedSchool?.periode || selectedSchool?.name_school || "-";

    const kpiCards = [
        {
            label: "Total Kelas Aktif",
            value: classes.length,
            sub: `Periode ${periodeLabel}`,
            icon: <ClassIcon sx={{ color: "#2563eb" }} />,
            bg: isDark ? "rgba(37,99,235,0.14)" : "#eff6ff",
        },
        {
            label: "Mata Pelajaran",
            value: subjectCount,
            sub: "Mapel terdaftar di kurikulum",
            icon: <MenuBookIcon sx={{ color: "#059669" }} />,
            bg: isDark ? "rgba(5,150,105,0.14)" : "#ecfdf5",
        },
        {
            label: "Guru Pengampu Jadwal",
            value: teacherCount,
            sub: "Terdaftar dalam matriks jadwal",
            icon: <PeopleAltIcon sx={{ color: "#d97706" }} />,
            bg: isDark ? "rgba(217,119,6,0.14)" : "#fffbeb",
        },
        {
            label: "Status Jadwal Pelajaran",
            value: isApproved ? "Disahkan" : "Draft",
            sub: isApproved ? "Siap digunakan untuk presensi" : "Menunggu pengesahan",
            icon: <VerifiedIcon sx={{ color: isApproved ? "#059669" : "#64748b" }} />,
            bg: isDark ? "rgba(100,116,139,0.14)" : "#f1f5f9",
        },
    ];

    return (
        <Card
            variant="outlined"
            sx={{
                mb: 3.5,
                p: { xs: 2, md: 3 },
                borderRadius: 3.5,
                bgcolor: isDark ? "#141416" : "#ffffff",
                borderColor: isDark ? "#27272a" : "#e2e8f0",
            }}
        >
            <Stack
                direction={{ xs: "column", lg: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", lg: "center" }}
                spacing={2}
                sx={{ mb: 3 }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        Dashboard Bidang Kurikulum
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                        Monitoring kelengkapan jadwal pelajaran, distribusi mata pelajaran, dan kesiapan KBM.
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 1.25,
                        alignItems: "center",
                        width: { xs: "100%", lg: "auto" },
                    }}
                >
                    <TextField
                        select
                        size="small"
                        label="Periode"
                        value={selectedSchoolInfoId}
                        onChange={(e) => setSelectedSchoolInfoId(e.target.value)}
                        sx={{ width: { xs: "100%", sm: 185 } }}
                    >
                        {schoolInfos.map((info) => {
                            const id = info.id_school_information || (info as any).id;
                            return (
                                <MenuItem key={id} value={id}>
                                    {info.periode || info.name_school}
                                    {info.status ? " (Aktif)" : ""}
                                </MenuItem>
                            );
                        })}
                    </TextField>
                    <Button
                        variant="contained"
                        size="medium"
                        startIcon={<TableChartIcon />}
                        onClick={() => navigate("/jadwal-pelajaran")}
                        sx={{
                            textTransform: "none",
                            fontWeight: 700,
                            borderRadius: 2,
                            whiteSpace: "nowrap",
                            height: 40,
                            flex: { xs: "1 1 auto", sm: "0 0 auto" },
                            minWidth: "fit-content",
                        }}
                    >
                        Atur Jadwal
                    </Button>
                    <Button
                        variant="outlined"
                        size="medium"
                        startIcon={<AccessTimeIcon />}
                        onClick={() => navigate("/roster-jam")}
                        sx={{
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: 2,
                            whiteSpace: "nowrap",
                            height: 40,
                            flex: { xs: "1 1 auto", sm: "0 0 auto" },
                            minWidth: "fit-content",
                        }}
                    >
                        Roster Jam
                    </Button>
                    <Button
                        variant="outlined"
                        size="medium"
                        startIcon={<MenuBookIcon />}
                        onClick={() => navigate("/subjects")}
                        sx={{
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: 2,
                            whiteSpace: "nowrap",
                            height: 40,
                            flex: { xs: "1 1 auto", sm: "0 0 auto" },
                            minWidth: "fit-content",
                        }}
                    >
                        Mata Pelajaran
                    </Button>
                </Box>
            </Stack>

            {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                    <CircularProgress size={30} />
                </Box>
            ) : (
                <>
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                        {kpiCards.map((c, idx) => (
                            <Grid key={idx} size={{ xs: 12, sm: 6, md: 3 }}>
                                <Box
                                    sx={{
                                        p: 2,
                                        borderRadius: 2.5,
                                        border: "1px solid",
                                        borderColor: isDark ? "#27272a" : "#e2e8f0",
                                        bgcolor: isDark ? "#18181b" : "#f8fafc",
                                        height: "100%",
                                    }}
                                >
                                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5} sx={{ mb: 1.25 }}>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, lineHeight: 1.35 }}>
                                            {c.label}
                                        </Typography>
                                        <Box sx={{ p: 0.85, borderRadius: 1.75, bgcolor: c.bg, display: "flex", flexShrink: 0 }}>
                                            {c.icon}
                                        </Box>
                                    </Stack>
                                    <Typography variant="h4" sx={{ fontWeight: 800 }}>
                                        {c.value}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {c.sub}
                                    </Typography>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>

                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.25 }}>
                        Kelengkapan Slot Jadwal per Kelas
                    </Typography>

                    <TableContainer
                        sx={{
                            borderRadius: 2,
                            border: "1px solid",
                            borderColor: isDark ? "#27272a" : "#e2e8f0",
                            maxHeight: 280,
                        }}
                    >
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700, bgcolor: isDark ? "#18181b" : "#f8fafc" }}>Kelas</TableCell>
                                    <TableCell sx={{ fontWeight: 700, bgcolor: isDark ? "#18181b" : "#f8fafc" }}>Wali Kelas</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 700, bgcolor: isDark ? "#18181b" : "#f8fafc" }}>Slot Terisi</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700, bgcolor: isDark ? "#18181b" : "#f8fafc" }}>Aksi</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {classes.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                                            Belum ada kelas terdaftar pada periode ini.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    classes.map((cls) => {
                                        const count =
                                            slotCountByClass[cls.id] ||
                                            slotCountByClass[cls.name || ""] ||
                                            0;
                                        return (
                                            <TableRow key={cls.id} hover>
                                                <TableCell sx={{ fontWeight: 600 }}>{cls.name}</TableCell>
                                                <TableCell>{cls.class_guardian?.full_name || cls.class_guardian?.first_name || "-"}</TableCell>
                                                <TableCell align="center">
                                                    <Chip
                                                        size="small"
                                                        label={`${count} JP`}
                                                        color={count > 0 ? "success" : "default"}
                                                        variant="outlined"
                                                    />
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Button
                                                        size="small"
                                                        variant="text"
                                                        onClick={() => navigate("/jadwal-pelajaran")}
                                                        sx={{ textTransform: "none", fontWeight: 700 }}
                                                    >
                                                        Kelola Jadwal
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            )}
        </Card>
    );
};

export default KurikulumDashboard;
