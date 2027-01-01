import React from "react";
import {
    Box,
    Button,
    Chip,
    Divider,
    IconButton,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
} from "@mui/material";
import { Add, Block, CheckCircleOutlined, MenuBook, Person } from "@mui/icons-material";
import { BaseDialog, DialogHeader, DialogBody } from "@components/Dialog";
import TeachingService from "@api/teaching/service";
import type { TeachingTeacherRowModel, TeachingSubjectRowModel, TeachingClassRowModel } from "@api/teaching/model";
import {
    calculateTeacherTotalJp,
    formatClassLabel,
    formatJpLabel,
    formatSubjectDisplay,
    formatTeacherFullName,
    MAX_SUBJECTS_PER_TEACHER,
} from "../utils/teachingBusinessLogic";
import useDashboardTeachingStore from "../store";
import useTeachingList from "../List/hook/useTeachingList";
import { filterTeachingMapper } from "../List/utils/FilterTeachingMapper";
import { snackbar } from "@utils/snackbar";

interface Props {
    teacher: TeachingTeacherRowModel | null;
    isOpen: boolean;
    onClose: () => void;
    onOpenAdd: (teacherId: string) => void;
}

const UpdateTeachingAssignmentCardDialog: React.FC<Props> = ({
    teacher,
    isOpen,
    onClose,
    onOpenAdd,
}) => {
    const { state, setState } = useDashboardTeachingStore();
    const { fetchTeachingList } = useTeachingList();
    const teachingService = new TeachingService();

    if (!teacher) return null;

    // Ambil data guru terbaru dari store agar perubahan status langsung terlihat tanpa menutup dialog
    const liveTeacher =
        state.allTeachers.find((t) => t.id_teacher === teacher.id_teacher) ||
        state.data.find((t) => t.id_teacher === teacher.id_teacher) ||
        teacher;

    const subjects = liveTeacher.subjects || [];
    const totalJp = liveTeacher.total_jp ?? calculateTeacherTotalJp(subjects);
    const teacherName = formatTeacherFullName(liveTeacher);

    const canAddSubject = subjects.length < MAX_SUBJECTS_PER_TEACHER;

    const handleTogglePlacementStatus = async (
        subject: TeachingSubjectRowModel,
        placement: TeachingClassRowModel
    ) => {
        if (!placement.id_class_room) return;
        const nextStatus = !placement.status;
        setState((prev) => ({ ...prev, isSubmitting: true }));
        await teachingService.update(
            placement.id_class_room,
            { status: nextStatus },
            {
                onSuccess: () => {
                    setState((prev) => ({ ...prev, isSubmitting: false }));
                    snackbar.success(
                        `${subject.subject_name} (${formatClassLabel(placement)}) diubah menjadi ${nextStatus ? "Aktif" : "Non Aktif"}`
                    );
                    const latestState = useDashboardTeachingStore.getState().state;
                    fetchTeachingList(filterTeachingMapper(latestState));
                },
                onError: (err) => {
                    setState((prev) => ({ ...prev, isSubmitting: false }));
                    snackbar.error(err.message || "Gagal mengubah status penugasan");
                },
            }
        );
    };

    const handleToggleSubjectStatus = async (subject: TeachingSubjectRowModel) => {
        const classRooms = (subject.classes || []).filter((c) => Boolean(c.id_class_room));
        if (classRooms.length === 0) return;
        const anyActive = classRooms.some((c) => Boolean(c.status));
        const nextStatus = !anyActive;

        setState((prev) => ({ ...prev, isSubmitting: true }));
        try {
            for (const c of classRooms) {
                await new Promise<void>((resolve, reject) => {
                    teachingService.update(
                        c.id_class_room!,
                        { status: nextStatus },
                        {
                            onSuccess: () => resolve(),
                            onError: (err) => reject(new Error(err.message || "Gagal mengubah status")),
                        }
                    );
                });
            }
            setState((prev) => ({ ...prev, isSubmitting: false }));
            snackbar.success(
                `Status ${subject.subject_name} diubah menjadi ${nextStatus ? "Aktif" : "Non Aktif"}`
            );
            const latestState = useDashboardTeachingStore.getState().state;
            fetchTeachingList(filterTeachingMapper(latestState));
        } catch (err: any) {
            setState((prev) => ({ ...prev, isSubmitting: false }));
            snackbar.error(err?.message || "Gagal mengubah status penugasan");
        }
    };

    return (
        <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="md">
            <DialogHeader
                title={`Kelola & Detail Penugasan Pengajar`}
                onClose={onClose}
            />

            <DialogBody>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, py: 1 }}>
                    {/* 1. Profil Guru & Ringkasan Pengambilan */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: 2,
                            borderRadius: 2.5,
                            border: 1,
                            borderColor: "primary.200",
                            bgcolor: (theme) =>
                                theme.palette.mode === "dark" ? "grey.900" : "#eff6ff",
                            display: "flex",
                            flexDirection: { xs: "column", sm: "row" },
                            alignItems: { xs: "flex-start", sm: "center" },
                            justifyContent: "space-between",
                            gap: 1.5,
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                            <Box
                                sx={{
                                    width: 44,
                                    height: 44,
                                    borderRadius: "50%",
                                    bgcolor: "primary.main",
                                    color: "#fff",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                }}
                            >
                                <Person sx={{ fontSize: 26 }} />
                            </Box>
                            <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                                    {teacherName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    NIY: {teacher.niy || "-"}
                                </Typography>
                            </Box>
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                            <Chip
                                label={`${subjects.length}/${MAX_SUBJECTS_PER_TEACHER} Mapel`}
                                color="primary"
                                variant="outlined"
                                size="small"
                                sx={{ fontWeight: 700, fontSize: "0.75rem" }}
                            />
                            <Chip
                                label={`${teacher.total_classes || 0} Kelas`}
                                variant="outlined"
                                size="small"
                                sx={{ fontWeight: 700, fontSize: "0.75rem" }}
                            />
                            <Chip
                                label={`Total: ${formatJpLabel(totalJp)}`}
                                color={totalJp > 0 ? "success" : "default"}
                                variant="filled"
                                size="small"
                                sx={{ fontWeight: 800, fontSize: "0.78rem" }}
                            />
                        </Box>
                    </Paper>

                    {/* 2. Toolbar di atas tabel: Judul & Tombol Tambah */}
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "text.primary" }}>
                            Tabel Detail Pengambilan Mata Pelajaran & Jam
                        </Typography>

                        <Button
                            size="small"
                            variant="contained"
                            color="primary"
                            startIcon={<Add />}
                            disabled={!canAddSubject}
                            onClick={() => {
                                onClose();
                                onOpenAdd(teacher.id_teacher);
                            }}
                            sx={{
                                textTransform: "none",
                                fontWeight: 700,
                                borderRadius: "8px",
                                fontSize: "0.78rem",
                            }}
                        >
                            Tambah Mapel / Kelas
                        </Button>
                    </Box>

                    {/* 3. Tabel Detail Pengambilan Penugasan */}
                    <TableContainer
                        component={Paper}
                        elevation={0}
                        sx={{
                            border: 1,
                            borderColor: "divider",
                            borderRadius: 2,
                            maxHeight: 380,
                        }}
                    >
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow sx={{ bgcolor: "action.hover" }}>
                                    <TableCell sx={{ fontWeight: 800, fontSize: "0.75rem", width: 45 }}>
                                        No
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: "0.75rem" }}>
                                        Mata Pelajaran
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: "0.75rem" }}>
                                        Kelas Diampu
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: "0.75rem" }}>
                                        Periode
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: "0.75rem", textAlign: "center" }}>
                                        Beban JP
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: "0.75rem", textAlign: "center" }}>
                                        Status
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: "0.75rem", textAlign: "center", width: 70 }}>
                                        Aksi
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {subjects.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} sx={{ py: 4, textAlign: "center", color: "text.secondary" }}>
                                            <MenuBook sx={{ fontSize: 32, color: "text.disabled", mb: 1, display: "block", mx: "auto" }} />
                                            Belum ada mata pelajaran atau kelas yang diambil oleh guru ini.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    subjects.map((subject, idx) => {
                                        const { name, code } = formatSubjectDisplay(subject);
                                        const placements = subject.classes || [];
                                        const periodList = Array.from(
                                            new Set(placements.map((p) => p.periode).filter(Boolean))
                                        );
                                        const periodText = periodList.length > 0 ? periodList.join(", ") : "-";
                                        const jpAmount = subject.jp_amount;
                                        const isActive =
                                            placements.length === 0 || placements.some((p) => Boolean(p.status));
                                        const hasDeletableClass = placements.some((p) => Boolean(p.id_class_room));

                                        return (
                                            <TableRow
                                                key={subject.id_teacher_subject || subject.id_subject || idx}
                                                hover
                                                sx={{
                                                    "&:last-child td, &:last-child th": { border: 0 },
                                                }}
                                            >
                                                <TableCell sx={{ fontSize: "0.78rem", fontWeight: 700, color: "text.secondary" }}>
                                                    {idx + 1}
                                                </TableCell>
                                                <TableCell sx={{ py: 1 }}>
                                                    <Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.82rem" }}>
                                                        {name}
                                                    </Typography>
                                                    {code && (
                                                        <Typography variant="caption" color="text.secondary">
                                                            {code}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell sx={{ py: 1 }}>
                                                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                                                        {placements.length === 0 ? (
                                                            <Chip
                                                                label="-"
                                                                size="small"
                                                                variant="outlined"
                                                                sx={{ fontWeight: 700, fontSize: "0.73rem" }}
                                                            />
                                                        ) : (
                                                            placements.map((placement, cIdx) => {
                                                                const classText = formatClassLabel(placement);
                                                                const isClsActive = placement.status !== false;
                                                                return (
                                                                    <Tooltip
                                                                        key={placement.id_class_room || `${classText}-${cIdx}`}
                                                                        title={
                                                                            placement.id_class_room
                                                                                ? isClsActive
                                                                                    ? "Klik untuk nonaktifkan kelas ini"
                                                                                    : "Klik untuk aktifkan kembali kelas ini"
                                                                                : ""
                                                                        }
                                                                    >
                                                                        <Chip
                                                                            label={isClsActive ? classText : `${classText} (Non Aktif)`}
                                                                            size="small"
                                                                            variant="outlined"
                                                                            color={isClsActive ? "primary" : "default"}
                                                                            onClick={
                                                                                placement.id_class_room
                                                                                    ? () => handleTogglePlacementStatus(subject, placement)
                                                                                    : undefined
                                                                            }
                                                                            sx={{
                                                                                fontWeight: 700,
                                                                                fontSize: "0.73rem",
                                                                                opacity: isClsActive ? 1 : 0.6,
                                                                                textDecoration: isClsActive ? "none" : "line-through",
                                                                                cursor: placement.id_class_room ? "pointer" : "default",
                                                                            }}
                                                                        />
                                                                    </Tooltip>
                                                                );
                                                            })
                                                        )}
                                                    </Box>
                                                </TableCell>
                                                <TableCell sx={{ fontSize: "0.78rem", py: 1, color: "text.secondary" }}>
                                                    {periodText}
                                                </TableCell>
                                                <TableCell sx={{ textAlign: "center", py: 1 }}>
                                                    <Chip
                                                        label={formatJpLabel(jpAmount)}
                                                        size="small"
                                                        color="primary"
                                                        variant="filled"
                                                        sx={{ fontWeight: 800, fontSize: "0.75rem", height: 24 }}
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ textAlign: "center", py: 1 }}>
                                                    <Tooltip title={isActive ? "Klik untuk ubah ke Non Aktif" : "Klik untuk ubah ke Aktif"}>
                                                        <Chip
                                                            label={isActive ? "Aktif" : "Non Aktif"}
                                                            size="small"
                                                            color={isActive ? "success" : "error"}
                                                            variant="outlined"
                                                            onClick={
                                                                hasDeletableClass
                                                                    ? () => handleToggleSubjectStatus(subject)
                                                                    : undefined
                                                            }
                                                            sx={{
                                                                fontSize: "0.7rem",
                                                                height: 22,
                                                                fontWeight: 700,
                                                                cursor: hasDeletableClass ? "pointer" : "default",
                                                            }}
                                                        />
                                                    </Tooltip>
                                                </TableCell>
                                                <TableCell sx={{ textAlign: "center", py: 1 }}>
                                                    {hasDeletableClass && (
                                                        <Tooltip title={isActive ? "Nonaktifkan mapel ini" : "Aktifkan kembali mapel ini"}>
                                                            <IconButton
                                                                size="small"
                                                                color={isActive ? "warning" : "success"}
                                                                disabled={state.isSubmitting}
                                                                onClick={() => handleToggleSubjectStatus(subject)}
                                                                sx={{
                                                                    p: 0.5,
                                                                    borderRadius: 1.5,
                                                                }}
                                                            >
                                                                {isActive ? (
                                                                    <Block fontSize="small" />
                                                                ) : (
                                                                    <CheckCircleOutlined fontSize="small" />
                                                                )}
                                                            </IconButton>
                                                        </Tooltip>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Divider />

                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Typography variant="caption" color="text.secondary">
                            Maksimal {MAX_SUBJECTS_PER_TEACHER} mata pelajaran per guru. Klik chip kelas atau status untuk mengubah Aktif / Non Aktif (penugasan Non Aktif tidak akan dibaca saat input &amp; shuffle jadwal).
                        </Typography>
                        <Button
                            variant="outlined"
                            onClick={onClose}
                            size="small"
                            sx={{ borderRadius: "8px", textTransform: "none", px: 2.5 }}
                        >
                            Tutup
                        </Button>
                    </Box>
                </Box>
            </DialogBody>
        </BaseDialog>
    );
};

export default UpdateTeachingAssignmentCardDialog;
