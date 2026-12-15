import React, { useEffect, useState } from "react";
import {
    Autocomplete,
    Box,
    Button,
    Divider,
    Grid,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import type { StudentResponseModel } from "@api/student/model";
import type {
    InternshipRegistrationModel,
    InternshipSupervisorModel,
} from "@api/internshipSupervisor/model";
import type { SchoolInformationResponseModel } from "@api/schoolinformation/model";

interface RegistrationFormDialogProps {
    isOpen: boolean;
    onClose: () => void;
    editingItem: InternshipRegistrationModel | null;
    students: StudentResponseModel[];
    supervisors: InternshipSupervisorModel[];
    schoolInfos: SchoolInformationResponseModel[];
    defaultSchoolInfoId: string;
    onSubmit: (payload: {
        id_student: string;
        id_internship_supervisor: string;
        id_school_information: string;
        start_date: string;
        end_date: string;
        status: string;
        notes?: string;
    }) => Promise<void>;
}

const RegistrationFormDialog: React.FC<RegistrationFormDialogProps> = ({
    isOpen,
    onClose,
    editingItem,
    students,
    supervisors,
    schoolInfos,
    defaultSchoolInfoId,
    onSubmit,
}) => {
    const [idStudent, setIdStudent] = useState("");
    const [idSupervisor, setIdSupervisor] = useState("");
    const [idSchoolInfo, setIdSchoolInfo] = useState(defaultSchoolInfoId);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [status, setStatus] = useState("Aktif");
    const [notes, setNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        if (editingItem) {
            setIdStudent(editingItem.id_student);
            setIdSupervisor(editingItem.id_internship_supervisor);
            setIdSchoolInfo(editingItem.id_school_information);
            setStartDate(editingItem.start_date || "");
            setEndDate(editingItem.end_date || "");
            setStatus(editingItem.status || "Aktif");
            setNotes(editingItem.notes || "");
        } else {
            setIdStudent("");
            setIdSupervisor("");
            setIdSchoolInfo(defaultSchoolInfoId);
            setStartDate("");
            setEndDate("");
            setStatus("Aktif");
            setNotes("");
        }
    }, [isOpen, editingItem, defaultSchoolInfoId]);

    const selectedStudent = students.find((s) => s.id === idStudent) || null;
    const selectedSupervisor = supervisors.find((s) => s.id === idSupervisor) || null;

    const handleSave = async () => {
        if (!idStudent || !idSupervisor || !idSchoolInfo || !startDate || !endDate) {
            return;
        }
        setSubmitting(true);
        try {
            await onSubmit({
                id_student: idStudent,
                id_internship_supervisor: idSupervisor,
                id_school_information: idSchoolInfo,
                start_date: startDate,
                end_date: endDate,
                status,
                notes: notes.trim() || undefined,
            });
        } finally {
            setSubmitting(false);
        }
    };

    const isFormValid = Boolean(idStudent && idSupervisor && idSchoolInfo && startDate && endDate);

    return (
        <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="md" fullWidth>
            <DialogHeader
                title={editingItem ? "Edit Registrasi PKL Siswa" : "Registrasi Siswa Mengikuti PKL"}
                description="Pilih siswa dan lokasi IDUKA tujuan PKL. Data identitas peserta otomatis diambil dari data siswa."
                onClose={onClose}
            />
            <DialogBody>
                <Grid container spacing={2} sx={{ pt: 0.5 }}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label="Periode Akademik *"
                            value={idSchoolInfo}
                            disabled={Boolean(editingItem)}
                            onChange={(e) => setIdSchoolInfo(e.target.value)}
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
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label="Status PKL *"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <MenuItem value="Aktif">Aktif</MenuItem>
                            <MenuItem value="Selesai">Selesai</MenuItem>
                            <MenuItem value="Dibatalkan">Dibatalkan</MenuItem>
                        </TextField>
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Autocomplete
                            options={students}
                            disabled={Boolean(editingItem)}
                            getOptionLabel={(opt) =>
                                `${opt.first_name} ${opt.last_name || ""}`.trim() +
                                ` (NIS: ${opt.nis || "-"} / NISN: ${opt.nisn || "-"})`
                            }
                            value={selectedStudent}
                            onChange={(_, val) => setIdStudent(val?.id || "")}
                            noOptionsText="Data siswa tidak ditemukan"
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    fullWidth
                                    size="small"
                                    label="Pilih Siswa Peserta PKL *"
                                    placeholder="Cari nama, NIS, atau NISN siswa..."
                                />
                            )}
                        />
                    </Grid>

                    {selectedStudent && (
                        <Grid size={{ xs: 12 }}>
                            <Box
                                sx={{
                                    p: 1.75,
                                    borderRadius: 2,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    bgcolor: "action.hover",
                                }}
                            >
                                <Typography variant="caption" sx={{ fontWeight: 700, display: "block", mb: 0.75 }}>
                                    RINGKASAN IDENTITAS SISWA (OTOMATIS DARI DATA SISWA)
                                </Typography>
                                <Grid container spacing={1}>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <Typography variant="body2">
                                            <strong>NIS / NISN:</strong> {selectedStudent.nis} / {selectedStudent.nisn}
                                        </Typography>
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <Typography variant="body2">
                                            <strong>NIK:</strong> {selectedStudent.nik || "-"}
                                        </Typography>
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <Typography variant="body2">
                                            <strong>Jenis Kelamin:</strong> {selectedStudent.gender === "L" ? "Laki-laki" : selectedStudent.gender === "P" ? "Perempuan" : "-"}
                                        </Typography>
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <Typography variant="body2">
                                            <strong>Gol. Darah:</strong> {selectedStudent.blood_type || "-"}
                                        </Typography>
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <Typography variant="body2">
                                            <strong>No. HP:</strong> {selectedStudent.phone_number || "-"}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Box>
                        </Grid>
                    )}

                    <Grid size={{ xs: 12 }}>
                        <Divider sx={{ my: 0.25 }} />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Autocomplete
                            options={supervisors.filter((s) => s.status !== false)}
                            getOptionLabel={(opt) =>
                                `${opt.nama_iduka} — Pembimbing IDUKA: ${opt.pembimbing_iduka || opt.nama_pembimbing_1 || "-"}`
                            }
                            value={selectedSupervisor}
                            onChange={(_, val) => setIdSupervisor(val?.id || "")}
                            noOptionsText="Belum ada data IDUKA / Pembimbing PKL"
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    fullWidth
                                    size="small"
                                    label="Tempat PKL (IDUKA) *"
                                    placeholder="Pilih nama IDUKA tujuan PKL..."
                                />
                            )}
                        />
                    </Grid>

                    {selectedSupervisor && (
                        <Grid size={{ xs: 12 }}>
                            <Box
                                sx={{
                                    p: 1.75,
                                    borderRadius: 2,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    bgcolor: "action.hover",
                                }}
                            >
                                <Stack spacing={0.5}>
                                    <Typography variant="body2">
                                        <strong>Bidang Usaha:</strong> {selectedSupervisor.bidang_usaha}
                                    </Typography>
                                    <Typography variant="body2">
                                        <strong>Pembimbing IDUKA:</strong> {selectedSupervisor.pembimbing_iduka || selectedSupervisor.nama_pembimbing_1 || "-"}
                                    </Typography>
                                    <Typography variant="body2">
                                        <strong>Guru Pembimbing Sekolah:</strong> {selectedSupervisor.guru_pembimbing_name || "-"}
                                    </Typography>
                                    <Typography variant="body2">
                                        <strong>Alamat IDUKA:</strong> {selectedSupervisor.alamat}
                                    </Typography>
                                </Stack>
                            </Box>
                        </Grid>
                    )}

                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            size="small"
                            type="date"
                            label="Tanggal Mulai PKL *"
                            slotProps={{ inputLabel: { shrink: true } }}
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            size="small"
                            type="date"
                            label="Tanggal Selesai PKL *"
                            slotProps={{ inputLabel: { shrink: true } }}
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            size="small"
                            multiline
                            minRows={2}
                            label="Catatan Penempatan (Opsional)"
                            placeholder="Misal: Penempatan divisi jaringan / administrasi..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </Grid>
                </Grid>
            </DialogBody>
            <DialogFooter>
                <Button
                    variant="outlined"
                    onClick={onClose}
                    disabled={submitting}
                    sx={{ textTransform: "none", borderRadius: 2 }}
                >
                    Batal
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={!isFormValid || submitting}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                >
                    {submitting ? "Menyimpan..." : editingItem ? "Simpan Perubahan" : "Daftarkan Siswa"}
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default RegistrationFormDialog;
