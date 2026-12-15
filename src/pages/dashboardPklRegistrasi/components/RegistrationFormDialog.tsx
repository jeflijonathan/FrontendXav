import React, { useEffect, useMemo, useState } from "react";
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
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import PhoneNumberInput from "@components/Input/PhoneNumberInput";
import EncryptedKtpUpload from "@components/Input/EncryptedKtpUpload";
import usePembimbingEmployees from "../../dashboardInternshipSupervisor/hook/usePembimbingEmployees";
import StudentService from "@api/student/service";
import type { StudentResponseModel } from "@api/student/model";
import type {
    InternshipRegistrationModel,
    InternshipSupervisorModel,
} from "@api/internshipSupervisor/model";
import type { SchoolInformationResponseModel } from "@api/schoolinformation/model";
import { snackbar } from "@utils/snackbar";

interface RegistrationFormDialogProps {
    isOpen: boolean;
    onClose: () => void;
    editingItem: InternshipRegistrationModel | null;
    students: StudentResponseModel[];
    supervisors: InternshipSupervisorModel[];
    schoolInfos: SchoolInformationResponseModel[];
    defaultSchoolInfoId: string;
    onStudentUpdated?: (updated: StudentResponseModel) => void;
    onSubmit: (payload: {
        id_student: string;
        id_internship_supervisor: string;
        id_school_information: string;
        start_date: string;
        end_date: string;
        pembimbing_iduka: string;
        id_guru?: string;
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
    onStudentUpdated,
    onSubmit,
}) => {
    const studentService = useMemo(() => new StudentService(), []);
    const { pembimbingEmployees } = usePembimbingEmployees();
    const [idStudent, setIdStudent] = useState("");
    const [idSupervisor, setIdSupervisor] = useState("");
    const [idSchoolInfo, setIdSchoolInfo] = useState(defaultSchoolInfoId);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [pembimbingIduka, setPembimbingIduka] = useState("");
    const [idGuru, setIdGuru] = useState("");
    const [status, setStatus] = useState("Aktif");
    const [notes, setNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Inline edit data siswa
    const [editingStudent, setEditingStudent] = useState(false);
    const [savingStudent, setSavingStudent] = useState(false);
    const [studentNik, setStudentNik] = useState("");
    const [studentBloodType, setStudentBloodType] = useState("");
    const [studentPhone, setStudentPhone] = useState("");
    const [studentBirthPlace, setStudentBirthPlace] = useState("");
    const [studentBirthDate, setStudentBirthDate] = useState("");
    const [studentAddress, setStudentAddress] = useState("");
    const [studentKtpPhotoId, setStudentKtpPhotoId] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen) return;
        if (editingItem) {
            setIdStudent(editingItem.id_student);
            setIdSupervisor(editingItem.id_internship_supervisor);
            setIdSchoolInfo(editingItem.id_school_information);
            setStartDate(editingItem.start_date || "");
            setEndDate(editingItem.end_date || "");
            setPembimbingIduka(
                editingItem.pembimbing_iduka || editingItem.supervisor?.pembimbing_iduka || ""
            );
            setIdGuru(editingItem.id_guru || "");
            setStatus(editingItem.status || "Aktif");
            setNotes(editingItem.notes || "");
        } else {
            setIdStudent("");
            setIdSupervisor("");
            setIdSchoolInfo(defaultSchoolInfoId);
            setStartDate("");
            setEndDate("");
            setPembimbingIduka("");
            setIdGuru("");
            setStatus("Aktif");
            setNotes("");
        }
    }, [isOpen, editingItem, defaultSchoolInfoId]);

    const selectedStudent = students.find((s) => s.id === idStudent) || null;
    const selectedSupervisor = supervisors.find((s) => s.id === idSupervisor) || null;

    useEffect(() => {
        setEditingStudent(false);
        if (selectedStudent) {
            setStudentNik(selectedStudent.nik || "");
            setStudentBloodType(selectedStudent.blood_type || "");
            setStudentPhone(selectedStudent.phone_number || "");
            setStudentBirthPlace(selectedStudent.birth_place || "");
            setStudentBirthDate(selectedStudent.birth_date || "");
            setStudentAddress(selectedStudent.address || "");
            setStudentKtpPhotoId(selectedStudent.ktp_photo_id || null);
        }
    }, [selectedStudent?.id]);

    const handleSaveStudentInline = async () => {
        if (!selectedStudent) return;
        const cleanNik = studentNik.trim();
        if (cleanNik && !/^\d{16}$/.test(cleanNik)) {
            snackbar.error("NIK harus 16 digit angka.");
            return;
        }
        setSavingStudent(true);
        await studentService.update(
            selectedStudent.id,
            {
                nik: (cleanNik || null) as any,
                blood_type: (studentBloodType || null) as any,
                phone_number: (studentPhone.trim() || null) as any,
                birth_place: (studentBirthPlace.trim() || null) as any,
                birth_date: (studentBirthDate || null) as any,
                address: (studentAddress.trim() || null) as any,
                ktp_photo_id: studentKtpPhotoId,
            },
            {
                onSuccess: (updated) => {
                    snackbar.success("Data siswa berhasil diperbarui.");
                    setEditingStudent(false);
                    onStudentUpdated?.(updated);
                },
                onError: (err: any) => {
                    snackbar.error(err?.message || "Gagal memperbarui data siswa");
                },
                onFullfilled: () => setSavingStudent(false),
            }
        );
    };

    const handleSave = async () => {
        if (!idStudent || !idSupervisor || !idSchoolInfo || !startDate || !endDate || !pembimbingIduka.trim()) {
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
                pembimbing_iduka: pembimbingIduka.trim(),
                id_guru: idGuru.trim() || undefined,
                status,
                notes: notes.trim() || undefined,
            });
        } finally {
            setSubmitting(false);
        }
    };

    const isFormValid = Boolean(
        idStudent && idSupervisor && idSchoolInfo && startDate && endDate && pembimbingIduka.trim()
    );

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
                                <Stack
                                    direction="row"
                                    justifyContent="space-between"
                                    alignItems="center"
                                    sx={{ mb: 1 }}
                                >
                                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                                        RINGKASAN IDENTITAS SISWA (OTOMATIS DARI DATA SISWA)
                                    </Typography>
                                    {!editingStudent && (
                                        <Button
                                            size="small"
                                            variant="text"
                                            startIcon={<EditIcon sx={{ fontSize: 15 }} />}
                                            onClick={() => setEditingStudent(true)}
                                            sx={{ textTransform: "none", fontWeight: 700, py: 0.25 }}
                                        >
                                            Perbarui Data Siswa
                                        </Button>
                                    )}
                                </Stack>

                                {!editingStudent ? (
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
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <Typography variant="body2">
                                                <strong>TTL:</strong> {selectedStudent.birth_place || "-"}, {selectedStudent.birth_date || "-"}
                                            </Typography>
                                        </Grid>
                                    </Grid>
                                ) : (
                                    <Grid container spacing={1.5} sx={{ pt: 0.5 }}>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                label="NIK"
                                                value={studentNik}
                                                slotProps={{ htmlInput: { maxLength: 16 } }}
                                                error={Boolean(studentNik.trim() && !/^\d{16}$/.test(studentNik.trim()))}
                                                helperText={
                                                    studentNik.trim() && !/^\d{16}$/.test(studentNik.trim())
                                                        ? "NIK harus tepat 16 digit angka"
                                                        : undefined
                                                }
                                                onChange={(e) =>
                                                    setStudentNik(e.target.value.replace(/\D/g, "").slice(0, 16))
                                                }
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <TextField
                                                select
                                                fullWidth
                                                size="small"
                                                label="Golongan Darah"
                                                value={studentBloodType}
                                                onChange={(e) => setStudentBloodType(e.target.value)}
                                            >
                                                <MenuItem value="">-</MenuItem>
                                                <MenuItem value="A">A</MenuItem>
                                                <MenuItem value="B">B</MenuItem>
                                                <MenuItem value="AB">AB</MenuItem>
                                                <MenuItem value="O">O</MenuItem>
                                            </TextField>
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <PhoneNumberInput
                                                fullWidth
                                                size="small"
                                                label="No. HP Siswa"
                                                value={studentPhone}
                                                onChange={setStudentPhone}
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                label="Tempat Lahir"
                                                value={studentBirthPlace}
                                                onChange={(e) => setStudentBirthPlace(e.target.value)}
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                type="date"
                                                label="Tanggal Lahir"
                                                slotProps={{ inputLabel: { shrink: true } }}
                                                value={studentBirthDate}
                                                onChange={(e) => setStudentBirthDate(e.target.value)}
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                label="Alamat"
                                                value={studentAddress}
                                                onChange={(e) => setStudentAddress(e.target.value)}
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12 }}>
                                            <EncryptedKtpUpload
                                                value={studentKtpPhotoId}
                                                onChange={setStudentKtpPhotoId}
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12 }}>
                                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    disabled={savingStudent}
                                                    onClick={() => setEditingStudent(false)}
                                                    sx={{ textTransform: "none", borderRadius: 1.5 }}
                                                >
                                                    Batal
                                                </Button>
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    startIcon={<SaveIcon fontSize="small" />}
                                                    disabled={savingStudent}
                                                    onClick={handleSaveStudentInline}
                                                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                                                >
                                                    {savingStudent ? "Menyimpan..." : "Simpan Data Siswa"}
                                                </Button>
                                            </Stack>
                                        </Grid>
                                    </Grid>
                                )}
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
                                `${opt.nama_iduka}${opt.bidang_usaha ? ` (${opt.bidang_usaha})` : ""}`
                            }
                            value={selectedSupervisor}
                            onChange={(_, val) => {
                                setIdSupervisor(val?.id || "");
                                if (!editingItem && val?.id_guru && !idGuru) {
                                    setIdGuru(val.id_guru);
                                }
                            }}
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
                            label="Nama Pembimbing IDUKA *"
                            placeholder="Masukkan nama pembimbing dari pihak IDUKA untuk siswa ini..."
                            value={pembimbingIduka}
                            onChange={(e) => setPembimbingIduka(e.target.value)}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <Autocomplete
                            options={pembimbingEmployees}
                            getOptionLabel={(opt) =>
                                opt.formatted_name ||
                                `${opt.first_name || ""} ${opt.last_name || ""}`.trim() ||
                                opt.niy ||
                                ""
                            }
                            value={pembimbingEmployees.find((e) => e.id === idGuru) || null}
                            onChange={(_, val) => setIdGuru(val?.id || "")}
                            noOptionsText="Belum ada pegawai dengan role Guru Pembimbing"
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    fullWidth
                                    size="small"
                                    label="Guru Pembimbing Sekolah"
                                    placeholder="Pilih 1 guru pembimbing..."
                                />
                            )}
                        />
                    </Grid>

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
