import React from "react";
import {
    Alert,
    Box,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
} from "@mui/material";
import { DialogBody } from "@components/Dialog";
import UploadFileDropzone from "@components/Input/UploadFile";
import WordDescriptionEditor from "@components/WordEditor/WordDescriptionEditor";
import type { LeaveFormContextResponse, LeaveFormStudentOption, LetterTypeItem } from "@api/dailyAttendance/model";

interface CreateLeaveFormDialogProps {
    context: LeaveFormContextResponse | null;
    letterTypes: LetterTypeItem[];
    classStudents: LeaveFormStudentOption[];
    classId: string;
    onClassChange: (id: string) => void;
    studentId: string;
    onStudentChange: (id: string) => void;
    letterTypeId: string;
    onLetterTypeChange: (id: string) => void;
    startDate: string;
    onStartDateChange: (val: string) => void;
    endDate: string;
    onEndDateChange: (val: string) => void;
    reason: string;
    onReasonChange: (val: string) => void;
    proofFile: File | null;
    onProofFileChange: (file: File | null) => void;
}

const CreateLeaveFormDialog: React.FC<CreateLeaveFormDialogProps> = ({
    context,
    letterTypes,
    classStudents,
    classId,
    onClassChange,
    studentId,
    onStudentChange,
    letterTypeId,
    onLetterTypeChange,
    startDate,
    onStartDateChange,
    endDate,
    onEndDateChange,
    reason,
    onReasonChange,
    proofFile,
    onProofFileChange,
}) => {
    return (
        <DialogBody>
            <Stack spacing={2} sx={{ mt: 0.5 }}>
                {context?.is_siswa ? (
                    <Alert severity="info">
                        <strong>Siswa:</strong> {context.detected_student?.name || "-"} (NIS:{" "}
                        {context.detected_student?.nis || "-"}) • <strong>Kelas:</strong>{" "}
                        {context.detected_class?.name || "-"} (terdeteksi otomatis)
                    </Alert>
                ) : (
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <FormControl
                                fullWidth
                                size="small"
                                disabled={Boolean(context?.is_pengurus_kelas && !context?.can_verify)}
                            >
                                <InputLabel>Kelas</InputLabel>
                                <Select
                                    value={classId}
                                    label="Kelas"
                                    onChange={(e) => {
                                        onClassChange(e.target.value);
                                        onStudentChange("");
                                    }}
                                >
                                    {(context?.classes || []).map((c) => (
                                        <MenuItem key={c.id_class} value={c.id_class}>
                                            {c.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Siswa</InputLabel>
                                <Select
                                    value={studentId}
                                    label="Siswa"
                                    onChange={(e) => onStudentChange(e.target.value)}
                                >
                                    {classStudents.map((st) => (
                                        <MenuItem key={st.id_student} value={st.id_student}>
                                            {st.name} (NIS: {st.nis})
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                )}

                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Jenis Surat</InputLabel>
                            <Select
                                value={letterTypeId}
                                label="Jenis Surat"
                                onChange={(e) => onLetterTypeChange(e.target.value)}
                            >
                                {letterTypes.map((lt) => (
                                    <MenuItem key={lt.id_letter_type} value={lt.id_letter_type}>
                                        {lt.name} ({lt.attendance_status})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Tanggal Pengajuan (Otomatis)"
                            value={context?.today || ""}
                            slotProps={{ input: { readOnly: true } }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            size="small"
                            type="date"
                            label="Tanggal Mulai Izin"
                            slotProps={{ inputLabel: { shrink: true } }}
                            value={startDate}
                            onChange={(e) => onStartDateChange(e.target.value)}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            size="small"
                            type="date"
                            label="Tanggal Selesai Izin"
                            slotProps={{ inputLabel: { shrink: true } }}
                            value={endDate}
                            onChange={(e) => onEndDateChange(e.target.value)}
                        />
                    </Grid>
                </Grid>

                <Box>
                    <WordDescriptionEditor
                        label="Alasan Ketidakhadiran"
                        required
                        value={reason}
                        onChange={onReasonChange}
                        placeholder="Tuliskan alasan sakit/izin/kegiatan secara jelas..."
                        rows={4}
                    />
                </Box>

                <Box>
                    <UploadFileDropzone
                        value={proofFile}
                        onFileChange={onProofFileChange}
                        accept="image/*,application/pdf"
                        label="Bukti Surat (Foto / PDF)"
                        helperText="Drag & drop foto atau PDF surat izin di sini, atau klik untuk memilih"
                        enableCrop={false}
                    />
                </Box>
            </Stack>
        </DialogBody>
    );
};

export default CreateLeaveFormDialog;
