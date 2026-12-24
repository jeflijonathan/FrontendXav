import React, { useState } from "react";
import {
    Box,
    Button,
    Chip,
    CircularProgress,
    MenuItem,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import DrawIcon from "@mui/icons-material/Draw";
import SaveIcon from "@mui/icons-material/Save";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import DescriptionIcon from "@mui/icons-material/Description";
import DownloadIcon from "@mui/icons-material/Download";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import type {
    InternshipAttendanceRowModel,
    InternshipAttendanceSheetResponse,
} from "@api/internshipSupervisor/model";
import { getNowHHMM, isNonWorkingStatus, isPastDate, STATUS_OPTIONS } from "../../utils/attendanceHelpers";
import type { SignTargetState } from "../../hooks/usePklAttendance";

interface AttendanceTableProps {
    sheet: InternshipAttendanceSheetResponse;
    editableRows: InternshipAttendanceRowModel[];
    isStudent: boolean;
    canSignConfirm: boolean;
    savingDate: string | null;
    onRowFieldChange: (
        dateStr: string,
        field: "jam_datang" | "jam_pulang" | "status" | "ket_tidak_hadir",
        value: string
    ) => void;
    onSaveRow: (row: InternshipAttendanceRowModel) => void;
    onOpenSign: (target: SignTargetState) => void;
    onOpenCheckout: (row: InternshipAttendanceRowModel) => void;
}

export const AttendanceTable: React.FC<AttendanceTableProps> = ({
    sheet,
    editableRows,
    isStudent,
    canSignConfirm,
    savingDate,
    onRowFieldChange,
    onSaveRow,
    onOpenSign,
    onOpenCheckout,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const [previewSurat, setPreviewSurat] = useState<{
        dataUrl: string;
        filename: string;
        dateLabel: string;
    } | null>(null);

    return (
        <>
            <TableContainer>
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f1f5f9" }}>
                            <TableCell rowSpan={2} sx={{ fontWeight: 900, textAlign: "center", width: 65 }}>
                                Hari Ke
                            </TableCell>
                            <TableCell rowSpan={2} sx={{ fontWeight: 900, minWidth: 165 }}>
                                Hari / Tanggal
                            </TableCell>
                            <TableCell colSpan={2} sx={{ fontWeight: 900, textAlign: "center" }}>
                                Absensi Kerja
                            </TableCell>
                            <TableCell rowSpan={2} sx={{ fontWeight: 900, minWidth: 230 }}>
                                Ket Tidak Hadir
                            </TableCell>
                            <TableCell rowSpan={2} sx={{ fontWeight: 900, textAlign: "center", minWidth: 170 }}>
                                Paraf Pembimbing IDUKA
                            </TableCell>
                            <TableCell rowSpan={2} sx={{ fontWeight: 900, textAlign: "center", width: 110 }}>
                                Aksi
                            </TableCell>
                        </TableRow>
                        <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f1f5f9" }}>
                            <TableCell sx={{ fontWeight: 800, textAlign: "center", minWidth: 130 }}>
                                Datang
                            </TableCell>
                            <TableCell sx={{ fontWeight: 800, textAlign: "center", minWidth: 130 }}>
                                Pulang
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {editableRows.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Belum ada data presensi kehadiran yang ditambahkan. Klik tombol &quot;Tambah Kehadiran&quot; untuk mencatat kehadiran.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            editableRows.map((row) => {
                                const isNonWork = isNonWorkingStatus(row.status);
                                const pastForStudent = isStudent && isPastDate(row.date);
                                const disableInlineEdit = isStudent || isNonWork;
                                const canStudentCheckout =
                                    isStudent &&
                                    !pastForStudent &&
                                    row.status === "HADIR" &&
                                    Boolean(row.jam_datang) &&
                                    !row.jam_pulang;
                                return (
                                    <TableRow key={row.date} hover>
                                        <TableCell sx={{ textAlign: "center", fontWeight: 800 }}>
                                            {row.hari_ke}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                {row.date_label}
                                            </Typography>
                                            {(row.scheduled_masuk || row.scheduled_pulang) && (
                                                <Typography variant="caption" color="text.secondary">
                                                    Jadwal: {row.scheduled_masuk || "-"} -{" "}
                                                    {row.scheduled_pulang || "-"}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", justifyContent: "center" }} >
                                                <TextField
                                                    type="time"
                                                    size="small"
                                                    disabled={disableInlineEdit}
                                                    value={row.jam_datang || ""}
                                                    onChange={(e) =>
                                                        onRowFieldChange(row.date, "jam_datang", e.target.value)
                                                    }
                                                    sx={{ width: 112 }}
                                                />
                                                {!disableInlineEdit && (
                                                    <Tooltip title="Isi jam sekarang">
                                                        <Button
                                                            size="small"
                                                            sx={{ minWidth: 28, px: 0.5 }}
                                                            onClick={() =>
                                                                onRowFieldChange(
                                                                    row.date,
                                                                    "jam_datang",
                                                                    getNowHHMM()
                                                                )
                                                            }
                                                        >
                                                            <AccessTimeIcon fontSize="small" />
                                                        </Button>
                                                    </Tooltip>
                                                )}
                                            </Stack>
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            <Stack direction="row" spacing={0.5} sx={{ alignItem: "center", justifyContent: "center" }}>
                                                <TextField
                                                    type="time"
                                                    size="small"
                                                    disabled={disableInlineEdit}
                                                    value={row.jam_pulang || ""}
                                                    onChange={(e) =>
                                                        onRowFieldChange(row.date, "jam_pulang", e.target.value)
                                                    }
                                                    sx={{ width: 112 }}
                                                />
                                                {!disableInlineEdit && (
                                                    <Tooltip title="Isi jam sekarang">
                                                        <Button
                                                            size="small"
                                                            sx={{ minWidth: 28, px: 0.5 }}
                                                            onClick={() =>
                                                                onRowFieldChange(
                                                                    row.date,
                                                                    "jam_pulang",
                                                                    getNowHHMM()
                                                                )
                                                            }
                                                        >
                                                            <AccessTimeIcon fontSize="small" />
                                                        </Button>
                                                    </Tooltip>
                                                )}
                                            </Stack>
                                        </TableCell>
                                        <TableCell>
                                            <Stack spacing={0.75}>
                                                <TextField
                                                    select
                                                    size="small"
                                                    disabled={isStudent}
                                                    value={row.status || ""}
                                                    slotProps={{ select: { displayEmpty: true } }}
                                                    onChange={(e) =>
                                                        onRowFieldChange(row.date, "status", e.target.value)
                                                    }
                                                    sx={{ minWidth: 135 }}
                                                >
                                                    {STATUS_OPTIONS.map((opt) => (
                                                        <MenuItem key={opt.value} value={opt.value}>
                                                            {opt.label}
                                                        </MenuItem>
                                                    ))}
                                                </TextField>
                                                <TextField
                                                    size="small"
                                                    disabled={isStudent}
                                                    placeholder={
                                                        row.status === "LIBUR"
                                                            ? "Alasan libur..."
                                                            : isNonWork
                                                            ? "Alasan sakit/izin..."
                                                            : "Catatan (opsional)"
                                                    }
                                                    value={row.ket_tidak_hadir || ""}
                                                    onChange={(e) =>
                                                        onRowFieldChange(
                                                            row.date,
                                                            "ket_tidak_hadir",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                                {row.status === "IZIN" && row.surat_izin && (
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        color="info"
                                                        startIcon={<DescriptionIcon />}
                                                        onClick={() =>
                                                            setPreviewSurat({
                                                                dataUrl: row.surat_izin || "",
                                                                filename: row.surat_izin_filename || `surat-izin-${row.date}`,
                                                                dateLabel: row.date_label,
                                                            })
                                                        }
                                                        sx={{ alignSelf: "flex-start", fontSize: "11px", py: 0.25 }}
                                                    >
                                                        Lihat Surat Izin
                                                    </Button>
                                                )}
                                            </Stack>
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            {row.paraf_signature ? (
                                                <Stack spacing={0.5} sx={{ alignItems: "center" }}>
                                                    <Box
                                                        component="img"
                                                        src={row.paraf_signature}
                                                        alt="Paraf Pembimbing IDUKA"
                                                        sx={{
                                                            height: 44,
                                                            maxWidth: 120,
                                                            objectFit: "contain",
                                                            bgcolor: "#ffffff",
                                                            borderRadius: 1,
                                                            p: 0.25,
                                                            border: "1px solid #e2e8f0",
                                                        }}
                                                    />
                                                    <Chip
                                                        size="small"
                                                        color="success"
                                                        icon={<CheckCircleIcon />}
                                                        label="Terkonfirmasi"
                                                        sx={{ height: 20, fontSize: "10px", fontWeight: 700 }}
                                                    />
                                                    {canSignConfirm && (
                                                        <Button
                                                            size="small"
                                                            variant="text"
                                                            onClick={() => onOpenSign({ mode: "row", row })}
                                                            sx={{ fontSize: "10.5px", py: 0 }}
                                                        >
                                                            Ubah Paraf
                                                        </Button>
                                                    )}
                                                </Stack>
                                            ) : canSignConfirm ? (
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    color="primary"
                                                    startIcon={<DrawIcon />}
                                                    onClick={() => onOpenSign({ mode: "row", row })}
                                                    sx={{ fontWeight: 700, fontSize: "11px" }}
                                                >
                                                    Paraf & Konfirmasi
                                                </Button>
                                            ) : (
                                                <Chip
                                                    size="small"
                                                    label="Menunggu Paraf"
                                                    variant="outlined"
                                                    sx={{ fontSize: "10.5px" }}
                                                />
                                            )}
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            {isStudent ? (
                                                canStudentCheckout ? (
                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        color="success"
                                                        startIcon={<VerifiedUserIcon />}
                                                        onClick={() => onOpenCheckout(row)}
                                                        sx={{ fontWeight: 700, fontSize: "11px", whiteSpace: "nowrap" }}
                                                    >
                                                        Absen Pulang
                                                    </Button>
                                                ) : pastForStudent ? (
                                                    <Tooltip title="Tanggal sudah lewat. Hanya Pembimbing PKL / IDUKA yang dapat mengubah.">
                                                        <Chip
                                                            size="small"
                                                            label="Lewat Tanggal"
                                                            variant="outlined"
                                                            sx={{ fontSize: "10.5px" }}
                                                        />
                                                    </Tooltip>
                                                ) : (
                                                    <Chip
                                                        size="small"
                                                        color="success"
                                                        variant="outlined"
                                                        label="Tercatat"
                                                        sx={{ fontSize: "10.5px", fontWeight: 700 }}
                                                    />
                                                )
                                            ) : (
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    startIcon={
                                                        savingDate === row.date ? (
                                                            <CircularProgress size={14} color="inherit" />
                                                        ) : (
                                                            <SaveIcon />
                                                        )
                                                    }
                                                    disabled={savingDate === row.date}
                                                    onClick={() => onSaveRow(row)}
                                                    sx={{ fontWeight: 700, fontSize: "11px" }}
                                                >
                                                    Simpan
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </TableContainer >

            {/* Footer Tanda Tangan Pembimbing IDUKA */}
            < Box
                sx={{
                    px: 3,
                    py: 3,
                    borderTop: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                    display: "flex",
                    justifyContent: "flex-end",
                }
                }
            >
                <Stack spacing={1} sx={{ minWidth: 230, alignItems: "center" }}>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>
                        Pembimbing IDUKA
                    </Typography>
                    {sheet.footer_paraf_signature ? (
                        <Box
                            component="img"
                            src={sheet.footer_paraf_signature}
                            alt="Tanda Tangan Pembimbing IDUKA"
                            sx={{
                                height: 76,
                                maxWidth: 200,
                                objectFit: "contain",
                                bgcolor: "#ffffff",
                                borderRadius: 1,
                                p: 0.5,
                                border: "1px solid #e2e8f0",
                            }}
                        />
                    ) : (
                        <Box
                            sx={{
                                height: 72,
                                width: 190,
                                borderBottom: `1.5px solid ${isDark ? "#71717a" : "#334155"}`,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Typography variant="caption" color="text.secondary">
                                Belum ditandatangani
                            </Typography>
                        </Box>
                    )}
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        ({sheet.nama_pembimbing_iduka})
                    </Typography>
                    {canSignConfirm && (
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<DrawIcon />}
                            onClick={() => onOpenSign({ mode: "footer" })}
                            sx={{ fontWeight: 700 }}
                        >
                            {sheet.footer_paraf_signature
                                ? "Ubah Tanda Tangan IDUKA"
                                : "Tanda Tangan Digital IDUKA"}
                        </Button>
                    )}
                </Stack>
            </Box >

            <BaseDialog
                isOpen={Boolean(previewSurat)}
                onClose={() => setPreviewSurat(null)}
                maxWidth="md"
                fullWidth
            >
                <DialogHeader
                    title="Surat Izin Peserta PKL"
                    description={
                        previewSurat
                            ? `${previewSurat.dateLabel} • ${previewSurat.filename}`
                            : ""
                    }
                    onClose={() => setPreviewSurat(null)}
                />
                <DialogBody sx={{ pt: 2 }}>
                    {previewSurat?.dataUrl.startsWith("data:application/pdf") ? (
                        <Box
                            component="iframe"
                            src={previewSurat.dataUrl}
                            title="Preview Surat Izin PDF"
                            sx={{ width: "100%", height: 500, border: "1px solid", borderColor: "divider", borderRadius: 1 }}
                        />
                    ) : previewSurat?.dataUrl ? (
                        <Box
                            component="img"
                            src={previewSurat.dataUrl}
                            alt="Surat Izin"
                            sx={{
                                display: "block",
                                mx: "auto",
                                maxWidth: "100%",
                                maxHeight: 520,
                                objectFit: "contain",
                                borderRadius: 1,
                                border: "1px solid",
                                borderColor: "divider",
                            }}
                        />
                    ) : null}
                </DialogBody>
                <DialogFooter>
                    {previewSurat?.dataUrl && (
                        <Button
                            component="a"
                            href={previewSurat.dataUrl}
                            download={previewSurat.filename}
                            variant="outlined"
                            startIcon={<DownloadIcon />}
                        >
                            Unduh Surat
                        </Button>
                    )}
                    <Button variant="contained" onClick={() => setPreviewSurat(null)}>
                        Tutup
                    </Button>
                </DialogFooter>
            </BaseDialog>
        </>
    );
};

export default AttendanceTable;
