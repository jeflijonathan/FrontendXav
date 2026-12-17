import React, { useEffect, useRef, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import ClearIcon from "@mui/icons-material/Clear";
import CheckIcon from "@mui/icons-material/Check";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";

interface SignatureCanvasDialogProps {
    open: boolean;
    title: string;
    subtitle?: string;
    initialSignature?: string;
    savedSignature?: string;
    loading?: boolean;
    onClose: () => void;
    onSave: (dataUrl: string) => void;
}

export const SignatureCanvasDialog: React.FC<SignatureCanvasDialogProps> = ({
    open,
    title,
    subtitle,
    initialSignature,
    savedSignature,
    loading = false,
    onClose,
    onSave,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const isDrawingRef = useRef(false);
    const [hasDrawn, setHasDrawn] = useState(false);

    useEffect(() => {
        if (!open) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.6;
        setHasDrawn(false);

        if (initialSignature) {
            const img = new Image();
            img.onload = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                setHasDrawn(true);
            };
            img.src = initialSignature;
        }
    }, [open, initialSignature]);

    const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current!;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY,
        };
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        canvas.setPointerCapture(e.pointerId);
        const pos = getPos(e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        isDrawingRef.current = true;
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
        if (!isDrawingRef.current) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const pos = getPos(e);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        setHasDrawn(true);
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
        if (!isDrawingRef.current) return;
        isDrawingRef.current = false;
        try {
            canvasRef.current?.releasePointerCapture(e.pointerId);
        } catch {
            // ignore
        }
    };

    const handleClear = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setHasDrawn(false);
    };

    const handleConfirm = () => {
        const canvas = canvasRef.current;
        if (!canvas || !hasDrawn) return;
        const dataUrl = canvas.toDataURL("image/png");
        onSave(dataUrl);
    };

    return (
        <BaseDialog isOpen={open} onClose={onClose} maxWidth="sm">
            <DialogHeader title={title} description={subtitle} onClose={onClose} />
            <DialogBody>
                <Stack spacing={1.5}>
                    <Typography variant="caption" color="text.secondary">
                        Goreskan tanda tangan / paraf digital pada kotak putih di bawah ini menggunakan mouse atau layar sentuh.
                    </Typography>

                    <Box
                        sx={{
                            border: `2px dashed ${isDark ? "#3f3f46" : "#94a3b8"}`,
                            borderRadius: 2,
                            bgcolor: "#ffffff",
                            overflow: "hidden",
                            touchAction: "none",
                        }}
                    >
                        <canvas
                            ref={canvasRef}
                            width={520}
                            height={200}
                            style={{ width: "100%", height: 190, display: "block", cursor: "crosshair" }}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerCancel={handlePointerUp}
                        />
                    </Box>

                    <Stack direction="row" spacing={1} sx={{ justifyContent: "space-between", flexWrap: "wrap" }} useFlexGap>
                        <Button
                            size="small"
                            variant="outlined"
                            color="inherit"
                            startIcon={<ClearIcon />}
                            onClick={handleClear}
                        >
                            Hapus / Ulangi
                        </Button>
                        {savedSignature && (
                            <Button
                                size="small"
                                variant="outlined"
                                color="primary"
                                startIcon={<ContentCopyIcon />}
                                onClick={() => onSave(savedSignature)}
                                disabled={loading}
                            >
                                Gunakan Paraf Terakhir
                            </Button>
                        )}
                    </Stack>
                </Stack>
            </DialogBody>
            <DialogFooter>
                <Button variant="outlined" onClick={onClose} disabled={loading}>
                    Batal
                </Button>
                <Button
                    variant="contained"
                    color="success"
                    startIcon={<CheckIcon />}
                    disabled={!hasDrawn || loading}
                    onClick={handleConfirm}
                    sx={{ fontWeight: 800 }}
                >
                    {loading ? "Menyimpan..." : "Simpan & Konfirmasi Paraf"}
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default SignatureCanvasDialog;
