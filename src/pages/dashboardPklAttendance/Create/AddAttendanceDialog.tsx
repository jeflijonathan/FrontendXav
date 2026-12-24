import React, { useEffect, useMemo, useState } from "react";
import { Alert, Box, Button, Chip, CircularProgress, MenuItem, Stack, TextField, Typography } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DeleteIcon from "@mui/icons-material/Delete";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import type { InternshipAttendanceRowModel } from "@api/internshipSupervisor/model";
import { snackbar } from "@utils/snackbar";
import LogbookFaceVerifyDialog from "../../dashboardPklLogbook/Verify/LogbookFaceVerifyDialog";
import {
    getNowHHMM,
    getTodayIso,
    isPastDate,
    STATUS_OPTIONS,
    validateAddAttendanceInput,
} from "../utils/attendanceHelpers";

interface AddAttendanceDialogProps {
    isOpen: boolean;
    isStudent: boolean;
    existingRows?: InternshipAttendanceRowModel[];
    todayDate?: string;
    todayDayName?: string;
    todayIsHoliday?: boolean;
    todayScheduledMasuk?: string;
    todayScheduledPulang?: string;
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
        suratIzin?: string;
        suratIzinFilename?: string;
        isCheckoutStep?: boolean;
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
    existingRows = [],
    todayDate,
    todayDayName,
    todayIsHoliday = false,
    todayScheduledMasuk,
    todayScheduledPulang,
    studentName,
    workplaceName,
    workplaceLat,
    workplaceLng,
    radiusMeters = 100,
    saving,
    onClose,
    onSubmit,
}) => {
    const [date, setDate] = useState<string>(() => todayDate || getTodayIso());
    const [status, setStatus] = useState<string>(() => (isStudent && todayIsHoliday ? "LIBUR" : "HADIR"));
    const [jamDatang, setJamDatang] = useState<string>(getNowHHMM);
    const [jamPulang, setJamPulang] = useState<string>("");
    const [ket, setKet] = useState<string>("");
    const [suratIzin, setSuratIzin] = useState<string>("");
    const [suratIzinFilename, setSuratIzinFilename] = useState<string>("");
    const [verifyOpen, setVerifyOpen] = useState(false);

    const effectiveDate = isStudent ? todayDate || getTodayIso() : date;
    const existingRow = useMemo(
        () => existingRows.find((r) => r.date === effectiveDate),
        [existingRows, effectiveDate]
    );
    const isCheckoutStep = Boolean(
        status === "HADIR" &&
            existingRow &&
            existingRow.status === "HADIR" &&
            existingRow.jam_datang &&
            !existingRow.jam_pulang
    );
    const isBlockedPastDate = isStudent && isPastDate(effectiveDate);
    const isAlreadyCompleted = Boolean(
        isStudent &&
            existingRow &&
            !(existingRow.status === "HADIR" && existingRow.jam_datang && !existingRow.jam_pulang)
    );
    const isFormDisabled = isBlockedPastDate || isAlreadyCompleted;
    const needsVerification = isStudent && status === "HADIR" && !isFormDisabled;

    useEffect(() => {
        if (!isOpen) return;
        if (isStudent) {
            setDate(todayDate || getTodayIso());
            if (todayIsHoliday && !existingRow) {
                setStatus("LIBUR");
                setKet((prev) => prev || `Hari Libur PKL (${todayDayName || "Sesuai Jadwal"})`);
            } else {
                setStatus("HADIR");
            }
        }
    }, [isOpen, isStudent, todayDate, todayIsHoliday, todayDayName, existingRow]);

    useEffect(() => {
        if (!isOpen || isStudent) return;
        if (existingRow) {
            setStatus(existingRow.status || "HADIR");
            setJamDatang(existingRow.jam_datang || "");
            setJamPulang(existingRow.jam_pulang || "");
            setKet(existingRow.ket_tidak_hadir || "");
        } else {
            setJamDatang((prev) => prev || getNowHHMM());
        }
    }, [isOpen, isStudent, existingRow]);

    useEffect(() => {
        if (!isOpen || !isStudent) return;
        if (isCheckoutStep && existingRow) {
            setJamDatang(existingRow.jam_datang || "");
            setJamPulang((prev) => prev || getNowHHMM());
        } else if (status === "HADIR" && !existingRow) {
            setJamDatang((prev) => prev || getNowHHMM());
            setJamPulang("");
        }
    }, [isOpen, isCheckoutStep, existingRow, status, isStudent]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const maxBytes = 5 * 1024 * 1024;
        if (file.size > maxBytes) {
            snackbar.error("Ukuran file surat izin maksimal 5 MB.");
            e.target.value = "";
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setSuratIzin(reader.result);
                setSuratIzinFilename(file.name);
            }
        };
        reader.readAsDataURL(file);
        e.target.value = "";
    };

    const handleSaveClick = async () => {
        if (isAlreadyCompleted) {
            snackbar.info("Presensi untuk tanggal ini sudah tercatat.");
            return;
        }
        const errMsg = validateAddAttendanceInput({
            date: effectiveDate,
            status,
            jamDatang,
            jamPulang,
            ket,
            suratIzin: status === "IZIN" ? suratIzin : undefined,
            isStudent,
            isCheckoutStep,
        });
        if (errMsg) {
            snackbar.error(errMsg);
            return;
        }
        if (needsVerification) {
            setVerifyOpen(true);
            return;
        }
        const ok = await onSubmit({
            date: effectiveDate,
            status,
            jamDatang: isStudent ? "" : jamDatang,
            jamPulang: isStudent ? "" : jamPulang,
            ket,
            suratIzin: status === "IZIN" ? suratIzin : undefined,
            suratIzinFilename: status === "IZIN" ? suratIzinFilename : undefined,
            isCheckoutStep,
        });
        if (ok) {
            setKet("");
            setSuratIzin("");
            setSuratIzinFilename("");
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
            date: effectiveDate,
            status,
            jamDatang: isStudent ? "" : jamDatang,
            jamPulang: isStudent ? "" : jamPulang,
            ket,
            isCheckoutStep,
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
                        {isStudent ? (
                            <>
                                <Box
                                    sx={{
                                        p: 1.5,
                                        borderRadius: 2,
                                        border: "1px solid",
                                        borderColor: "divider",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        flexWrap: "wrap",
                                        gap: 1,
                                    }}
                                >
                                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                                        <EventAvailableIcon color="primary" fontSize="small" />
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                                Tanggal Kehadiran (Terverifikasi Hari Ini)
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                {todayDayName ? `${todayDayName}, ` : ""}
                                                {effectiveDate}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                    {todayIsHoliday ? (
                                        <Chip size="small" color="warning" label="Jadwal: Hari Libur" sx={{ fontWeight: 700 }} />
                                    ) : todayScheduledMasuk || todayScheduledPulang ? (
                                        <Chip
                                            size="small"
                                            color="info"
                                            variant="outlined"
                                            label={`Jadwal: ${todayScheduledMasuk || "-"} - ${todayScheduledPulang || "-"}`}
                                            sx={{ fontWeight: 700 }}
                                        />
                                    ) : null}
                                </Box>
                                {todayIsHoliday && !isAlreadyCompleted && (
                                    <Alert severity="info">
                                        Hari ini ({todayDayName || "Hari ini"}) adalah <strong>Hari Libur</strong> sesuai jadwal tempat PKL Anda.
                                    </Alert>
                                )}
                                {isAlreadyCompleted && existingRow && (
                                    <Alert severity="success">
                                        Presensi tanggal <strong>{effectiveDate}</strong> sudah tercatat (
                                        <strong>{existingRow.status}</strong>
                                        {existingRow.jam_datang ? ` • Datang: ${existingRow.jam_datang}` : ""}
                                        {existingRow.jam_pulang ? ` • Pulang: ${existingRow.jam_pulang}` : ""}
                                        ). Anda tidak perlu melakukan absen lagi.
                                    </Alert>
                                )}
                            </>
                        ) : (
                            <>
                                <Alert severity="info">
                                    <strong>Mode Pembimbing:</strong> Anda dapat memilih tanggal (termasuk tanggal yang terlewat) serta mengisi <strong>Jam Mulai</strong> dan <strong>Jam Selesai</strong> secara langsung tanpa verifikasi lokasi GPS dan wajah.
                                </Alert>
                                <TextField
                                    type="date"
                                    size="small"
                                    label="Tanggal Kehadiran *"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    slotProps={{ inputLabel: { shrink: true } }}
                                    fullWidth
                                />
                            </>
                        )}
                        <TextField
                            select
                            size="small"
                            label="Status Kehadiran *"
                            value={status}
                            disabled={isFormDisabled || isCheckoutStep}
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
                                {!isStudent && (
                                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                                        <TextField
                                            type="time"
                                            size="small"
                                            label="Jam Mulai / Datang *"
                                            value={jamDatang}
                                            onChange={(e) => setJamDatang(e.target.value)}
                                            slotProps={{ inputLabel: { shrink: true } }}
                                            fullWidth
                                        />
                                        <TextField
                                            type="time"
                                            size="small"
                                            label="Jam Selesai / Pulang"
                                            value={jamPulang}
                                            onChange={(e) => setJamPulang(e.target.value)}
                                            slotProps={{ inputLabel: { shrink: true } }}
                                            fullWidth
                                        />
                                    </Stack>
                                )}
                                {isStudent && !isFormDisabled && (
                                    <Alert severity="info">
                                        {isCheckoutStep ? (
                                            <>
                                                <strong>Tahap 2 — Absen Pulang:</strong> Anda sudah absen datang pukul <strong>{existingRow?.jam_datang}</strong>
                                                {existingRow?.scheduled_pulang ? ` (Jadwal pulang: ${existingRow.scheduled_pulang})` : ""}. Jam pulang akan dicatat otomatis setelah verifikasi <strong>Lokasi GPS</strong> (radius {radiusMeters}m) dan <strong>Wajah DeepFace + Liveness</strong>.
                                            </>
                                        ) : (
                                            <>
                                                <strong>Tahap 1 — Absen Datang:</strong> Tanggal hari ini &amp; jam datang akan dicatat otomatis setelah verifikasi <strong>Lokasi GPS</strong> (radius {radiusMeters}m) dan <strong>Wajah DeepFace + Liveness</strong>.
                                            </>
                                        )}
                                    </Alert>
                                )}
                            </>
                        )}
                        <TextField
                            size="small"
                            multiline
                            minRows={2}
                            disabled={isFormDisabled}
                            label={
                                status === "LIBUR"
                                    ? "Keterangan Alasan Libur *"
                                    : status === "HADIR"
                                    ? "Catatan (opsional)"
                                    : "Keterangan Tidak Hadir"
                            }
                            placeholder={
                                status === "LIBUR"
                                    ? "Contoh: Hari Libur Nasional, Libur IDUKA, Cuti Bersama..."
                                    : status === "HADIR"
                                    ? "Catatan tambahan jika ada..."
                                    : "Tuliskan alasan sakit / izin..."
                            }
                            value={ket}
                            onChange={(e) => setKet(e.target.value)}
                            fullWidth
                        />
                        {status === "IZIN" && (
                            <Box
                                sx={{
                                    p: 1.5,
                                    borderRadius: 2,
                                    border: "1px dashed",
                                    borderColor: suratIzin ? "success.main" : "divider",
                                    bgcolor: "action.hover",
                                }}
                            >
                                <Typography variant="caption" sx={{ fontWeight: 700, display: "block", mb: 1 }}>
                                    Upload Surat Izin * (Gambar / PDF, maks. 5 MB)
                                </Typography>
                                {suratIzin ? (
                                    <Stack spacing={1}>
                                        {suratIzin.startsWith("data:image/") && (
                                            <Box
                                                component="img"
                                                src={suratIzin}
                                                alt="Preview Surat Izin"
                                                sx={{
                                                    maxHeight: 160,
                                                    maxWidth: "100%",
                                                    objectFit: "contain",
                                                    borderRadius: 1,
                                                    border: "1px solid",
                                                    borderColor: "divider",
                                                    bgcolor: "#ffffff",
                                                }}
                                            />
                                        )}
                                        <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                                            <Chip
                                                size="small"
                                                color="success"
                                                variant="outlined"
                                                label={suratIzinFilename || "Surat Izin Terlampir"}
                                                sx={{ maxWidth: 280 }}
                                            />
                                            <Button
                                                size="small"
                                                color="error"
                                                startIcon={<DeleteIcon />}
                                                onClick={() => {
                                                    setSuratIzin("");
                                                    setSuratIzinFilename("");
                                                }}
                                            >
                                                Hapus
                                            </Button>
                                        </Stack>
                                    </Stack>
                                ) : (
                                    <Button
                                        component="label"
                                        variant="outlined"
                                        size="small"
                                        startIcon={<UploadFileIcon />}
                                        disabled={isFormDisabled}
                                    >
                                        Pilih File Surat Izin
                                        <input
                                            type="file"
                                            hidden
                                            accept="image/*,.pdf"
                                            onChange={handleFileChange}
                                        />
                                    </Button>
                                )}
                            </Box>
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
                        disabled={saving || isFormDisabled}
                        onClick={handleSaveClick}
                        sx={{ fontWeight: 800 }}
                    >
                        {saving
                            ? "Menyimpan..."
                            : isAlreadyCompleted
                            ? "Sudah Absen Hari Ini"
                            : needsVerification
                            ? isCheckoutStep
                                ? "Absen Pulang (Verifikasi Wajah & Lokasi)"
                                : "Absen Datang (Verifikasi Wajah & Lokasi)"
                            : "Simpan Kehadiran"}
                    </Button>
                </DialogFooter>
            </BaseDialog>

            <LogbookFaceVerifyDialog
                open={verifyOpen}
                action={isCheckoutStep ? "checkout" : "checkin"}
                entryDate={effectiveDate}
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
