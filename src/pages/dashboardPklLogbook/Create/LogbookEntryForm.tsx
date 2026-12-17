import React, { useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Stack,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import WorkIcon from "@mui/icons-material/Work";
import BeachAccessIcon from "@mui/icons-material/BeachAccess";
import LoginIcon from "@mui/icons-material/Login";
import LogoutIcon from "@mui/icons-material/Logout";
import SaveIcon from "@mui/icons-material/Save";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import type { InternshipLogbookEntryModel, LogbookStatus } from "@api/internshipSupervisor/model";
import { getTodayIso } from "../utils/logbookHelpers";

interface LogbookEntryFormProps {
    entries: InternshipLogbookEntryModel[];
    savingHoliday: boolean;
    onSaveHoliday: (entryDate: string) => Promise<void>;
    onSaveWorkEntry: (entryDate: string, description: string) => Promise<void>;
    onOpenVerify: (action: "checkin" | "checkout", entryDate: string, description: string) => void;
}

export const LogbookEntryForm: React.FC<LogbookEntryFormProps> = ({
    entries,
    savingHoliday,
    onSaveHoliday,
    onSaveWorkEntry,
    onOpenVerify,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const [entryDate, setEntryDate] = useState<string>(getTodayIso);
    const [status, setStatus] = useState<LogbookStatus>("Kerja");
    const [description, setDescription] = useState<string>("");
    const [formError, setFormError] = useState<string>("");

    const existingForDate = useMemo(
        () => entries.find((e) => e.entry_date === entryDate) || null,
        [entries, entryDate]
    );

    const handleDateChange = (val: string) => {
        setEntryDate(val);
        setFormError("");
        const match = entries.find((e) => e.entry_date === val);
        if (match) {
            setStatus(match.attendance_status);
            setDescription(match.activity_description || "");
        } else {
            setDescription("");
        }
    };

    const handleSaveHolidayClick = async () => {
        setFormError("");
        if (!entryDate) {
            setFormError("Tanggal wajib diisi.");
            return;
        }
        await onSaveHoliday(entryDate);
    };

    const handleSaveWorkClick = async () => {
        setFormError("");
        if (!entryDate) {
            setFormError("Tanggal wajib diisi.");
            return;
        }
        if (!description.trim()) {
            setFormError("Deskripsi kegiatan wajib diisi untuk status 'Kerja'.");
            return;
        }
        await onSaveWorkEntry(entryDate, description.trim());
    };

    const handleTriggerVerify = (action: "checkin" | "checkout") => {
        setFormError("");
        if (!entryDate) {
            setFormError("Tanggal wajib diisi.");
            return;
        }
        if (action === "checkin" && !existingForDate && !description.trim()) {
            setFormError("Deskripsi kegiatan wajib diisi untuk status 'Kerja' sebelum Absen Masuk.");
            return;
        }
        onOpenVerify(action, entryDate, description.trim());
    };

    const hasCheckin = Boolean(existingForDate?.checkin_at);
    const hasCheckout = Boolean(existingForDate?.checkout_at);
    const isExistingHoliday = existingForDate?.attendance_status === "Libur";

    return (
        <Card
            variant="outlined"
            sx={{
                p: 2.5,
                borderRadius: 2.5,
                bgcolor: isDark ? "#18181b" : "#ffffff",
                borderColor: isDark ? "#27272a" : "#e2e8f0",
            }}
        >
            <Stack spacing={2}>
                <Typography variant="subtitle1" fontWeight={800}>
                    Tambah / Isi Logbook Harian
                </Typography>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: "stretch", sm: "center" }}>
                    <TextField
                        type="date"
                        size="small"
                        label="Tanggal *"
                        value={entryDate}
                        onChange={(e) => handleDateChange(e.target.value)}
                        slotProps={{ inputLabel: { shrink: true } }}
                        sx={{ minWidth: 200 }}
                    />

                    <Box>
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                            Status Kehadiran *
                        </Typography>
                        <ToggleButtonGroup
                            exclusive
                            size="small"
                            value={existingForDate ? existingForDate.attendance_status : status}
                            disabled={Boolean(existingForDate)}
                            onChange={(_, val: LogbookStatus | null) => {
                                if (val) {
                                    setStatus(val);
                                    setFormError("");
                                }
                            }}
                        >
                            <ToggleButton value="Kerja" color="primary" sx={{ fontWeight: 800, px: 2 }}>
                                <WorkIcon fontSize="small" sx={{ mr: 0.75 }} />
                                Kerja
                            </ToggleButton>
                            <ToggleButton value="Libur" color="warning" sx={{ fontWeight: 800, px: 2 }}>
                                <BeachAccessIcon fontSize="small" sx={{ mr: 0.75 }} />
                                Libur
                            </ToggleButton>
                        </ToggleButtonGroup>
                    </Box>

                    {existingForDate && (
                        <Chip
                            size="small"
                            color={isExistingHoliday ? "warning" : "info"}
                            label={`Entri ${entryDate} sudah tercatat (${existingForDate.attendance_status})`}
                            sx={{ fontWeight: 700 }}
                        />
                    )}
                </Stack>

                {formError && <Alert severity="error">{formError}</Alert>}

                {(existingForDate ? existingForDate.attendance_status : status) === "Libur" ? (
                    <Box>
                        {!existingForDate ? (
                            <Button
                                variant="contained"
                                color="warning"
                                startIcon={savingHoliday ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                                disabled={savingHoliday}
                                onClick={handleSaveHolidayClick}
                                sx={{ fontWeight: 800 }}
                            >
                                {savingHoliday ? "Menyimpan..." : "Simpan Status Libur"}
                            </Button>
                        ) : (
                            <Alert severity="info">
                                Tanggal <strong>{entryDate}</strong> sudah disimpan sebagai hari <strong>Libur</strong>. Satu tanggal hanya boleh memiliki satu entri.
                            </Alert>
                        )}
                    </Box>
                ) : (
                    <Stack spacing={2}>
                        <TextField
                            multiline
                            minRows={3}
                            label="Deskripsi Kegiatan PKL *"
                            placeholder="Tuliskan kegiatan yang dilakukan hari ini di tempat PKL..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            fullWidth
                        />

                        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
                            <Button
                                variant="contained"
                                color="success"
                                startIcon={hasCheckin ? <CheckCircleIcon /> : <LoginIcon />}
                                disabled={hasCheckin}
                                onClick={() => handleTriggerVerify("checkin")}
                                sx={{ fontWeight: 800 }}
                            >
                                {hasCheckin ? "Sudah Absen Masuk" : "Absen Masuk"}
                            </Button>

                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={hasCheckout ? <CheckCircleIcon /> : <LogoutIcon />}
                                disabled={!hasCheckin || hasCheckout}
                                onClick={() => handleTriggerVerify("checkout")}
                                sx={{ fontWeight: 800 }}
                            >
                                {hasCheckout ? "Sudah Absen Pulang" : "Absen Pulang"}
                            </Button>

                            {!existingForDate && (
                                <Button
                                    variant="outlined"
                                    startIcon={savingHoliday ? <CircularProgress size={16} /> : <SaveIcon />}
                                    disabled={savingHoliday}
                                    onClick={handleSaveWorkClick}
                                    sx={{ fontWeight: 700 }}
                                >
                                    Simpan Entri Kerja
                                </Button>
                            )}
                        </Stack>

                        {!hasCheckin && (
                            <Typography variant="caption" color="text.secondary">
                                Catatan: Absen Pulang hanya dapat dilakukan setelah Absen Masuk berhasil terverifikasi (Geolokasi + Wajah &amp; Liveness).
                            </Typography>
                        )}
                    </Stack>
                )}
            </Stack>
        </Card>
    );
};

export default LogbookEntryForm;
