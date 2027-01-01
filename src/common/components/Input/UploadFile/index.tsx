import React, { useCallback, useEffect, useState, useRef } from 'react';
import { Box, Button, Typography, IconButton, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import CropIcon from '@mui/icons-material/Crop';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import LinkIcon from '@mui/icons-material/Link';
import ImagePreviewModal from '@components/feedback/ImagePreviewModal';
import { BaseDialog, DialogHeader, DialogBody, DialogFooter } from '@components/Dialog';
import { API } from '@api/index';
import { parseGoogleDriveUrl } from '@utils/googleDrive';
import ImageCropDialog from './ImageCropDialog';

interface UploadFileDropzoneProps {
    onFileChange: (file: File | null) => void;
    accept?: string;
    value?: File | null;
    label?: string;
    helperText?: string;
    initialUrl?: string | null;
    /** Enable crop dialog on file select. Default true for image/* */
    enableCrop?: boolean;
    /** Crop aspect ratio. Default 1 (square) */
    cropAspect?: number;
    /** Tampilkan 2 pilihan: Upload Gambar atau Link Google Drive */
    enableGoogleDrive?: boolean;
    urlValue?: string | null;
    onUrlChange?: (url: string) => void;
}

const UploadFileDropzone: React.FC<UploadFileDropzoneProps> = ({
    onFileChange,
    accept = "image/*",
    value,
    label = "Upload File",
    helperText = "Drag and drop an image file here or click",
    initialUrl,
    enableCrop = true,
    cropAspect = 1,
    enableGoogleDrive = false,
    urlValue,
    onUrlChange,
}) => {
    const [isDragActive, setIsDragActive] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
    const [isInitialRemoved, setIsInitialRemoved] = useState(false);
    const [imageError, setImageError] = useState(false);
    const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);
    const [localPdfUrl, setLocalPdfUrl] = useState<string | null>(null);
    const [initialMeta, setInitialMeta] = useState<{ isPdf: boolean; name?: string }>({ isPdf: false });
    const [fileTypeError, setFileTypeError] = useState<string | null>(null);

    const initialLink = (urlValue || initialUrl || "").trim();
    const initialIsLink = Boolean(
        enableGoogleDrive &&
        (initialLink.startsWith("http://") || initialLink.startsWith("https://"))
    );
    const [inputMode, setInputMode] = useState<"upload" | "gdrive">(
        initialIsLink ? "gdrive" : "upload"
    );
    const [driveInput, setDriveInput] = useState<string>(
        initialIsLink ? initialLink : ""
    );
    const [driveImgError, setDriveImgError] = useState(false);
    const [driveRetryAlt, setDriveRetryAlt] = useState(false);

    // Crop state
    const [isCropOpen, setIsCropOpen] = useState(false);
    const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
    const [cropFileName, setCropFileName] = useState<string>("cropped-image.jpg");
    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        setIsInitialRemoved(false);
        setImageError(false);
        setInitialMeta({ isPdf: false });
        if (!initialUrl) return;
        const trimmed = initialUrl.trim();
        const fileId = trimmed.includes("/api/upload/")
            ? trimmed.split("/api/upload/")[1]?.split("?")[0]
            : !trimmed.includes("/") && !trimmed.includes(".")
            ? trimmed
            : null;
        if (trimmed.toLowerCase().includes(".pdf")) {
            setInitialMeta({ isPdf: true, name: trimmed.split("/").pop() });
        } else if (fileId) {
            new API()
                .GET<{ mime_type?: string; original_name?: string }>(`/upload/meta/${fileId}`)
                .then((res) => {
                    const mime = res?.data?.mime_type || "";
                    const orig = res?.data?.original_name || "";
                    if (mime.toLowerCase().includes("pdf") || orig.toLowerCase().endsWith(".pdf")) {
                        setInitialMeta({ isPdf: true, name: orig || "Dokumen PDF" });
                    }
                })
                .catch(() => {});
        }
    }, [initialUrl]);

    // Generate local preview URL when a File is selected
    useEffect(() => {
        if (value && value.type.startsWith("image/")) {
            const objectUrl = URL.createObjectURL(value);
            setPreviewUrl(objectUrl);
            setLocalPdfUrl(null);
            setImageError(false);
            return () => {
                URL.revokeObjectURL(objectUrl);
            };
        } else if (value && (value.type === "application/pdf" || value.name.toLowerCase().endsWith(".pdf"))) {
            const objectUrl = URL.createObjectURL(value);
            setPreviewUrl(null);
            setLocalPdfUrl(objectUrl);
            return () => {
                URL.revokeObjectURL(objectUrl);
            };
        } else {
            setPreviewUrl(null);
            setLocalPdfUrl(null);
        }
    }, [value]);

    const isImageFile = (file: File) => file.type.startsWith("image/");

    /**
     * Open crop dialog with the selected file, or pass through if crop disabled.
     */
    const handleFileSelected = useCallback(
        (file: File) => {
            setFileTypeError(null);
            const imageOnly = accept.includes("image/") && !accept.includes("pdf");
            if (imageOnly && !isImageFile(file)) {
                setFileTypeError("Input hanya boleh bertipe gambar (JPG, PNG, WEBP).");
                if (fileInputRef.current) fileInputRef.current.value = "";
                return;
            }
            if (enableCrop && isImageFile(file)) {
                const url = URL.createObjectURL(file);
                setCropImageSrc(url);
                setCropFileName(file.name);
                setOriginalFile(file);
                setIsCropOpen(true);
            } else {
                onFileChange(file);
            }
        },
        [accept, enableCrop, onFileChange]
    );

    const handleCropComplete = useCallback(
        (croppedFile: File) => {
            // Cleanup crop src
            if (cropImageSrc) {
                URL.revokeObjectURL(cropImageSrc);
            }
            setCropImageSrc(null);
            setIsCropOpen(false);
            setOriginalFile(null);
            onFileChange(croppedFile);
        },
        [cropImageSrc, onFileChange]
    );

    const handleUseOriginal = useCallback(() => {
        if (cropImageSrc) {
            URL.revokeObjectURL(cropImageSrc);
        }
        setCropImageSrc(null);
        setIsCropOpen(false);
        if (originalFile) {
            onFileChange(originalFile);
        }
        setOriginalFile(null);
    }, [cropImageSrc, originalFile, onFileChange]);

    const handleCropClose = useCallback(() => {
        if (cropImageSrc) {
            URL.revokeObjectURL(cropImageSrc);
        }
        setCropImageSrc(null);
        setIsCropOpen(false);
        setOriginalFile(null);
        // Reset the file input so user can pick the same file again
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }, [cropImageSrc]);

    const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFileSelected(e.dataTransfer.files[0]);
            e.dataTransfer.clearData();
        }
    }, [handleFileSelected]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFileSelected(e.target.files[0]);
        }
    }, [handleFileSelected]);

    const handleRemove = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsInitialRemoved(true);
        onFileChange(null);
        // Reset the file input
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleOpenZoom = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsPreviewModalOpen(true);
    };

    const handleOpenCropExisting = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (previewUrl && value) {
            const url = URL.createObjectURL(value);
            setCropImageSrc(url);
            setCropFileName(value.name);
            setOriginalFile(value);
            setIsCropOpen(true);
        }
    };

    // Determine the image/pdf src to display: newly picked file preview OR existing server url
    const resolvedInitialUrl = initialUrl
        ? initialUrl.startsWith("http") || initialUrl.startsWith("blob:") || initialUrl.startsWith("data:")
            ? initialUrl
            : initialUrl.startsWith("/api/")
            ? `${import.meta.env.VITE_BACKEND_URL || ""}${initialUrl}`
            : `${import.meta.env.VITE_BACKEND_URL || ""}/api/upload/${initialUrl}`
        : null;

    const fullInitialLinkUrl =
        resolvedInitialUrl && !resolvedInitialUrl.startsWith("blob:") && !resolvedInitialUrl.startsWith("data:")
            ? resolvedInitialUrl.startsWith("/") && typeof window !== "undefined"
                ? `${window.location.origin}${resolvedInitialUrl}`
                : resolvedInitialUrl
            : "";

    const isPdfFile = Boolean(
        (value && (value.type === "application/pdf" || value.name.toLowerCase().endsWith(".pdf"))) ||
        (!value && !isInitialRemoved && initialMeta.isPdf && resolvedInitialUrl)
    );
    const pdfSrc = localPdfUrl || (!value && !isInitialRemoved && initialMeta.isPdf ? resolvedInitialUrl : null);
    const displayImageSrc = isPdfFile
        ? null
        : previewUrl || (!value && !isInitialRemoved && !imageError && resolvedInitialUrl ? resolvedInitialUrl : null);

    const resolvedDrivePreviewUrl = (() => {
        const trimmed = driveInput.trim();
        if (!trimmed) return null;
        const parsed = parseGoogleDriveUrl(trimmed);
        if (parsed.isGoogleDrive && parsed.id) {
            return driveRetryAlt
                ? `https://lh3.googleusercontent.com/d/${parsed.id}=s1000`
                : `https://drive.google.com/thumbnail?id=${parsed.id}&sz=w1000`;
        }
        if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
            return trimmed;
        }
        return null;
    })();

    useEffect(() => {
        setDriveImgError(false);
        setDriveRetryAlt(false);
    }, [driveInput]);

    const handleDownloadImage = async (e: React.MouseEvent, targetSrc?: string | null) => {
        e.preventDefault();
        e.stopPropagation();
        if (!targetSrc) return;
        const cleanName = (value?.name || label || "foto").replace(/[^a-zA-Z0-9._-]/g, "_");
        const driveThumbMatch = targetSrc.match(/drive\.google\.com\/thumbnail\?id=([a-zA-Z0-9_-]+)/);
        if (driveThumbMatch?.[1]) {
            window.open(`https://drive.google.com/uc?export=download&id=${driveThumbMatch[1]}`, "_blank", "noopener,noreferrer");
            return;
        }
        try {
            const res = await fetch(targetSrc);
            const blob = await res.blob();
            const blobUrl = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = blobUrl;
            const ext = blob.type.split("/")[1]?.split(";")[0] || "jpg";
            a.download = cleanName.includes(".") ? cleanName : `${cleanName}.${ext}`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(blobUrl);
        } catch {
            window.open(targetSrc, "_blank", "noopener,noreferrer");
        }
    };

    useEffect(() => {
        if (!enableGoogleDrive) return;
        if (value) return;
        const incoming = (urlValue || initialUrl || "").trim();
        if (incoming && (incoming.startsWith("http://") || incoming.startsWith("https://"))) {
            setInputMode("gdrive");
            setDriveInput((prev) => (prev ? prev : incoming));
            setDriveImgError(false);
        } else if (fullInitialLinkUrl && !isPdfFile && !isInitialRemoved) {
            setDriveInput((prev) => (prev ? prev : fullInitialLinkUrl));
        }
    }, [enableGoogleDrive, urlValue, initialUrl, value, fullInitialLinkUrl, isPdfFile, isInitialRemoved]);

    const handleModeChange = (_: React.MouseEvent<HTMLElement>, nextMode: "upload" | "gdrive" | null) => {
        if (!nextMode) return;
        setInputMode(nextMode);
        setFileTypeError(null);
        setDriveImgError(false);
        if (nextMode === "gdrive") {
            const candidate = driveInput.trim() || (!isPdfFile && !isInitialRemoved ? fullInitialLinkUrl : "");
            if (candidate && !driveInput.trim()) {
                setDriveInput(candidate);
            }
            if (candidate) {
                const parsed = parseGoogleDriveUrl(candidate);
                if (parsed.isGoogleDrive && parsed.id) {
                    onUrlChange?.(`https://drive.google.com/thumbnail?id=${parsed.id}&sz=w1000`);
                } else if (candidate.startsWith("http://") || candidate.startsWith("https://")) {
                    onUrlChange?.(candidate);
                }
            }
        }
    };

    const handleDriveInputChange = (val: string) => {
        setDriveInput(val);
        setDriveImgError(false);
        const trimmed = val.trim();
        const parsed = parseGoogleDriveUrl(trimmed);
        if (parsed.isGoogleDrive && parsed.id) {
            onFileChange(null);
            onUrlChange?.(`https://drive.google.com/thumbnail?id=${parsed.id}&sz=w1000`);
        } else if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
            onFileChange(null);
            onUrlChange?.(trimmed);
        } else if (!trimmed) {
            onUrlChange?.("");
        }
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                {label && <Typography variant="caption" color="text.secondary">{label}</Typography>}
                {enableGoogleDrive && (
                    <ToggleButtonGroup
                        size="small"
                        exclusive
                        value={inputMode}
                        onChange={handleModeChange}
                        sx={{
                            '& .MuiToggleButton-root': {
                                textTransform: 'none',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                py: 0.35,
                                px: 1.25,
                            },
                        }}
                    >
                        <ToggleButton value="upload">
                            <CloudUploadIcon sx={{ fontSize: 15, mr: 0.5 }} />
                            Upload Gambar
                        </ToggleButton>
                        <ToggleButton value="gdrive">
                            <LinkIcon sx={{ fontSize: 15, mr: 0.5 }} />
                            Link
                        </ToggleButton>
                    </ToggleButtonGroup>
                )}
            </Box>

            {fileTypeError && (
                <Typography variant="caption" color="error" sx={{ fontWeight: 600 }}>
                    {fileTypeError}
                </Typography>
            )}

            {enableGoogleDrive && inputMode === "gdrive" ? (
                <Box
                    sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1.5,
                        p: 2,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1.5,
                        bgcolor: 'background.paper',
                    }}
                >
                    <TextField
                        label="Link Foto"
                        size="small"
                        fullWidth
                        placeholder="https://... atau link Google Drive gambar"
                        value={driveInput}
                        onChange={(e) => handleDriveInputChange(e.target.value)}
                        error={Boolean(driveInput.trim() && !resolvedDrivePreviewUrl)}
                        helperText={
                            driveInput.trim() && !resolvedDrivePreviewUrl
                                ? "Masukkan URL gambar yang valid (diawali http:// atau https://)"
                                : "Masukkan URL gambar langsung atau link Google Drive (pastikan akses publik & bertipe gambar)."
                        }
                    />
                    {resolvedDrivePreviewUrl && !driveImgError && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Box sx={{ position: 'relative', display: 'inline-block' }}>
                                <img
                                    src={resolvedDrivePreviewUrl}
                                    alt="Preview Foto"
                                    referrerPolicy="no-referrer"
                                    onClick={handleOpenZoom}
                                    onError={() => {
                                        const parsed = parseGoogleDriveUrl(driveInput.trim());
                                        if (parsed.isGoogleDrive && parsed.id && !driveRetryAlt) {
                                            setDriveRetryAlt(true);
                                        } else {
                                            setDriveImgError(true);
                                        }
                                    }}
                                    style={{
                                        width: 96,
                                        height: 96,
                                        objectFit: 'cover',
                                        borderRadius: 8,
                                        border: '1px solid #cbd5e1',
                                        cursor: 'zoom-in',
                                        display: 'block',
                                    }}
                                />
                                <IconButton
                                    size="small"
                                    onClick={handleOpenZoom}
                                    sx={{
                                        position: 'absolute',
                                        bottom: -8,
                                        right: -8,
                                        bgcolor: 'primary.main',
                                        color: 'white',
                                        boxShadow: 2,
                                        p: 0.5,
                                        '&:hover': { bgcolor: 'primary.dark' },
                                    }}
                                    title="Perbesar foto"
                                >
                                    <ZoomInIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 }}>
                                <Typography variant="caption" color="text.secondary">
                                    Preview foto dari link siap disimpan.
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<VisibilityIcon sx={{ fontSize: 15 }} />}
                                        onClick={handleOpenZoom}
                                        sx={{ textTransform: 'none', fontSize: '0.72rem', py: 0.25, px: 1.25, borderRadius: 1.5 }}
                                    >
                                        Lihat Foto
                                    </Button>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        color="success"
                                        startIcon={<DownloadIcon sx={{ fontSize: 15 }} />}
                                        onClick={(e) => handleDownloadImage(e, resolvedDrivePreviewUrl)}
                                        sx={{ textTransform: 'none', fontSize: '0.72rem', py: 0.25, px: 1.25, borderRadius: 1.5 }}
                                    >
                                        Download
                                    </Button>
                                </Box>
                            </Box>
                        </Box>
                    )}
                    {resolvedDrivePreviewUrl && driveImgError && (
                        <Typography variant="caption" color="error" sx={{ fontWeight: 600 }}>
                            Gambar tidak dapat dimuat. Pastikan link mengarah ke file gambar dan aksesnya publik.
                        </Typography>
                    )}
                </Box>
            ) : (
            <Box
                onDragEnter={handleDragEnter}
                onDragOver={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                component="label"
                sx={{
                    position: 'relative',
                    border: '2px dashed',
                    borderColor: isDragActive ? 'primary.main' : 'grey.400',
                    borderRadius: 1,
                    p: 2.5,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: isDragActive ? 'action.hover' : 'background.paper',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    minHeight: '140px',
                    '&:hover': {
                        bgcolor: 'action.hover',
                        borderColor: 'primary.main',
                    }
                }}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    hidden
                    accept={accept}
                    onChange={handleChange}
                />

                {displayImageSrc ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                        <Box
                            sx={{
                                position: 'relative',
                                display: 'inline-block',
                                borderRadius: 2,
                                overflow: 'visible',
                                '&:hover .zoom-overlay': {
                                    opacity: 1,
                                },
                            }}
                        >
                            <Box
                                component="img"
                                src={displayImageSrc}
                                alt="Preview"
                                onClick={handleOpenZoom}
                                onError={() => setImageError(true)}
                                sx={{
                                    width: 100,
                                    height: 100,
                                    borderRadius: 2,
                                    objectFit: 'cover',
                                    border: '2px solid',
                                    borderColor: 'grey.300',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                                    display: 'block',
                                    cursor: 'zoom-in',
                                    transition: 'transform 0.2s ease',
                                    '&:hover': {
                                        transform: 'scale(1.03)',
                                    },
                                }}
                            />

                            {/* Tombol Zoom Icon di sudut kanan bawah foto */}
                            <IconButton
                                size="small"
                                onClick={handleOpenZoom}
                                sx={{
                                    position: 'absolute',
                                    bottom: -8,
                                    right: -8,
                                    bgcolor: 'primary.main',
                                    color: 'white',
                                    boxShadow: 2,
                                    p: 0.5,
                                    '&:hover': { bgcolor: 'primary.dark' },
                                }}
                                title="Perbesar foto"
                            >
                                <ZoomInIcon sx={{ fontSize: 18 }} />
                            </IconButton>

                            {/* Tombol Crop ulang di sudut kiri bawah foto */}
                            {enableCrop && value && (
                                <IconButton
                                    size="small"
                                    onClick={handleOpenCropExisting}
                                    sx={{
                                        position: 'absolute',
                                        bottom: -8,
                                        left: -8,
                                        bgcolor: 'secondary.main',
                                        color: 'white',
                                        boxShadow: 2,
                                        p: 0.5,
                                        '&:hover': { bgcolor: 'secondary.dark' },
                                    }}
                                    title="Potong ulang"
                                >
                                    <CropIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                            )}

                            {/* Tombol Hapus Gambar di sudut kanan atas foto */}
                            <IconButton
                                size="small"
                                onClick={handleRemove}
                                color="error"
                                sx={{
                                    position: 'absolute',
                                    top: -10,
                                    right: -10,
                                    bgcolor: 'background.paper',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    boxShadow: 2,
                                    p: 0.5,
                                    '&:hover': { bgcolor: 'error.main', color: 'white' },
                                }}
                                title="Hapus gambar"
                            >
                                <CloseIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                        </Box>

                        <Typography
                            variant="caption"
                            sx={{
                                fontWeight: 500,
                                maxWidth: '220px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                textAlign: 'center',
                                mt: 0.5,
                            }}
                        >
                            {value ? value.name : 'Foto saat ini'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Klik foto untuk memperbesar • Klik area luar untuk ganti
                        </Typography>
                    </Box>
                ) : value || isPdfFile ? (
                    // Fallback for non-image files (PDF / dokumen)
                    <Stack spacing={1} alignItems="center">
                        <Stack direction="row" spacing={1} alignItems="center">
                            <PictureAsPdfIcon color="error" />
                            <Typography variant="body2" sx={{ maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600 }}>
                                {value ? value.name : initialMeta.name || 'Dokumen PDF saat ini'}
                            </Typography>
                            <IconButton size="small" onClick={handleRemove} color="error" title="Hapus file">
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        </Stack>
                        {pdfSrc && (
                            <Button
                                size="small"
                                variant="outlined"
                                startIcon={<VisibilityIcon />}
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setIsPdfPreviewOpen(true);
                                }}
                                sx={{ textTransform: 'none', borderRadius: 2 }}
                            >
                                Baca PDF
                            </Button>
                        )}
                    </Stack>
                ) : (
                    <>
                        <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 1 }}>
                            {helperText}
                        </Typography>
                        <CloudUploadIcon color="action" fontSize="large" />
                    </>
                )}
            </Box>
            )}

            {/* Modal Popup Fullscreen Image Preview with Zoom */}
            <ImagePreviewModal
                open={isPreviewModalOpen}
                onClose={() => setIsPreviewModalOpen(false)}
                src={inputMode === "gdrive" ? resolvedDrivePreviewUrl : displayImageSrc}
                title={value?.name || (inputMode === "gdrive" ? "Preview Foto Link" : initialUrl ? "Foto Profil" : undefined)}
            />

            {/* Modal Popup PDF Reader */}
            <BaseDialog
                isOpen={isPdfPreviewOpen}
                onClose={() => setIsPdfPreviewOpen(false)}
                maxWidth="md"
            >
                <DialogHeader
                    title={`Pratinjau PDF — ${value?.name || initialMeta.name || "Dokumen"}`}
                    onClose={() => setIsPdfPreviewOpen(false)}
                />
                <DialogBody>
                    {pdfSrc && (
                        <iframe
                            src={pdfSrc}
                            title="Pratinjau PDF"
                            style={{ width: "100%", height: "520px", border: "none", borderRadius: 8 }}
                        />
                    )}
                </DialogBody>
                <DialogFooter>
                    <Button
                        onClick={() => setIsPdfPreviewOpen(false)}
                        variant="contained"
                        disableElevation
                        sx={{ borderRadius: "8px", textTransform: "none", px: 3 }}
                    >
                        Tutup
                    </Button>
                </DialogFooter>
            </BaseDialog>

            {/* Crop Dialog */}
            <ImageCropDialog
                open={isCropOpen}
                imageSrc={cropImageSrc}
                onClose={handleCropClose}
                onCropComplete={handleCropComplete}
                onUseOriginal={handleUseOriginal}
                aspect={cropAspect}
                fileName={cropFileName}
            />
        </Box>
    );
};

export default UploadFileDropzone;
