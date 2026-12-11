import { useEffect, useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Autocomplete,
    Box,
    Typography,
    Grid,
} from "@mui/material";
import { useSnackbar } from "notistack";
import ParentService from "@api/parent/service";
import type { LinkedStudentModel, ParentAccountResponseModel } from "@api/parent/model";
import useParentList from "../List/hook/useParentList";
import { useStudentOptions, formatStudentOptionLabel } from "../hook/useStudentOptions";

interface Props {
    parent: ParentAccountResponseModel;
    isOpen: boolean;
    onClose: () => void;
}

const UpdateParentDialog = ({ parent, isOpen, onClose }: Props) => {
    const { enqueueSnackbar } = useSnackbar();
    const { fetchParentList } = useParentList();
    const { options: studentOptions, loading: loadingStudents } = useStudentOptions(isOpen);

    const [form, setForm] = useState({
        username: parent.username || "",
        password: "",
        name: parent.name || "",
        email: parent.email || "",
        phone_number: parent.phone_number || "",
        nik: parent.nik || "",
        occupation: parent.occupation || "",
        income: parent.income || "",
    });
    const [selectedStudents, setSelectedStudents] = useState<LinkedStudentModel[]>(parent.students || []);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen && parent) {
            setForm({
                username: parent.username || "",
                password: "",
                name: parent.name || "",
                email: parent.email || "",
                phone_number: parent.phone_number || "",
                nik: parent.nik || "",
                occupation: parent.occupation || "",
                income: parent.income || "",
            });
            setSelectedStudents(parent.students || []);
        }
    }, [isOpen, parent]);

    const handleChange = (field: keyof typeof form, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.username.trim() || !form.name.trim()) {
            enqueueSnackbar("Username dan nama wajib diisi", { variant: "warning" });
            return;
        }
        setSubmitting(true);
        const service = new ParentService();
        await service.update(
            parent.id,
            {
                username: form.username.trim(),
                password: form.password.trim() ? form.password : undefined,
                name: form.name.trim(),
                email: form.email.trim() || undefined,
                phone_number: form.phone_number.trim() || undefined,
                nik: form.nik.trim() || undefined,
                occupation: form.occupation.trim() || undefined,
                income: form.income.trim() || undefined,
                student_ids: selectedStudents.map((s) => s.id),
            },
            {
                onSuccess: () => {
                    enqueueSnackbar("Akun orang tua berhasil diperbarui", { variant: "success" });
                    setSubmitting(false);
                    onClose();
                    fetchParentList();
                },
                onError: (err: any) => {
                    enqueueSnackbar(err?.message || "Gagal memperbarui akun orang tua", { variant: "error" });
                    setSubmitting(false);
                },
            }
        );
    };

    return (
        <Dialog open={isOpen} onClose={onClose} maxWidth="md" fullWidth>
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ fontWeight: 700 }}>Edit Akun Orang Tua</DialogTitle>
                <DialogContent dividers>
                    <Grid container spacing={2} sx={{ mt: 0.5 }}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                label="Username Login"
                                required
                                fullWidth
                                size="small"
                                value={form.username}
                                onChange={(e) => handleChange("username", e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                label="Password Baru (kosongkan jika tidak diubah)"
                                type="password"
                                fullWidth
                                size="small"
                                value={form.password}
                                onChange={(e) => handleChange("password", e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                label="Nama Lengkap Orang Tua"
                                required
                                fullWidth
                                size="small"
                                value={form.name}
                                onChange={(e) => handleChange("name", e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                label="NIK"
                                fullWidth
                                size="small"
                                value={form.nik}
                                onChange={(e) => handleChange("nik", e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                label="Email"
                                type="email"
                                fullWidth
                                size="small"
                                value={form.email}
                                onChange={(e) => handleChange("email", e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                label="No. Telepon / WA"
                                fullWidth
                                size="small"
                                value={form.phone_number}
                                onChange={(e) => handleChange("phone_number", e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                label="Pekerjaan"
                                fullWidth
                                size="small"
                                value={form.occupation}
                                onChange={(e) => handleChange("occupation", e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                label="Penghasilan"
                                fullWidth
                                size="small"
                                value={form.income}
                                onChange={(e) => handleChange("income", e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <Box sx={{ mt: 1 }}>
                                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                                    Kaitkan Akun Siswa (bisa pilih lebih dari satu)
                                </Typography>
                                <Autocomplete
                                    multiple
                                    options={studentOptions}
                                    loading={loadingStudents}
                                    value={selectedStudents}
                                    onChange={(_e, val) => setSelectedStudents(val)}
                                    isOptionEqualToValue={(option, value) => option.id === value.id}
                                    getOptionLabel={formatStudentOptionLabel}
                                    slotProps={{
                                        chip: {
                                            size: "small",
                                            color: "primary",
                                            variant: "outlined",
                                        },
                                    }}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            size="small"
                                            placeholder="Cari nama atau NIS siswa..."
                                        />
                                    )}
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={onClose} color="inherit" disabled={submitting}>
                        Batal
                    </Button>
                    <Button type="submit" variant="contained" disabled={submitting}>
                        {submitting ? "Menyimpan..." : "Simpan Perubahan"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default UpdateParentDialog;
