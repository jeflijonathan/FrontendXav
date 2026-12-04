import React, { useEffect, useState } from "react";
import { Box, Button, Typography, Stack, Chip } from "@mui/material";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { API } from "@api/index";
import { resolveProofUrl } from "../List/utils/leaveLetterHelper";

export interface ProofDialogData {
    studentName: string;
    letterTypeName: string;
    startDate: string;
    endDate: string;
    proofFileUrl?: string | null;
    verifiedByName?: string | null;
    reason?: string | null;
}

interface DetailLeaveContentDialogProps {
    data: ProofDialogData;
}

const extractFileId = (rawUrl?: string | null): string | null => {
    if (!rawUrl) return null;
    const trimmed = rawUrl.trim();
    if (trimmed.includes("/api/upload/")) {
        const parts = trimmed.split("/api/upload/");
        return parts[1]?.split("?")[0] || null;
    }
    if (!trimmed.includes("/") && !trimmed.includes(".")) {
        return trimmed;
    }
    return null;
};

const DetailLeaveContentDialog: React.FC<DetailLeaveContentDialogProps> = ({ data }) => {
    const resolvedUrl = resolveProofUrl(data.proofFileUrl);
    const [isPdf, setIsPdf] = useState(
        Boolean(resolvedUrl && resolvedUrl.toLowerCase().includes(".pdf"))
    );
    const [imgError, setImgError] = useState(false);

    useEffect(() => {
        setImgError(false);
        const byExt = Boolean(resolvedUrl && resolvedUrl.toLowerCase().includes(".pdf"));
        setIsPdf(byExt);

        const fileId = extractFileId(data.proofFileUrl);
        if (fileId && !byExt) {
            new API()
                .GET<{ mime_type?: string; original_name?: string }>(`/upload/meta/${fileId}`)
                .then((res) => {
                    const mime = res?.data?.mime_type || "";
                    const orig = res?.data?.original_name || "";
                    if (mime.toLowerCase().includes("pdf") || orig.toLowerCase().endsWith(".pdf")) {
                        setIsPdf(true);
                    }
                })
                .catch(() => {});
        }
    }, [data.proofFileUrl, resolvedUrl]);

    return (
        <Stack spacing={2}>
            <Stack direction="row" spacing={1} flexWrap="wrap">
                <Chip size="small" color="primary" label={`Jenis: ${data.letterTypeName}`} />
                <Chip
                    size="small"
                    variant="outlined"
                    label={`Tanggal Izin: ${data.startDate} s/d ${data.endDate}`}
                />
                {data.verifiedByName && (
                    <Chip
                        size="small"
                        color="success"
                        variant="outlined"
                        label={`Dikonfirmasi: ${data.verifiedByName}`}
                    />
                )}
            </Stack>

            {data.reason && (
                <Box
                    sx={{
                        p: 1.5,
                        borderRadius: 1.5,
                        bgcolor: "action.hover",
                        fontSize: "13px",
                    }}
                >
                    <Typography variant="caption" sx={{ fontWeight: 700, display: "block", mb: 0.5 }}>
                        Alasan / Keterangan:
                    </Typography>
                    <Box
                        dangerouslySetInnerHTML={{ __html: data.reason }}
                        sx={{ "& p": { m: 0 } }}
                    />
                </Box>
            )}

            {resolvedUrl && !imgError ? (
                <Box
                    sx={{
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                        overflow: "hidden",
                        textAlign: "center",
                        bgcolor: "#f8fafc",
                        p: 1,
                    }}
                >
                    {isPdf ? (
                        <Stack spacing={1}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 1 }}>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <PictureAsPdfIcon color="error" fontSize="small" />
                                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                                        Pratinjau Dokumen PDF
                                    </Typography>
                                </Stack>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    component="a"
                                    href={resolvedUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    startIcon={<OpenInNewIcon fontSize="small" />}
                                    sx={{ textTransform: "none" }}
                                >
                                    Baca PDF di Tab Baru
                                </Button>
                            </Stack>
                            <iframe
                                src={resolvedUrl}
                                title="Bukti Surat PDF"
                                style={{ width: "100%", height: "480px", border: "none", borderRadius: 6 }}
                            />
                        </Stack>
                    ) : (
                        <img
                            src={resolvedUrl}
                            alt="Bukti Surat Izin"
                            onError={() => setImgError(true)}
                            style={{
                                maxWidth: "100%",
                                maxHeight: "480px",
                                objectFit: "contain",
                                borderRadius: 8,
                                margin: "0 auto",
                            }}
                        />
                    )}
                </Box>
            ) : (
                <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
                    {imgError
                        ? "File bukti surat tidak ditemukan di server (silakan unggah ulang pada menu Edit Guru Piket)."
                        : "Tidak ada file bukti surat (foto/PDF) yang dilampirkan."}
                </Typography>
            )}
        </Stack>
    );
};

export default DetailLeaveContentDialog;
