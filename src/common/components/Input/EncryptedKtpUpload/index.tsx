import React, { useRef, useState } from "react";
import {
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    Typography,
} from "@mui/material";
import LockIcon from "@mui/icons-material/Lock";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";
import { API } from "@api/index";
import { getCookie } from "@utils/cookie";
import { snackbar } from "@utils/snackbar";

interface EncryptedKtpUploadProps {
    value?: string | null;
    onChange: (fileId: string | null) => void;
    label?: string;
    disabled?: boolean;
}

const EncryptedKtpUpload: React.FC<EncryptedKtpUploadProps> = ({
    value,
    onChange,
    label = "Upload Foto KTP (Terenkripsi)",
    disabled = false,
}) => {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [uploading, setUploading] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        const ext = file.name.split(".").pop()?.toLowerCase() || "";
        const allowedMimes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
        const allowedExts = ["jpg", "jpeg", "png", "webp"];
        if (!allowedMimes.includes(file.type) && !allowedExts.includes(ext)) {
            snackbar.error("Format foto KTP harus JPG, PNG, atau WEBP.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            snackbar.error("Ukuran foto KTP maksimal 5MB.");
            return;
        }

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            const api = new API();
            const res = await api.POSTFORMDATA<{ id: string }>("/upload/ktp-encrypted", formData);
            if (res?.data?.id) {
                onChange(res.data.id);
                snackbar.success("Foto KTP berhasil diunggah & dienkripsi.");
            } else {
                snackbar.error("Gagal mengunggah foto KTP.");
            }
        } catch (err: any) {
            const msg =
                err?.response?.data?.detail ||
                err?.message ||
                "Gagal mengunggah foto KTP terenkripsi";
            snackbar.error(msg);
        } finally {
            setUploading(false);
        }
    };

    const handleOpenPreview = async () => {
        if (!value) return;
        setPreviewOpen(true);
        setPreviewLoading(true);
        try {
            const token = getCookie("access_token") || getCookie("accessToken");
            const res = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/upload/ktp-encrypted/${value}`,
                {
                    responseType: "blob",
                    withCredentials: true,
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                }
            );
            const objectUrl = URL.createObjectURL(res.data);
            setPreviewUrl(objectUrl);
        } catch {
            snackbar.error("Gagal memuat atau mendekripsi foto KTP.");
            setPreviewOpen(false);
        } finally {
            setPreviewLoading(false);
        }
    };

    const handleClosePreview = () => {
        setPreviewOpen(false);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
    };

    return (
        <Box
            sx={{
                p: 1.5,
                borderRadius: 2,
                border: "1px dashed",
                borderColor: "divider",
                bgcolor: "background.paper",
            }}
        >
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={handleFileSelect}
            />
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={1.25}
            >
                <Box>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                        <LockIcon sx={{ fontSize: 16, color: "success.main" }} />
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {label}
                        </Typography>
                        <Chip
                            size="small"
                            label="Fernet Encrypted"
                            color="success"
                            variant="outlined"
                            sx={{ height: 20, fontSize: "10.5px", fontWeight: 700 }}
                        />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                        {value
                            ? "Foto KTP tersimpan aman dalam bentuk terenkripsi di server."
                            : "Format JPG/PNG/WEBP, maks. 5MB. File otomatis dienkripsi saat disimpan."}
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1} alignItems="center">
                    {value && (
                        <>
                            <Button
                                size="small"
                                variant="outlined"
                                startIcon={<VisibilityIcon fontSize="small" />}
                                onClick={handleOpenPreview}
                                sx={{ textTransform: "none", fontWeight: 600, borderRadius: 1.5 }}
                            >
                                Lihat
                            </Button>
                            {!disabled && (
                                <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => onChange(null)}
                                    title="Hapus foto KTP"
                                >
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            )}
                        </>
                    )}
                    {!disabled && (
                        <Button
                            size="small"
                            variant="contained"
                            startIcon={
                                uploading ? <CircularProgress size={14} color="inherit" /> : <UploadFileIcon fontSize="small" />
                            }
                            disabled={uploading}
                            onClick={() => fileInputRef.current?.click()}
                            sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                        >
                            {uploading ? "Mengenkripsi..." : value ? "Ganti KTP" : "Upload KTP"}
                        </Button>
                    )}
                </Stack>
            </Stack>

            <Dialog open={previewOpen} onClose={handleClosePreview} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <LockIcon fontSize="small" color="success" />
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                            Preview Foto KTP (Dekripsi Aman)
                        </Typography>
                    </Stack>
                    <IconButton size="small" onClick={handleClosePreview}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers>
                    {previewLoading ? (
                        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                            <CircularProgress size={28} />
                        </Box>
                    ) : previewUrl ? (
                        <Box sx={{ display: "flex", justifyContent: "center" }}>
                            <img
                                src={previewUrl}
                                alt="Foto KTP"
                                style={{ maxWidth: "100%", maxHeight: "65vh", borderRadius: 8, objectFit: "contain" }}
                            />
                        </Box>
                    ) : null}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClosePreview} sx={{ textTransform: "none", fontWeight: 600 }}>
                        Tutup
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default EncryptedKtpUpload;
