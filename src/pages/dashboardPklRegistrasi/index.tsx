import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Box,
    Button,
    Chip,
    IconButton,
    MenuItem,
    Stack,
    TableCell,
    TextField,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import { DashboardHeader } from "@components/Headers";
import { BaseTable, TableHeader } from "@components/Table";
import TableBody from "@components/Table/TableBody";
import TableRow from "@components/Table/TableRow";
import type { TableHeaderType } from "@components/Table/TableBody";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import InternshipSupervisorService from "@api/internshipSupervisor/service";
import type {
    InternshipRegistrationModel,
    InternshipSupervisorModel,
} from "@api/internshipSupervisor/model";
import StudentService from "@api/student/service";
import type { StudentResponseModel } from "@api/student/model";
import SchoolInformationService from "@api/schoolinformation/service";
import type { SchoolInformationResponseModel } from "@api/schoolinformation/model";
import { snackbar } from "@utils/snackbar";
import RegistrationFormDialog from "./components/RegistrationFormDialog";
import RegistrationDetailDialog from "./components/RegistrationDetailDialog";

const HEADERS: TableHeaderType[] = [
    { id: "student", label: "Siswa Peserta" },
    { id: "iduka", label: "Tempat PKL (IDUKA)" },
    { id: "pembimbing", label: "Pembimbing" },
    { id: "jadwal", label: "Pelaksanaan PKL" },
    { id: "status", label: "Status" },
];

