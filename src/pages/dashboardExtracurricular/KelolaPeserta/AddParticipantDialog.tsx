import React, { useEffect, useState } from "react";
import {
    Button,
    Checkbox,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import StudentService from "@api/student/service";
import type { StudentResponseModel } from "@api/student/model";

interface Props {
    open: boolean;
    onClose: () => void;
    existingStudentIds: string[];
    onAdd: (studentIds: string[]) => Promise<void>;
}

const studentService = new StudentService();

export const AddParticipantDialog: React.FC<Props> = ({
    open,
    onClose,
    existingStudentIds,
    onAdd,
}) => {
    const [search, setSearch] = useState("");
    const [students, setStudents] = useState<StudentResponseModel[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;
        setSelectedIds([]);
        setLoading(true);
        studentService.getAll(
            {
                onSuccess: (res) => setStudents(res.data || []),
                onError: () => setStudents([]),
                onFullfilled: () => setLoading(false),
            },
            { params: { limit: 150, value: search.trim() || undefined } }
        );
    }, [open, search]);

    const existingSet = new Set(existingStudentIds);
    const availableStudents = students.filter((s) => !existingSet.has(s.id));

    const toggle = (id: string) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const handleSave = async () => {
        if (selectedIds.length === 0) return;
        setSaving(true);
        try {
            await onAdd(selectedIds);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={() => !saving && onClose()} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 700 }}>Tambah Siswa ke Ekstrakurikuler</DialogTitle>
            <DialogContent dividers>
                <Stack spacing={2}>
                    <TextField
                        size="small"
                        fullWidth
                        label="Cari siswa (Nama / NIS)"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {loading ? (
                        <Stack alignItems="center" py={3}>
                            <CircularProgress size={26} />
                        </Stack>
                    ) : availableStudents.length === 0 ? (
                        <Typography color="text.secondary" align="center" py={2}>
                            Tidak ada siswa tersedia.
                        </Typography>
                    ) : (
                        <List dense sx={{ maxHeight: 320, overflowY: "auto" }}>
                            {availableStudents.map((s) => {
                                const fullName = `${s.first_name} ${s.last_name || ""}`.trim();
                                const className = s.current_class?.name || "-";
                                return (
                                    <ListItemButton key={s.id} onClick={() => toggle(s.id)}>
                                        <ListItemIcon>
                                            <Checkbox
                                                edge="start"
                                                checked={selectedIds.includes(s.id)}
                                                tabIndex={-1}
                                                disableRipple
                                            />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={`${fullName} (${s.nis})`}
                                            secondary={`Kelas: ${className}`}
                                        />
                                    </ListItemButton>
                                );
                            })}
                        </List>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose} disabled={saving} sx={{ textTransform: "none" }}>
                    Batal
                </Button>
                <Button
                    variant="contained"
                    disabled={saving || selectedIds.length === 0}
                    onClick={handleSave}
                    sx={{ textTransform: "none", fontWeight: 600 }}
                >
                    {saving ? "Menyimpan..." : `Tambahkan (${selectedIds.length})`}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
