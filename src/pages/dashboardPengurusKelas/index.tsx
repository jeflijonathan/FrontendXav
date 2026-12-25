import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Card,
    Chip,
    CircularProgress,
    FormControl,
    InputAdornment,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import BadgeIcon from "@mui/icons-material/Badge";
import SchoolIcon from "@mui/icons-material/School";
import { DashboardHeader } from "@components/Headers";
import ClassService from "@api/class/service";
import SchoolInformationService from "@api/schoolInformation/service";
import type { SchoolInformationResponseModel } from "@api/schoolInformation/model";
import { snackbar } from "@utils/snackbar";

interface GuardianStudent {
    id: string;
    nis: string;
    nisn: string;
    first_name: string;
    last_name?: string;
    gender?: string;
    email?: string;
    profile_url?: string;
    status?: boolean;
    roles: string[];
    is_pengurus_kelas: boolean;
}

interface GuardianClassItem {
    id_class: string;
    name: string;
    kelas?: string;
    id_school_information?: string;
    periode: string;
    major_name: string;
    total_students: number;
    pengurus_count: number;
    students: GuardianStudent[];
}

const classService = new ClassService();
const siService = new SchoolInformationService();

const DashboardPengurusKelas: React.FC = () => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || "";

    const [schoolInfos, setSchoolInfos] = useState<SchoolInformationResponseModel[]>([]);
    const [selectedSchoolInfoId, setSelectedSchoolInfoId] = useState<string>("");
    const [guardianClasses, setGuardianClasses] = useState<GuardianClassItem[]>([]);
    const [selectedClassId, setSelectedClassId] = useState<string>("");
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);
    const [updatingStudentId, setUpdatingStudentId] = useState<string | null>(null);

    useEffect(() => {
        siService.getAll({
            onSuccess: (res: any) => {
                const list: SchoolInformationResponseModel[] = Array.isArray(res?.data)
                    ? res.data
                    : Array.isArray(res)
                    ? res
                    : [];
                setSchoolInfos(list);
                const active = list.find((s) => s.status === true) || list[0];
                if (active) {
                    setSelectedSchoolInfoId(active.id_school_information);
                }
            },
            onError: () => {},
        });
    }, []);

    const fetchGuardianClasses = useCallback(async (schoolInfoId?: string) => {
        setLoading(true);
        try {
            const list = await classService.getMyGuardianClasses(schoolInfoId || undefined);
            setGuardianClasses(list);
            setSelectedClassId((prev) => {
                if (list.some((c) => c.id_class === prev)) return prev;
                return list[0]?.id_class || "";
            });
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal memuat daftar kelas perwalian.");
            setGuardianClasses([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchGuardianClasses(selectedSchoolInfoId);
    }, [selectedSchoolInfoId, fetchGuardianClasses]);

    const selectedClass = useMemo(
        () => guardianClasses.find((c) => c.id_class === selectedClassId) || null,
        [guardianClasses, selectedClassId]
    );

    const filteredStudents = useMemo(() => {
        if (!selectedClass) return [];
        const q = searchQuery.trim().toLowerCase();
        if (!q) return selectedClass.students;
        return selectedClass.students.filter((s) => {
            const fullName = `${s.first_name} ${s.last_name || ""}`.toLowerCase();
            return (
                fullName.includes(q) ||
                (s.nis || "").toLowerCase().includes(q) ||
                (s.nisn || "").toLowerCase().includes(q)
            );
        });
    }, [selectedClass, searchQuery]);

    const handleTogglePengurus = async (student: GuardianStudent, nextValue: boolean) => {
        if (!selectedClass) return;
        setUpdatingStudentId(student.id);
        try {
            const updated = await classService.setStudentPengurusKelas(
                selectedClass.id_class,
                student.id,
                nextValue
            );
            setGuardianClasses((prev) =>
                prev.map((cls) => {
                    if (cls.id_class !== selectedClass.id_class) return cls;
                    const nextStudents = cls.students.map((s) =>
                        s.id === student.id
                            ? {
                                  ...s,
                                  is_pengurus_kelas: updated.is_pengurus_kelas,
                                  roles: updated.roles,
                              }
                            : s
                    );
                    return {
                        ...cls,
                        students: nextStudents,
                        pengurus_count: nextStudents.filter((st) => st.is_pengurus_kelas).length,
                    };
                })
            );
            const fullName = `${student.first_name} ${student.last_name || ""}`.trim();
            snackbar.success(
                updated.is_pengurus_kelas
                    ? `${fullName} ditetapkan sebagai Pengurus Kelas.`
                    : `Status Pengurus Kelas ${fullName} dicabut.`
            );
        } catch (err: any) {
            snackbar.error(
                err?.response?.data?.detail ||
                    err?.message ||
                    "Gagal memperbarui status Pengurus Kelas."
            );
        } finally {
            setUpdatingStudentId(null);
        }
    };

    const getPhotoUrl = (profileUrl?: string) => {
        if (!profileUrl) return undefined;
        if (profileUrl.startsWith("http")) return profileUrl;
        return `${backendUrl}/upload/${profileUrl}`;
    };

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            <DashboardHeader
                title="Pengurus Kelas"
                subtitle="Tetapkan siswa sebagai Pengurus Kelas pada kelas perwalian Anda. Role akun siswa akan otomatis diperbarui menjadi Pengurus Kelas."
                hideSchoolInfo
            />

            <Card
                variant="outlined"
                sx={{ p: 2.5, mb: 2.5, borderRadius: 3 }}
            >
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2}
                    alignItems={{ xs: "stretch", md: "center" }}
                    justifyContent="space-between"
                >
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} flex={1}>
                        <FormControl size="small" sx={{ minWidth: 200 }}>
                            <InputLabel>Tahun Ajaran</InputLabel>
                            <Select
                                label="Tahun Ajaran"
                                value={selectedSchoolInfoId}
                                onChange={(e) => setSelectedSchoolInfoId(e.target.value)}
                            >
                                <MenuItem value="">Semua Tahun Ajaran</MenuItem>
                                {schoolInfos.map((si) => (
                                    <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                        TP {si.periode} {si.status ? "(Aktif)" : ""}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {guardianClasses.length > 0 && (
                            <FormControl size="small" sx={{ minWidth: 240 }}>
                                <InputLabel>Kelas Perwalian</InputLabel>
                                <Select
                                    label="Kelas Perwalian"
                                    value={selectedClassId}
                                    onChange={(e) => setSelectedClassId(e.target.value)}
                                >
                                    {guardianClasses.map((cls) => (
                                        <MenuItem key={cls.id_class} value={cls.id_class}>
                                            {cls.name} — TP {cls.periode}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                    </Stack>

                    {selectedClass && (
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                            <Chip
                                icon={<SchoolIcon sx={{ fontSize: 16 }} />}
                                label={`${selectedClass.total_students} Siswa`}
                                variant="outlined"
                                size="small"
                                sx={{ fontWeight: 700 }}
                            />
                            <Chip
                                icon={<BadgeIcon sx={{ fontSize: 16 }} />}
                                label={`${selectedClass.pengurus_count} Pengurus Kelas`}
                                color="primary"
                                size="small"
                                sx={{ fontWeight: 700 }}
                            />
                        </Stack>
                    )}
                </Stack>
            </Card>

            {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
                    <CircularProgress size={34} />
                </Box>
            ) : guardianClasses.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 2.5 }}>
                    Anda belum terdaftar sebagai <strong>Wali Kelas</strong> pada tahun ajaran yang dipilih. Menu ini hanya menampilkan kelas di mana Anda ditugaskan sebagai Wali Kelas.
                </Alert>
            ) : selectedClass ? (
                <Card variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
                    <Box
                        sx={{
                            p: 2,
                            borderBottom: "1px solid",
                            borderColor: "divider",
                            display: "flex",
                            flexDirection: { xs: "column", sm: "row" },
                            alignItems: { xs: "stretch", sm: "center" },
                            justifyContent: "space-between",
                            gap: 1.5,
                        }}
                    >
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                                Daftar Siswa — {selectedClass.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {selectedClass.major_name} • Tahun Pelajaran {selectedClass.periode}
                            </Typography>
                        </Box>
                        <TextField
                            size="small"
                            placeholder="Cari nama atau NIS siswa..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            sx={{ minWidth: { xs: "100%", sm: 260 } }}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon fontSize="small" color="action" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />
                    </Box>

                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: "action.hover" }}>
                                    <TableCell sx={{ fontWeight: 700, width: 56 }}>No</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Nama Siswa</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>NIS / NISN</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Role Akun</TableCell>
                                    <TableCell sx={{ fontWeight: 700, textAlign: "center", width: 190 }}>
                                        Pengurus Kelas
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredStudents.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                                            <Typography variant="body2" color="text.secondary">
                                                Tidak ada data siswa yang sesuai.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredStudents.map((stu, idx) => {
                                        const fullName = `${stu.first_name} ${stu.last_name || ""}`.trim();
                                        const isBusy = updatingStudentId === stu.id;
                                        return (
                                            <TableRow key={stu.id} hover>
                                                <TableCell>{idx + 1}</TableCell>
                                                <TableCell>
                                                    <Stack direction="row" spacing={1.5} alignItems="center">
                                                        <Avatar
                                                            src={getPhotoUrl(stu.profile_url)}
                                                            sx={{ width: 34, height: 34, fontSize: "0.85rem", bgcolor: "primary.main" }}
                                                        >
                                                            {(stu.first_name?.[0] || "?").toUpperCase()}
                                                        </Avatar>
                                                        <Box>
                                                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                                {fullName}
                                                            </Typography>
                                                            {stu.email && (
                                                                <Typography variant="caption" color="text.secondary">
                                                                    {stu.email}
                                                                </Typography>
                                                            )}
                                                        </Box>
                                                    </Stack>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">NIS: {stu.nis}</Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        NISN: {stu.nisn || "-"}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Stack direction="row" spacing={0.5} flexWrap="wrap">
                                                        {(stu.roles || []).map((r) => (
                                                            <Chip
                                                                key={r}
                                                                size="small"
                                                                label={r === "pengurus_kelas" ? "Pengurus Kelas" : r}
                                                                color={r === "pengurus_kelas" ? "primary" : "default"}
                                                                variant={r === "pengurus_kelas" ? "filled" : "outlined"}
                                                                sx={{ fontSize: "0.72rem", fontWeight: 600, textTransform: "capitalize" }}
                                                            />
                                                        ))}
                                                    </Stack>
                                                </TableCell>
                                                <TableCell align="center">
                                                    {isBusy ? (
                                                        <CircularProgress size={20} />
                                                    ) : (
                                                        <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                                                            <Switch
                                                                color="primary"
                                                                checked={stu.is_pengurus_kelas}
                                                                onChange={(e) =>
                                                                    handleTogglePengurus(stu, e.target.checked)
                                                                }
                                                            />
                                                            <Typography
                                                                variant="caption"
                                                                sx={{
                                                                    fontWeight: 700,
                                                                    color: stu.is_pengurus_kelas
                                                                        ? "primary.main"
                                                                        : "text.secondary",
                                                                    minWidth: 56,
                                                                    textAlign: "left",
                                                                }}
                                                            >
                                                                {stu.is_pengurus_kelas ? "Ya" : "Tidak"}
                                                            </Typography>
                                                        </Stack>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            ) : null}
        </Box>
    );
};

export default DashboardPengurusKelas;
