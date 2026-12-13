import React, { useEffect, useState } from "react";
import {
    Avatar,
    Box,
    Button,
    Chip,
    FormControl,
    Grid,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import { Check, Close, DeleteOutlined, Edit } from "@mui/icons-material";
import { BaseDialog, DialogHeader, DialogBody, DialogFooter } from "@components/Dialog";
import dailyAttendanceService from "@api/dailyAttendance/service";
import type { LetterTypeItem } from "@api/dailyAttendance/model";
import { snackbar } from "@utils/snackbar";
import useDashboardLeaveLetterStore from "../store";

interface LetterTypeManagerCardDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

const LetterTypeManagerCardDialog: React.FC<LetterTypeManagerCardDialogProps> = ({
    isOpen,
    onClose,
}) => {
    const { setState } = useDashboardLeaveLetterStore();
    const [allTypes, setAllTypes] = useState<LetterTypeItem[]>([]);
    const [newTypeName, setNewTypeName] = useState("");
    const [newTypeStatus, setNewTypeStatus] = useState<"IZIN" | "SAKIT" | "HADIR">("IZIN");
    const [saving, setSaving] = useState(false);

    // Inline edit state
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState("");
    const [editStatus, setEditStatus] = useState<"IZIN" | "SAKIT" | "HADIR">("IZIN");
    const [updating, setUpdating] = useState(false);

    // Delete confirmation state
    const [deleteTarget, setDeleteTarget] = useState<LetterTypeItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setEditingId(null);
            setDeleteTarget(null);
            return;
        }
        dailyAttendanceService
            .getLetterTypes(true)
            .then(setAllTypes)
            .catch(() => snackbar.error("Gagal memuat daftar jenis surat."));
    }, [isOpen]);

    const syncTypes = async () => {
        const [all, active] = await Promise.all([
            dailyAttendanceService.getLetterTypes(true),
            dailyAttendanceService.getLetterTypes(false),
        ]);
        setAllTypes(all);
        setState({ letterTypes: active });
    };

    const handleCreateType = async () => {
        if (!newTypeName.trim()) {
            snackbar.error("Nama jenis surat wajib diisi.");
            return;
        }
        setSaving(true);
        try {
            await dailyAttendanceService.createLetterType({
                name: newTypeName.trim(),
                attendance_status: newTypeStatus,
            });
            setNewTypeName("");
            await syncTypes();
            snackbar.success("Jenis surat baru berhasil ditambahkan.");
        } catch (err: any) {
            snackbar.error(err?.response?.data?.message || err?.message || "Gagal menambah jenis surat.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleType = async (item: LetterTypeItem) => {
        try {
            await dailyAttendanceService.toggleLetterType(item.id_letter_type, !item.is_active);
            await syncTypes();
        } catch (err: any) {
            snackbar.error(err?.response?.data?.message || err?.message || "Gagal mengubah status jenis surat.");
        }
    };

    const startEdit = (item: LetterTypeItem) => {
        setEditingId(item.id_letter_type);
        setEditName(item.name);
        setEditStatus((item.attendance_status as "IZIN" | "SAKIT" | "HADIR") || "IZIN");
    };

    const handleSaveEdit = async () => {
        if (!editingId) return;
        if (!editName.trim()) {
            snackbar.error("Nama jenis surat wajib diisi.");
            return;
        }
        setUpdating(true);
        try {
            await dailyAttendanceService.updateLetterType(editingId, {
                name: editName.trim(),
                attendance_status: editStatus,
            });
            setEditingId(null);
            await syncTypes();
            snackbar.success("Jenis surat berhasil diperbarui.");
        } catch (err: any) {
            snackbar.error(
                err?.response?.data?.detail ||
                    err?.response?.data?.message ||
                    err?.message ||
                    "Gagal memperbarui jenis surat."
            );
        } finally {
            setUpdating(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await dailyAttendanceService.deleteLetterType(deleteTarget.id_letter_type);
            setDeleteTarget(null);
            await syncTypes();
            snackbar.success("Jenis surat berhasil dihapus.");
        } catch (err: any) {
            snackbar.error(
                err?.response?.data?.detail ||
                    err?.response?.data?.message ||
                    err?.message ||
                    "Gagal menghapus jenis surat."
            );
        } finally {
            setDeleting(false);
        }
    };

    return (
        <>
            <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="md">
                <DialogHeader title="Kelola Jenis Surat Izin" onClose={onClose} />
                <DialogBody>
                    <Stack spacing={2}>
                        <Grid container spacing={1.5} sx={{ alignItems: "center" }}>
                            <Grid size={{ xs: 12, sm: 5 }}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    label="Nama Jenis Surat Baru"
                                    placeholder="Misal: Surat Dispensasi"
                                    value={newTypeName}
                                    onChange={(e) => setNewTypeName(e.target.value)}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Status Absensi</InputLabel>
                                    <Select
                                        value={newTypeStatus}
                                        label="Status Absensi"
                                        onChange={(e) => setNewTypeStatus(e.target.value as "IZIN" | "SAKIT" | "HADIR")}
                                    >
                                        <MenuItem value="IZIN">IZIN</MenuItem>
                                        <MenuItem value="SAKIT">SAKIT</MenuItem>
                                        <MenuItem value="HADIR">HADIR</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    disableElevation
                                    disabled={saving}
                                    onClick={handleCreateType}
                                    sx={{ textTransform: "none", borderRadius: "8px" }}
                                >
                                    Tambah
                                </Button>
                            </Grid>
                        </Grid>

                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700 }}>Jenis Surat</TableCell>
                                    <TableCell sx={{ fontWeight: 700, width: 150 }}>Status Kehadiran</TableCell>
                                    <TableCell sx={{ fontWeight: 700, textAlign: "center", width: 90 }}>Aktif</TableCell>
                                    <TableCell sx={{ fontWeight: 700, textAlign: "right", width: 110 }}>Aksi</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {allTypes.map((t) => {
                                    const isEditing = editingId === t.id_letter_type;
                                    return (
                                        <TableRow key={t.id_letter_type}>
                                            <TableCell>
                                                {isEditing ? (
                                                    <TextField
                                                        fullWidth
                                                        size="small"
                                                        value={editName}
                                                        onChange={(e) => setEditName(e.target.value)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter") handleSaveEdit();
                                                            if (e.key === "Escape") setEditingId(null);
                                                        }}
                                                    />
                                                ) : (
                                                    t.name
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {isEditing ? (
                                                    <Select
                                                        fullWidth
                                                        size="small"
                                                        value={editStatus}
                                                        onChange={(e) =>
                                                            setEditStatus(e.target.value as "IZIN" | "SAKIT" | "HADIR")
                                                        }
                                                    >
                                                        <MenuItem value="IZIN">IZIN</MenuItem>
                                                        <MenuItem value="SAKIT">SAKIT</MenuItem>
                                                        <MenuItem value="HADIR">HADIR</MenuItem>
                                                    </Select>
                                                ) : (
                                                    <Chip
                                                        size="small"
                                                        label={t.attendance_status}
                                                        color={
                                                            t.attendance_status === "HADIR"
                                                                ? "success"
                                                                : t.attendance_status === "SAKIT"
                                                                ? "warning"
                                                                : "info"
                                                        }
                                                        variant="outlined"
                                                    />
                                                )}
                                            </TableCell>
                                            <TableCell sx={{ textAlign: "center" }}>
                                                <Switch
                                                    checked={t.is_active}
                                                    disabled={isEditing}
                                                    onChange={() => handleToggleType(t)}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ textAlign: "right" }}>
                                                {isEditing ? (
                                                    <Stack direction="row" spacing={0.5} sx={{ justifyContent: "flex-end" }}>
                                                        <Tooltip title="Simpan">
                                                            <IconButton
                                                                size="small"
                                                                color="success"
                                                                disabled={updating}
                                                                onClick={handleSaveEdit}
                                                            >
                                                                <Check fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Batal">
                                                            <IconButton
                                                                size="small"
                                                                color="inherit"
                                                                disabled={updating}
                                                                onClick={() => setEditingId(null)}
                                                            >
                                                                <Close fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Stack>
                                                ) : (
                                                    <Stack direction="row" spacing={0.5} sx={{ justifyContent: "flex-end" }}>
                                                        <Tooltip title="Edit Jenis Surat & Status">
                                                            <IconButton
                                                                size="small"
                                                                color="primary"
                                                                onClick={() => startEdit(t)}
                                                            >
                                                                <Edit fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Hapus Jenis Surat">
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                onClick={() => {
                                                                    if (document.activeElement instanceof HTMLElement) {
                                                                        document.activeElement.blur();
                                                                    }
                                                                    setDeleteTarget(t);
                                                                }}
                                                            >
                                                                <DeleteOutlined fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Stack>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </Stack>
                </DialogBody>
                <DialogFooter>
                    <Button
                        onClick={onClose}
                        variant="contained"
                        disableElevation
                        sx={{ borderRadius: "8px", textTransform: "none", px: 3 }}
                    >
                        Tutup
                    </Button>
                </DialogFooter>
            </BaseDialog>

            {/* Konfirmasi Hapus Jenis Surat */}
            <BaseDialog
                isOpen={Boolean(deleteTarget)}
                onClose={() => !deleting && setDeleteTarget(null)}
                maxWidth="xs"
            >
                <DialogHeader
                    title="Konfirmasi Hapus Jenis Surat"
                    onClose={() => !deleting && setDeleteTarget(null)}
                />
                <DialogBody>
                    <Box sx={{ textAlign: "center", py: 2 }}>
                        <Avatar
                            sx={{
                                width: 56,
                                height: 56,
                                bgcolor: "rgba(239, 68, 68, 0.1)",
                                color: "error.main",
                                mx: "auto",
                                mb: 2,
                                border: "1.5px solid",
                                borderColor: "error.light",
                            }}
                        >
                            <DeleteOutlined sx={{ fontSize: 30 }} />
                        </Avatar>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }} gutterBottom>
                            Hapus Jenis Surat?
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Apakah Anda yakin ingin menghapus jenis surat{" "}
                            <strong>"{deleteTarget?.name || "-"}"</strong> (Status:{" "}
                            <strong>{deleteTarget?.attendance_status}</strong>)?
                        </Typography>
                    </Box>
                </DialogBody>
                <DialogFooter>
                    <Button
                        onClick={() => setDeleteTarget(null)}
                        color="inherit"
                        disabled={deleting}
                        sx={{ textTransform: "none", borderRadius: "8px" }}
                    >
                        Batal
                    </Button>
                    <Button
                        variant="contained"
                        color="error"
                        onClick={handleConfirmDelete}
                        disabled={deleting}
                        sx={{ borderRadius: "8px", textTransform: "none", px: 2.5, fontWeight: 600 }}
                    >
                        {deleting ? "Menghapus..." : "Ya, Hapus"}
                    </Button>
                </DialogFooter>
            </BaseDialog>
        </>
    );
};

export default LetterTypeManagerCardDialog;
