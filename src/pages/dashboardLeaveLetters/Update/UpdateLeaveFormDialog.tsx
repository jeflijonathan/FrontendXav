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
import type { LeaveLetterItem, LeaveLetterStatus, LetterTypeItem } from "@api/dailyAttendance/model";

interface UpdateLeaveFormDialogProps {
    target: LeaveLetterItem;
    letterTypes: LetterTypeItem[];
    letterTypeId: string;
    onLetterTypeChange: (val: string) => void;
    startDate: string;
    onStartDateChange: (val: string) => void;
    endDate: string;
    onEndDateChange: (val: string) => void;
    reason: string;
    onReasonChange: (val: string) => void;
    status: LeaveLetterStatus;
    onStatusChange: (val: LeaveLetterStatus) => void;
    rejectionReason: string;
    onRejectionReasonChange: (val: string) => void;
    proofFile: File | null;
    onProofFileChange: (file: File | null) => void;
    initialProofUrl: string | null;
}

const UpdateLeaveFormDialog: React.FC<UpdateLeaveFormDialogProps> = ({
    target,
    letterTypes,
    letterTypeId,
    onLetterTypeChange,
    startDate,
    onStartDateChange,
    endDate,
    onEndDateChange,
    reason,
    onReasonChange,
    status,
    onStatusChange,
    rejectionReason,
    onRejectionReasonChange,
    proofFile,
    onProofFileChange,
    initialProofUrl,
}) => {
    return (
        <DialogBody>
            <Stack spacing={2} sx={{ mt: 0.5 }}>
                <Alert severity="info">
                    <strong>Siswa:</strong> {target.student_name} (NIS: {target.student_nis}) •{" "}
                    <strong>Kelas:</strong> {target.class_name}
                </Alert>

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
                        <FormControl fullWidth size="small">
                            <InputLabel>Status Surat</InputLabel>
                            <Select
                                value={status}
                                label="Status Surat"
                                onChange={(e) => onStatusChange(e.target.value as LeaveLetterStatus)}
                            >
                                <MenuItem value="Menunggu">Menunggu</MenuItem>
                                <MenuItem value="Dikonfirmasi">Dikonfirmasi (Masuk Absensi & Buku Induk)</MenuItem>
                                <MenuItem value="Ditolak">Ditolak</MenuItem>
                                <MenuItem value="Dibatalkan">Dibatalkan</MenuItem>
                            </Select>
                        </FormControl>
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

                <WordDescriptionEditor
                    label="Alasan Ketidakhadiran"
                    required
                    value={reason}
                    onChange={onReasonChange}
                    rows={4}
                />

                {status === "Ditolak" && (
                    <TextField
                        fullWidth
                        multiline
                        rows={2}
                        size="small"
                        label="Alasan Penolakan (opsional)"
                        value={rejectionReason}
                        onChange={(e) => onRejectionReasonChange(e.target.value)}
                    />
                )}

                <Box>
                    <UploadFileDropzone
                        value={proofFile}
                        onFileChange={onProofFileChange}
                        accept="image/*,application/pdf"
                        label="Bukti Surat (Foto / PDF)"
                        helperText="Klik foto untuk memperbesar • Klik area luar untuk mengganti file bukti surat"
                        initialUrl={initialProofUrl}
                        enableCrop={false}
                    />
                </Box>
            </Stack>
        </DialogBody>
    );
};

export default UpdateLeaveFormDialog;
