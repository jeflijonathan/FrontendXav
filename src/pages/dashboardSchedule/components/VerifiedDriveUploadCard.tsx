import React, { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    IconButton,
    Paper,
    Stack,
    TextField,
    Typography,
    useTheme,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";
import DownloadIcon from "@mui/icons-material/Download";
import LinkIcon from "@mui/icons-material/Link";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import { GoogleDrivePreview } from "@components/GoogleDrivePreview/GoogleDrivePreview";
import { parseGoogleDriveUrl } from "@utils/googleDrive";
import { snackbar } from "@utils/snackbar";

interface VerifiedDriveUploadCardProps {
    title: string;
    subtitle?: string;
    savedUrl?: string;
    savedNotes?: string;
    updatedAt?: string;
    updatedBy?: string;
    disabled?: boolean;
    onSave: (googleDriveUrl: string, notes?: string) => Promise<boolean>;
}

export const VerifiedDriveUploadCard: React.FC<VerifiedDriveUploadCardProps> = ({
    title,
    subtitle,
    savedUrl = "",
    savedNotes = "",
    updatedAt,
    updatedBy,
    disabled = false,
    onSave,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const [driveUrlInput, setDriveUrlInput] = useState(savedUrl);
    const [notesInput, setNotesInput] = useState(savedNotes);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setDriveUrlInput(savedUrl || "");
        setNotesInput(savedNotes || "");
    }, [savedUrl, savedNotes]);

    const activeUrl = driveUrlInput.trim() || savedUrl;
    const driveParse = parseGoogleDriveUrl(activeUrl);
    const savedParse = parseGoogleDriveUrl(savedUrl);
    const isSubmitted = Boolean(savedUrl && savedParse.isValid);

    const handleSave = async () => {
        const trimmed = driveUrlInput.trim();
        if (!trimmed) {
            snackbar.warning("Silakan masukkan link Google Drive terlebih dahulu.");
            return;
        }
        if (!parseGoogleDriveUrl(trimmed).isValid) {
            snackbar.error("Format link Google Drive tidak valid. Gunakan link file/folder Google Drive.");
            return;
        }
        setIsSaving(true);
        try {
            await onSave(trimmed, notesInput);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        setIsSaving(true);
        try {
            await onSave("", "");
            setDriveUrlInput("");
            setNotesInput("");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Paper
            elevation={0}
            sx={{
                p: 2.5,
                mb: 3,
                borderRadius: 3,
                border: "1px solid",
                borderColor: isSubmitted
                    ? isDark
                        ? "rgba(34, 197, 94, 0.4)"
                        : "#86efac"
                    : "divider",
                bgcolor: isDark ? "#18181b" : "#ffffff",
            }}
        >
            <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                alignItems={{ xs: "flex-start", sm: "center" }}
                justifyContent="space-between"
                sx={{ mb: 2 }}
            >
                <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {title}
                    </Typography>
                    {subtitle && (
                        <Typography variant="caption" color="text.secondary">
                            {subtitle}
                        </Typography>
                    )}
                </Box>

                {isSubmitted ? (
                    <Chip
                        icon={<CheckCircleIcon sx={{ fontSize: "15px !important" }} />}
                        label="Berkas Sudah Dikumpulkan"
                        color="success"
                        size="small"
                        sx={{ fontWeight: 700 }}
                    />
                ) : (
                    <Chip
                        icon={<PendingActionsIcon sx={{ fontSize: "15px !important" }} />}
                        label="Belum Dikumpulkan"
                        size="small"
                        sx={{
                            bgcolor: isDark ? "rgba(217, 119, 6, 0.2)" : "#fef3c7",
                            color: isDark ? "#fbbf24" : "#b45309",
                            fontWeight: 700,
                        }}
                    />
                )}
            </Stack>

            <Box
                sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: isDark ? "#1e1e24" : "#f8fafc",
                    border: isDark ? "1px solid #27272a" : "1px solid #e2e8f0",
                }}
            >
                <Stack spacing={1.5}>
                    <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1, alignItems: "center" }}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Link Google Drive Berkas Disahkan"
                            placeholder="https://drive.google.com/file/d/... atau https://docs.google.com/..."
                            value={driveUrlInput}
                            onChange={(e) => setDriveUrlInput(e.target.value)}
                            disabled={disabled || isSaving}
                            sx={{ bgcolor: isDark ? "#18181b" : "#ffffff" }}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <LinkIcon
                                            sx={{
                                                color: isDark ? "#71717a" : "#94a3b8",
                                                mr: 1,
                                                fontSize: 18,
                                            }}
                                        />
                                    ),
                                },
                            }}
                        />

                        {driveParse.isValid && driveParse.originalUrl && (
                            <Stack direction="row" spacing={0.5} flexShrink={0}>
                                <IconButton
                                    size="small"
                                    onClick={() => window.open(driveParse.originalUrl, "_blank")}
                                    title="Buka di Google Drive"
                                    color="primary"
                                >
                                    <OpenInNewIcon fontSize="small" />
                                </IconButton>
                                {driveParse.id && driveParse.type === "file" && (
                                    <IconButton
                                        size="small"
                                        onClick={() =>
                                            window.open(
                                                `https://drive.google.com/uc?export=download&id=${driveParse.id}`,
                                                "_blank"
                                            )
                                        }
                                        title="Unduh File dari Google Drive"
                                        color="primary"
                                    >
                                        <DownloadIcon fontSize="small" />
                                    </IconButton>
                                )}
                            </Stack>
                        )}
                    </Box>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Catatan (Opsional)"
                            placeholder="Contoh: Sudah ditandatangani Kepala Sekolah & distempel"
                            value={notesInput}
                            onChange={(e) => setNotesInput(e.target.value)}
                            disabled={disabled || isSaving}
                            sx={{ bgcolor: isDark ? "#18181b" : "#ffffff" }}
                        />

                        <Stack direction="row" spacing={1} flexShrink={0}>
                            {isSubmitted && !disabled && (
                                <Button
                                    variant="outlined"
                                    color="error"
                                    size="small"
                                    startIcon={<DeleteIcon />}
                                    disabled={isSaving}
                                    onClick={handleDelete}
                                    sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                                >
                                    Hapus
                                </Button>
                            )}
                            <Button
                                variant="contained"
                                color="primary"
                                size="small"
                                startIcon={
                                    isSaving ? <CircularProgress size={16} color="inherit" /> : <CloudUploadIcon />
                                }
                                disabled={disabled || isSaving || !driveUrlInput.trim()}
                                onClick={handleSave}
                                sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, px: 2.5 }}
                            >
                                {isSaving ? "Menyimpan..." : isSubmitted ? "Perbarui Link" : "Simpan Link"}
                            </Button>
                        </Stack>
                    </Stack>

                    {isSubmitted && (updatedAt || updatedBy) && (
                        <Typography variant="caption" color="text.secondary">
                            Terakhir dikumpulkan{updatedBy ? ` oleh ${updatedBy}` : ""}
                            {updatedAt ? ` pada ${new Date(updatedAt).toLocaleString("id-ID")}` : ""}
                        </Typography>
                    )}

                    {driveParse.isValid ? (
                        <Box
                            sx={{
                                mt: 1,
                                borderRadius: 2,
                                overflow: "hidden",
                                border: isDark ? "1px solid #27272a" : "1px solid #e2e8f0",
                            }}
                        >
                            <GoogleDrivePreview url={activeUrl} height={380} title={title} />
                        </Box>
                    ) : activeUrl ? (
                        <Alert severity="warning" sx={{ borderRadius: 2 }}>
                            Format URL Google Drive belum valid atau belum dapat dipratinjau. Pastikan link berasal dari
                            Google Drive (`drive.google.com` atau `docs.google.com`).
                        </Alert>
                    ) : null}
                </Stack>
            </Box>
        </Paper>
    );
};
