import React, { useState } from "react";
import { Alert, Button, CircularProgress, MenuItem, Stack, TextField } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import { snackbar } from "@utils/snackbar";
import LogbookFaceVerifyDialog from "../../dashboardPklLogbook/Verify/LogbookFaceVerifyDialog";
import {
    getNowHHMM,
    getTodayIso,
    STATUS_OPTIONS,
    validateAddAttendanceInput,
} from "../utils/attendanceHelpers";

interface AddAttendanceDialogProps {
    isOpen: boolean;
    isStudent: boolean;
    studentName?: string;
    workplaceName?: string;
    workplaceLat?: number | null;
    workplaceLng?: number | null;
    radiusMeters?: number;
    saving: boolean;
    onClose: () => void;
    onSubmit: (payload: {
        date: string;
        status: string;
        jamDatang: string;
        jamPulang: string;
        ket: string;
        latitude?: number;
        longitude?: number;
        face_image_base64?: string;
        liveness_image_base64?: string;
        liveness_challenge?: string;
    }) => Promise<boolean>;
}

export const AddAttendanceDialog: React.FC<AddAttendanceDialogProps> = ({
    isOpen,
    isStudent,
    studentName,
    workplaceName,
    workplaceLat,
    workplaceLng,
    radiusMeters = 100,
    saving,
    onClose,
    onSubmit,
}) => {
    const [date, setDate] = useState<string>(getTodayIso);
    const [status, setStatus] = useState<string>("HADIR");
    const [jamDatang, setJamDatang] = useState<string>(getNowHHMM);
    const [jamPulang, setJamPulang] = useState<string>("");
    const [ket, setKet] = useState<string>("");
    const [verifyOpen, setVerifyOpen] = useState(false);

    const needsVerification = isStudent && status === "HADIR";

    const handleSaveClick = async () => {
        const errMsg = validateAddAttendanceInput({ date, status, jamDatang, jamPulang });
        if (errMsg) {
            snackbar.error(errMsg);
            return;
        }
        if (needsVerification) {
            setVerifyOpen(true);
            return;
        }
        const ok = await onSubmit({ date, status, jamDatang, jamPulang, ket });
        if (ok) {
            setKet("");
        }
    };

    const handleVerifiedSubmit = async (verifyPayload: {
        latitude: number;
        longitude: number;
        face_image_base64: string;
        liveness_image_base64: string;
        liveness_challenge: string;
    }) => {
        const ok = await onSubmit({
            date,
            status,
            jamDatang,
            jamPulang,
            ket,
            ...verifyPayload,
        });
        if (!ok) {
            throw new Error("Gagal menyimpan presensi. Periksa kembali verifikasi wajah atau lokasi.");
        }
        setVerifyOpen(false);
        setKet("");
    };

    return (
        <>
            <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="sm" fullWidth>
                <DialogHeader
                    title="Tambah Kehadiran Peserta PKL"
                    description={`${studentName || ""} — ${workplaceName || ""}`}
                    onClose={onClose}
                />
                <DialogBody sx={{ pt: 2.5 }}>
                    <Stack spacing={2}>
                        <TextField
                            type="date"
                            size="small"
                            label="Tanggal Kehadiran *"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            slotProps={{ inputLabel: { shrink: true } }}
                            fullWidth
                        />
                        <TextField
                            select
                            size="small"
                            label="Status Kehadiran *"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            fullWidth
                        >
                            {STATUS_OPTIONS.filter((o) => o.value !== "").map((opt) => (
                                <MenuItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                </MenuItem>
                            ))}
                        </TextField>
                        {status === "HADIR" && (
                            <>
                                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                                    <TextField
                                        type="time"
                                        size="small"
                                        label="Jam Datang *"
                                        value={jamDatang}
                                        onChange={(e) => setJamDatang(e.target.value)}
                                        slotProps={{ inputLabel: { shrink: true } }}
                                        fullWidth
                                    />
                                    <TextField
                                        type="time"
                                        size="small"
                                        label="Jam Pulang *"
                                        value={jamPulang}
                                        onChange={(e) => setJamPulang(e.target.value)}
                                        slotProps={{ inputLabel: { shrink: true } }}
                                        fullWidth
                                    />
                                </Stack>
                                {isStudent && (
                                    <Alert severity="info">
                                        Mencatat Jam Datang &amp; Pulang wajib melewati verifikasi <strong>Lokasi GPS</strong> (radius {radiusMeters}m) dan <strong>Wajah + Liveness Kamera Langsung</strong>.
                                    </Alert>
                                )}
                            </>
                        )}
                        {status !== "LIBUR" && (
                            <TextField
                                size="small"
                                multiline
                                minRows={2}
                                label={status === "HADIR" ? "Catatan (opsional)" : "Keterangan Tidak Hadir"}
                                placeholder={
                                    status === "HADIR"
                                        ? "Catatan tambahan jika ada..."
                                        : "Tuliskan alasan sakit / izin..."
                                }
                                value={ket}
                                onChange={(e) => setKet(e.target.value)}
                                fullWidth
                            />
                        )}
                    </Stack>
                </DialogBody>
                <DialogFooter>
                    <Button variant="outlined" onClick={onClose} disabled={saving}>
                        Batal
                    </Button>
                    <Button
                        variant="contained"
                        color="success"
                        startIcon={
                            saving ? (
                                <CircularProgress size={16} color="inherit" />
                            ) : needsVerification ? (
                                <VerifiedUserIcon />
                            ) : (
                                <SaveIcon />
                            )
                        }
                        disabled={saving}
                        onClick={handleSaveClick}
                        sx={{ fontWeight: 800 }}
                    >
                        {saving
                            ? "Menyimpan..."
                            : needsVerification
                            ? "Verifikasi Wajah & Lokasi"
                            : "Simpan Kehadiran"}
                    </Button>
                </DialogFooter>
            </BaseDialog>

            <LogbookFaceVerifyDialog
                open={verifyOpen}
                action="checkin"
                entryDate={date}
                workplaceName={workplaceName || "Tempat PKL"}
                workplaceLat={workplaceLat}
                workplaceLng={workplaceLng}
                radiusMeters={radiusMeters}
                onClose={() => setVerifyOpen(false)}
                onSubmit={handleVerifiedSubmit}
            />
        </>
    );
};

export default AddAttendanceDialog;
