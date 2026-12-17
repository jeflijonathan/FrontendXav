import React, { useState } from "react";
import {
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Divider,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import WorkIcon from "@mui/icons-material/Work";
import BeachAccessIcon from "@mui/icons-material/BeachAccess";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import FaceIcon from "@mui/icons-material/Face";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import type { InternshipLogbookEntryModel } from "@api/internshipSupervisor/model";
import { formatLogbookDate, formatLogbookTime } from "../utils/logbookHelpers";

interface LogbookHistoryListProps {
    entries: InternshipLogbookEntryModel[];
    onUpdateDescription: (logbookId: string, description: string) => Promise<void>;
}

export const LogbookHistoryList: React.FC<LogbookHistoryListProps> = ({
    entries,
    onUpdateDescription,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editDesc, setEditDesc] = useState<string>("");
    const [savingId, setSavingId] = useState<string | null>(null);

    const startEdit = (entry: InternshipLogbookEntryModel) => {
        setEditingId(entry.id);
        setEditDesc(entry.activity_description || "");
    };

    const handleSave = async (logbookId: string) => {
        if (!editDesc.trim()) return;
        setSavingId(logbookId);
        try {
            await onUpdateDescription(logbookId, editDesc.trim());
            setEditingId(null);
        } finally {
            setSavingId(null);
        }
    };

    if (entries.length === 0) {
        return (
            <Card
                variant="outlined"
                sx={{
                    p: 4,
                    textAlign: "center",
                    borderRadius: 2.5,
                    bgcolor: isDark ? "#18181b" : "#ffffff",
                    borderColor: isDark ? "#27272a" : "#e2e8f0",
                }}
            >
                <Typography variant="body2" color="text.secondary">
                    Belum ada riwayat logbook harian PKL yang tercatat.
                </Typography>
            </Card>
        );
    }

    return (
        <Stack spacing={1.75}>
            <Typography variant="subtitle1" fontWeight={800}>
                Riwayat Logbook Harian ({entries.length} Entri)
            </Typography>

            {entries.map((entry) => {
                const isHoliday = entry.attendance_status === "Libur";
                const isEditing = editingId === entry.id;

                return (
                    <Card
                        key={entry.id}
                        variant="outlined"
                        sx={{
                            p: 2,
                            borderRadius: 2.5,
                            bgcolor: isDark ? "#09090b" : "#ffffff",
                            borderColor: isHoliday
                                ? isDark
                                    ? "#854d0e"
                                    : "#fde047"
                                : isDark
                                ? "#1d4ed8"
                                : "#bfdbfe",
                            borderLeftWidth: 5,
                        }}
                    >
                        <Stack spacing={1.5}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                                <Stack direction="row" spacing={1.25} alignItems="center">
                                    <Typography variant="subtitle2" fontWeight={900}>
                                        {formatLogbookDate(entry.entry_date)}
                                    </Typography>
                                    <Chip
                                        size="small"
                                        icon={isHoliday ? <BeachAccessIcon /> : <WorkIcon />}
                                        color={isHoliday ? "warning" : "primary"}
                                        label={entry.attendance_status}
                                        sx={{ fontWeight: 800 }}
                                    />
                                </Stack>

                                {!isHoliday && !isEditing && (
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<EditIcon />}
                                        onClick={() => startEdit(entry)}
                                        sx={{ fontWeight: 700 }}
                                    >
                                        Edit Deskripsi
                                    </Button>
                                )}
                            </Stack>

                            {!isHoliday && (
                                <>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary" fontWeight={700}>
                                            Deskripsi Kegiatan:
                                        </Typography>
                                        {isEditing ? (
                                            <Stack spacing={1} sx={{ mt: 0.75 }}>
                                                <TextField
                                                    multiline
                                                    minRows={2}
                                                    size="small"
                                                    fullWidth
                                                    value={editDesc}
                                                    onChange={(e) => setEditDesc(e.target.value)}
                                                />
                                                <Stack direction="row" spacing={1}>
                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        startIcon={
                                                            savingId === entry.id ? (
                                                                <CircularProgress size={14} color="inherit" />
                                                            ) : (
                                                                <SaveIcon />
                                                            )
                                                        }
                                                        disabled={savingId === entry.id || !editDesc.trim()}
                                                        onClick={() => handleSave(entry.id)}
                                                    >
                                                        Simpan Deskripsi
                                                    </Button>
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        startIcon={<CancelIcon />}
                                                        onClick={() => setEditingId(null)}
                                                    >
                                                        Batal
                                                    </Button>
                                                </Stack>
                                            </Stack>
                                        ) : (
                                            <Typography variant="body2" sx={{ mt: 0.25, whiteSpace: "pre-line" }}>
                                                {entry.activity_description || "-"}
                                            </Typography>
                                        )}
                                    </Box>

                                    <Divider />

                                    <Box
                                        sx={{
                                            display: "grid",
                                            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                                            gap: 1.5,
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                p: 1.5,
                                                borderRadius: 2,
                                                bgcolor: isDark ? "#18181b" : "#f8fafc",
                                                border: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                                            }}
                                        >
                                            <Typography variant="caption" fontWeight={800} color="success.main">
                                                ABSEN MASUK
                                            </Typography>
                                            {entry.checkin_at ? (
                                                <Stack direction="row" spacing={1.5} sx={{ mt: 1 }} alignItems="center">
                                                    {entry.checkin_photo && (
                                                        <Box
                                                            component="img"
                                                            src={entry.checkin_photo}
                                                            alt="Foto Masuk"
                                                            sx={{
                                                                width: 64,
                                                                height: 64,
                                                                objectFit: "cover",
                                                                borderRadius: 1.5,
                                                                border: "1px solid #cbd5e1",
                                                            }}
                                                        />
                                                    )}
                                                    <Stack spacing={0.35}>
                                                        <Stack direction="row" spacing={0.5} alignItems="center">
                                                            <AccessTimeIcon sx={{ fontSize: 14 }} color="action" />
                                                            <Typography variant="caption" fontWeight={700}>
                                                                Jam: {formatLogbookTime(entry.checkin_at)}
                                                            </Typography>
                                                        </Stack>
                                                        <Stack direction="row" spacing={0.5} alignItems="center">
                                                            <LocationOnIcon sx={{ fontSize: 14 }} color="action" />
                                                            <Typography variant="caption">
                                                                {entry.checkin_lat?.toFixed(5)}, {entry.checkin_lng?.toFixed(5)} ({entry.checkin_distance_m}m)
                                                            </Typography>
                                                        </Stack>
                                                        <Stack direction="row" spacing={0.5} alignItems="center">
                                                            <FaceIcon sx={{ fontSize: 14 }} color="action" />
                                                            <Typography variant="caption" fontWeight={700}>
                                                                Skor Wajah: {entry.checkin_face_score}%
                                                            </Typography>
                                                        </Stack>
                                                    </Stack>
                                                </Stack>
                                            ) : (
                                                <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>
                                                    Belum absen masuk
                                                </Typography>
                                            )}
                                        </Box>

                                        <Box
                                            sx={{
                                                p: 1.5,
                                                borderRadius: 2,
                                                bgcolor: isDark ? "#18181b" : "#f8fafc",
                                                border: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                                            }}
                                        >
                                            <Typography variant="caption" fontWeight={800} color="primary.main">
                                                ABSEN PULANG
                                            </Typography>
                                            {entry.checkout_at ? (
                                                <Stack direction="row" spacing={1.5} sx={{ mt: 1 }} alignItems="center">
                                                    {entry.checkout_photo && (
                                                        <Box
                                                            component="img"
                                                            src={entry.checkout_photo}
                                                            alt="Foto Pulang"
                                                            sx={{
                                                                width: 64,
                                                                height: 64,
                                                                objectFit: "cover",
                                                                borderRadius: 1.5,
                                                                border: "1px solid #cbd5e1",
                                                            }}
                                                        />
                                                    )}
                                                    <Stack spacing={0.35}>
                                                        <Stack direction="row" spacing={0.5} alignItems="center">
                                                            <AccessTimeIcon sx={{ fontSize: 14 }} color="action" />
                                                            <Typography variant="caption" fontWeight={700}>
                                                                Jam: {formatLogbookTime(entry.checkout_at)}
                                                            </Typography>
                                                        </Stack>
                                                        <Stack direction="row" spacing={0.5} alignItems="center">
                                                            <LocationOnIcon sx={{ fontSize: 14 }} color="action" />
                                                            <Typography variant="caption">
                                                                {entry.checkout_lat?.toFixed(5)}, {entry.checkout_lng?.toFixed(5)} ({entry.checkout_distance_m}m)
                                                            </Typography>
                                                        </Stack>
                                                        <Stack direction="row" spacing={0.5} alignItems="center">
                                                            <FaceIcon sx={{ fontSize: 14 }} color="action" />
                                                            <Typography variant="caption" fontWeight={700}>
                                                                Skor Wajah: {entry.checkout_face_score}%
                                                            </Typography>
                                                        </Stack>
                                                    </Stack>
                                                </Stack>
                                            ) : (
                                                <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>
                                                    Belum absen pulang
                                                </Typography>
                                            )}
                                        </Box>
                                    </Box>
                                </>
                            )}
                        </Stack>
                    </Card>
                );
            })}
        </Stack>
    );
};

export default LogbookHistoryList;