const DashboardPklRegistrasi: React.FC = () => {
    const pklService = useMemo(() => new InternshipSupervisorService(), []);
    const studentService = useMemo(() => new StudentService(), []);
    const schoolService = useMemo(() => new SchoolInformationService(), []);

    const [schoolInfos, setSchoolInfos] = useState<SchoolInformationResponseModel[]>([]);
    const [selectedSchoolInfoId, setSelectedSchoolInfoId] = useState("");
    const [students, setStudents] = useState<StudentResponseModel[]>([]);
    const [supervisors, setSupervisors] = useState<InternshipSupervisorModel[]>([]);
    const [registrations, setRegistrations] = useState<InternshipRegistrationModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<InternshipRegistrationModel | null>(null);
    const [detailItem, setDetailItem] = useState<InternshipRegistrationModel | null>(null);
    const [deletingItem, setDeletingItem] = useState<InternshipRegistrationModel | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        schoolService.getAll(
            {
                onSuccess: (res: any) => {
                    const list: SchoolInformationResponseModel[] = Array.isArray(res?.data)
                        ? res.data
                        : Array.isArray(res)
                        ? res
                        : [];
                    setSchoolInfos(list);
                    const active = list.find((s) => s.status === true) || list[0];
                    const activeId = active?.id_school_information || (active as any)?.id || "";
                    if (activeId) setSelectedSchoolInfoId(activeId);
                    else setLoading(false);
                },
                onError: () => setLoading(false),
            },
            { params: { limit: 50 } }
        );

        studentService.getAll(
            {
                onSuccess: (res: any) => {
                    setStudents(Array.isArray(res?.data) ? res.data : []);
                },
                onError: () => {},
            },
            { params: { limit: 500 } } as any
        );

        pklService.getAll(
            {
                onSuccess: (res: any) => {
                    setSupervisors(Array.isArray(res?.data) ? res.data : []);
                },
                onError: () => {},
            },
            { page: 1, limit: 500 }
        );
    }, [schoolService, studentService, pklService]);

    const loadRegistrations = useCallback(async () => {
        if (!selectedSchoolInfoId) return;
        setLoading(true);
        try {
            const list = await pklService.getRegistrations({
                id_school_information: selectedSchoolInfoId,
                search: search.trim() || undefined,
            });
            setRegistrations(list);
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal memuat daftar registrasi PKL");
        } finally {
            setLoading(false);
        }
    }, [pklService, selectedSchoolInfoId, search]);

    useEffect(() => {
        loadRegistrations();
    }, [loadRegistrations]);

    const handleSubmitForm = async (payload: {
        id_student: string;
        id_internship_supervisor: string;
        id_school_information: string;
        start_date: string;
        end_date: string;
        pembimbing_iduka: string;
        id_guru?: string;
        status: string;
        notes?: string;
    }) => {
        try {
            if (editingItem) {
                await pklService.updateRegistration(editingItem.id, {
                    id_internship_supervisor: payload.id_internship_supervisor,
                    start_date: payload.start_date,
                    end_date: payload.end_date,
                    pembimbing_iduka: payload.pembimbing_iduka,
                    id_guru: payload.id_guru || "",
                    status: payload.status,
                    notes: payload.notes,
                });
                snackbar.success("Registrasi PKL siswa berhasil diperbarui.");
            } else {
                await pklService.createRegistration(payload);
                snackbar.success("Siswa berhasil didaftarkan mengikuti PKL.");
            }
            setIsFormOpen(false);
            setEditingItem(null);
            loadRegistrations();
        } catch (err: any) {
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                "Gagal menyimpan registrasi PKL";
            snackbar.error(msg);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deletingItem) return;
        setDeleting(true);
        try {
            await pklService.deleteRegistration(deletingItem.id);
            snackbar.success("Registrasi PKL siswa berhasil dihapus.");
            setDeletingItem(null);
            loadRegistrations();
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal menghapus data");
        } finally {
            setDeleting(false);
        }
    };

    const renderActions = (item: InternshipRegistrationModel) => (
        <div style={{ display: "flex", gap: "4px", flexWrap: "nowrap", alignItems: "center" }}>
            <IconButton size="small" color="info" onClick={() => setDetailItem(item)} title="Detail">
                <VisibilityIcon fontSize="small" />
            </IconButton>
            <IconButton
                size="small"
                color="primary"
                onClick={() => {
                    setEditingItem(item);
                    setIsFormOpen(true);
                }}
                title="Edit"
            >
                <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => setDeletingItem(item)} title="Hapus">
                <DeleteIcon fontSize="small" />
            </IconButton>
        </div>
    );

    return (
        <>
            <DashboardHeader
                title="Registrasi Peserta PKL"
                description="Daftarkan siswa yang mengikuti kegiatan Praktik Kerja Lapangan (PKL) ke lokasi IDUKA."
            >
                <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
                    <TextField
                        select
                        size="small"
                        label="Periode"
                        value={selectedSchoolInfoId}
                        onChange={(e) => setSelectedSchoolInfoId(e.target.value)}
                        sx={{ minWidth: 185 }}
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
                        color="primary"
                        startIcon={<AddIcon />}
                        onClick={() => {
                            setEditingItem(null);
                            setIsFormOpen(true);
                        }}
                        sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, height: 40 }}
                    >
                        Registrasi Siswa PKL
                    </Button>
                </Stack>
            </DashboardHeader>

            <TableHeader
                search={search}
                onSearchChange={setSearch}
                sortBy="created_at"
                onSortByChange={() => {}}
                sortOptions={[{ label: "Terbaru", value: "created_at" }]}
                sortDir="desc"
                onSortDirChange={() => {}}
            />

            <BaseTable breakpoint={1100}>
                <TableBody
                    header={HEADERS}
                    isLoading={loading}
                    dataLength={registrations.length}
                    skeletonRows={3}
                >
                    {registrations.map((row, index) => (
                        <TableRow key={row.id} index={index} header={HEADERS} actions={renderActions(row)}>
                            <TableCell sx={{ py: 1.5 }}>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                    {row.student?.name || "-"}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                    {row.student?.class_name || "-"} • NIS: {row.student?.nis || "-"}
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ py: 1.5 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {row.supervisor?.nama_iduka || "-"}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                    {row.supervisor?.bidang_usaha || "-"}
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ py: 1.5 }}>
                                <Typography variant="body2">
                                    IDUKA: {row.pembimbing_iduka || row.supervisor?.pembimbing_iduka || "-"}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                    Guru: {row.guru_pembimbing_name || row.supervisor?.guru_pembimbing_name || "-"}
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ py: 1.5 }}>
                                <Typography variant="body2">
                                    {row.start_date} s/d {row.end_date}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Periode {row.periode}
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ py: 1.5 }}>
                                <Chip
                                    size="small"
                                    label={row.status}
                                    color={
                                        row.status === "Aktif"
                                            ? "success"
                                            : row.status === "Selesai"
                                            ? "primary"
                                            : "default"
                                    }
                                />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </BaseTable>

            <RegistrationFormDialog
                isOpen={isFormOpen}
                onClose={() => {
                    setIsFormOpen(false);
                    setEditingItem(null);
                }}
                editingItem={editingItem}
                students={students}
                supervisors={supervisors}
                schoolInfos={schoolInfos}
                defaultSchoolInfoId={selectedSchoolInfoId}
                onStudentUpdated={(updated) => {
                    setStudents((prev) =>
                        prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s))
                    );
                    loadRegistrations();
                }}
                onSubmit={handleSubmitForm}
            />

            <RegistrationDetailDialog item={detailItem} onClose={() => setDetailItem(null)} />

            <BaseDialog
                isOpen={Boolean(deletingItem)}
                onClose={() => setDeletingItem(null)}
                maxWidth="xs"
                fullWidth
            >
                <DialogHeader
                    title="Hapus Registrasi PKL"
                    description="Konfirmasi penghapusan pendaftaran PKL siswa."
                    onClose={() => setDeletingItem(null)}
                />
                <DialogBody>
                    <Box>
                        <Typography variant="body2">
                            Yakin ingin menghapus pendaftaran PKL untuk{" "}
                            <strong>{deletingItem?.student?.name}</strong> di{" "}
                            <strong>{deletingItem?.supervisor?.nama_iduka}</strong>?
                        </Typography>
                    </Box>
                </DialogBody>
                <DialogFooter>
                    <Button
                        variant="outlined"
                        onClick={() => setDeletingItem(null)}
                        disabled={deleting}
                        sx={{ textTransform: "none", borderRadius: 2 }}
                    >
                        Batal
                    </Button>
                    <Button
                        variant="contained"
                        color="error"
                        onClick={handleConfirmDelete}
                        disabled={deleting}
                        sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                    >
                        {deleting ? "Menghapus..." : "Hapus"}
                    </Button>
                </DialogFooter>
            </BaseDialog>
        </>
    );
};

export default DashboardPklRegistrasi;
