import React, { useEffect, useState } from "react";
import {
    Button,
    Chip,
    FormControl,
    Grid,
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
} from "@mui/material";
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
    const [newTypeStatus, setNewTypeStatus] = useState<"IZIN" | "SAKIT">("IZIN");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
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

    return (
        <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="sm">
            <DialogHeader title="Kelola Jenis Surat Izin" onClose={onClose} />
            <DialogBody>
                <Stack spacing={2}>
                    <Grid container spacing={1.5} alignItems="center">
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
                                    onChange={(e) => setNewTypeStatus(e.target.value as "IZIN" | "SAKIT")}
                                >
                                    <MenuItem value="IZIN">IZIN</MenuItem>
                                    <MenuItem value="SAKIT">SAKIT</MenuItem>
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
                                <TableCell sx={{ fontWeight: 700 }}>Status Kehadiran</TableCell>
                                <TableCell sx={{ fontWeight: 700, textAlign: "right" }}>Aktif</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {allTypes.map((t) => (
                                <TableRow key={t.id_letter_type}>
                                    <TableCell>{t.name}</TableCell>
                                    <TableCell>
                                        <Chip size="small" label={t.attendance_status} />
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "right" }}>
                                        <Switch checked={t.is_active} onChange={() => handleToggleType(t)} />
                                    </TableCell>
                                </TableRow>
                            ))}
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
    );
};

export default LetterTypeManagerCardDialog;
