import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Button,
    Card,
    Chip,
    CircularProgress,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import SaveIcon from "@mui/icons-material/Save";
import type {
    InternshipLogbookAttendanceDateModel,
    InternshipLogbookEntryModel,
} from "@api/internshipSupervisor/model";

interface LogbookEntryFormProps {
    attendanceDates: InternshipLogbookAttendanceDateModel[];
    entries: InternshipLogbookEntryModel[];
    saving: boolean;
    onSaveAgenda: (entryDate: string, description: string) => Promise<void>;
}

export const LogbookEntryForm: React.FC<LogbookEntryFormProps> = ({
    attendanceDates,
    entries,
    saving,
    onSaveAgenda,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const [entryDate, setEntryDate] = useState<string>("");
    const [description, setDescription] = useState<string>("");
    const [formError, setFormError] = useState<string>("");

    useEffect(() => {
        if (attendanceDates.length === 0) {
            setEntryDate("");
            setDescription("");
            return;
        }
        setEntryDate((prev) => {
            const stillValid = attendanceDates.some((a) => a.date === prev);
            return stillValid ? prev : attendanceDates[0].date;
        });
    }, [attendanceDates]);

    const existingForDate = useMemo(
        () => entries.find((e) => e.entry_date === entryDate) || null,
        [entries, entryDate]
    );

    useEffect(() => {
        if (existingForDate) {
            setDescription(existingForDate.activity_description || "");
        } else {
            setDescription("");
        }
    }, [existingForDate, entryDate]);

    const handleSaveClick = async () => {
        setFormError("");
        if (!entryDate) {
            setFormError("Pilih tanggal kehadiran PKL terlebih dahulu.");
            return;
        }
        if (!description.trim()) {
            setFormError("Keterangan / deskripsi kegiatan harian wajib diisi.");
            return;
        }
        await onSaveAgenda(entryDate, description.trim());
    };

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
                    Catatan Agenda Harian PKL
                </Typography>

                {attendanceDates.length === 0 ? (
                    <Alert severity="info">
                        Belum ada data kehadiran PKL (Hadir) yang tercatat. Silakan lakukan presensi kehadiran terlebih dahulu di menu <strong>Presensi Peserta PKL</strong>.
                    </Alert>
                ) : (
                    <>
                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={2}
                            alignItems={{ xs: "stretch", sm: "center" }}
                        >
                            <TextField
                                select
                                size="small"
                                label="Tanggal Kehadiran PKL *"
                                value={entryDate}
                                onChange={(e) => {
                                    setEntryDate(e.target.value);
                                    setFormError("");
                                }}
                                sx={{ minWidth: { xs: "100%", sm: 320 } }}
                            >
                                {attendanceDates.map((att) => (
                                    <MenuItem key={att.date} value={att.date}>
                                        {att.date} — Datang: {att.jam_datang || "-"}
                                        {att.jam_pulang ? ` • Pulang: ${att.jam_pulang}` : ""}
                                    </MenuItem>
                                ))}
                            </TextField>

                            {existingForDate && (
                                <Chip
                                    size="small"
                                    color="success"
                                    label="Agenda sudah tercatat (dapat diperbarui)"
                                    sx={{ fontWeight: 700 }}
                                />
                            )}
                        </Stack>

                        {formError && <Alert severity="error">{formError}</Alert>}

                        <TextField
                            multiline
                            minRows={3}
                            label="Keterangan / Deskripsi Kegiatan Harian *"
                            placeholder="Tuliskan kegiatan atau pekerjaan yang dilakukan pada tanggal kehadiran tersebut..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            fullWidth
                        />

                        <Stack direction="row" spacing={1.5}>
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={
                                    saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />
                                }
                                disabled={saving || !entryDate}
                                onClick={handleSaveClick}
                                sx={{ fontWeight: 800 }}
                            >
                                {saving
                                    ? "Menyimpan..."
                                    : existingForDate
                                    ? "Perbarui Catatan Kegiatan"
                                    : "Simpan Catatan Kegiatan"}
                            </Button>
                        </Stack>
                    </>
                )}
            </Stack>
        </Card>
    );
};

export default LogbookEntryForm;
