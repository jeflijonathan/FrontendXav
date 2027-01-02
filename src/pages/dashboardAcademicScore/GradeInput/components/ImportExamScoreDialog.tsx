import React, { useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DownloadIcon from "@mui/icons-material/Download";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import LearningObjectiveService from "@api/learningObjective/service";
import { snackbar } from "@utils/snackbar";

interface ImportResult {
  exam_type: string;
  class_name: string;
  mapel_name: string;
  updated_count: number;
  skipped_count: number;
  skipped_details: Array<{
    row: number;
    nis: string;
    nama: string;
    reason: string;
  }>;
}

interface ImportExamScoreDialogProps {
  open: boolean;
  examType: "uts" | "uas";
  idSchoolInformation: string;
  idClass: string;
  idMapel: string;
  className: string;
  mapelName: string;
  onClose: () => void;
  onImported: () => void;
}

const ImportExamScoreDialog: React.FC<ImportExamScoreDialogProps> = ({
  open,
  examType,
  idSchoolInformation,
  idClass,
  idMapel,
  className,
  mapelName,
  onClose,
  onImported,
}) => {
  const service = useMemo(() => new LearningObjectiveService(), []);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const examLabel = examType === "uts" ? "UTS" : "UAS";

  const handleResetAndClose = () => {
    if (uploading || downloading) return;
    setSelectedFile(null);
    setResult(null);
    setErrorMsg(null);
    onClose();
  };

  const handleDownloadTemplate = async () => {
    if (!idSchoolInformation || !idClass || !idMapel) {
      snackbar.warning("Pilih periode, kelas, dan mata pelajaran terlebih dahulu.");
      return;
    }
    setDownloading(true);
    setErrorMsg(null);
    try {
      await service.downloadExamTemplate({
        id_school_information: idSchoolInformation,
        id_class: idClass,
        id_mapel: idMapel,
        exam_type: examType,
      });
      snackbar.success(`Template Nilai ${examLabel} berhasil diunduh.`);
    } catch (err: any) {
      const msg = err?.message || `Gagal mengunduh template Nilai ${examLabel}.`;
      setErrorMsg(msg);
      snackbar.error(msg);
    } finally {
      setDownloading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setErrorMsg(null);
    setResult(null);
    if (f && !f.name.toLowerCase().endsWith(".xlsx")) {
      setErrorMsg("File harus berformat Excel (.xlsx).");
      setSelectedFile(null);
      return;
    }
    setSelectedFile(f);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setErrorMsg("Pilih file Excel (.xlsx) terlebih dahulu.");
      return;
    }
    setUploading(true);
    setErrorMsg(null);
    try {
      const res: ImportResult = await service.importExamScores({
        file: selectedFile,
        id_school_information: idSchoolInformation,
        id_class: idClass,
        id_mapel: idMapel,
        exam_type: examType,
      });
      setResult(res);
      snackbar.success(
        `Import Nilai ${examLabel} selesai: ${res.updated_count} siswa berhasil diperbarui.`
      );
      onImported();
    } catch (err: any) {
      const detail = err?.response?.data?.detail ?? err?.detail;
      const msg =
        typeof detail === "string"
          ? detail
          : err?.message || `Gagal mengimport Nilai ${examLabel}.`;
      setErrorMsg(msg);
      snackbar.error(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleResetAndClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontWeight: 800,
          pb: 1.5,
        }}
      >
        <span>Import Nilai {examLabel} (Excel)</span>
        <IconButton size="small" onClick={handleResetAndClose} disabled={uploading}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2.5}>
          {/* Info Target Kelas & Mapel */}
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip
              label={`Jenis: Nilai ${examLabel}`}
              color={examType === "uts" ? "primary" : "secondary"}
              size="small"
              sx={{ fontWeight: 700 }}
            />
            <Chip
              label={`Kelas: ${className || "-"}`}
              variant="outlined"
              size="small"
              sx={{ fontWeight: 600 }}
            />
            <Chip
              label={`Mapel: ${mapelName || "-"}`}
              variant="outlined"
              size="small"
              sx={{ fontWeight: 600 }}
            />
          </Stack>

          {errorMsg && (
            <Alert severity="error" onClose={() => setErrorMsg(null)}>
              {errorMsg}
            </Alert>
          )}

          {/* Langkah 1: Download Template */}
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "action.hover",
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
              1. Unduh Template Nilai {examLabel}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>
              Template sudah berisi daftar <strong>NIS</strong> dan <strong>Nama</strong> siswa pada
              kelas <strong>{className}</strong>. Guru cukup mengisi kolom{" "}
              <strong>Nilai Siswa</strong> (0–100).
            </Typography>
            <Button
              variant="outlined"
              color="success"
              size="small"
              startIcon={
                downloading ? <CircularProgress size={15} color="inherit" /> : <DownloadIcon />
              }
              disabled={downloading}
              onClick={handleDownloadTemplate}
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
            >
              {downloading ? "Mengunduh..." : `Download Template ${examLabel} (.xlsx)`}
            </Button>
          </Box>

          <Divider />

          {/* Langkah 2: Upload Excel */}
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
              2. Unggah File Excel Nilai {examLabel}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>
              Sistem otomatis mencocokkan kolom <strong>NIS</strong> dengan daftar siswa pada kelas{" "}
              <strong>{className}</strong>. Baris dengan NIS yang tidak terdaftar di kelas ini akan
              dilewati.
            </Typography>

            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />

            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
              <Button
                variant="outlined"
                size="small"
                startIcon={<CloudUploadIcon />}
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
              >
                Pilih File Excel (.xlsx)
              </Button>
              <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 280 }}>
                {selectedFile ? selectedFile.name : "Belum ada file dipilih"}
              </Typography>
            </Stack>
          </Box>

          {/* Ringkasan Hasil Import */}
          {result && (
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                border: "1px solid",
                borderColor: result.skipped_count > 0 ? "warning.main" : "success.main",
                bgcolor: "background.paper",
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                {result.skipped_count > 0 ? (
                  <WarningAmberIcon color="warning" fontSize="small" />
                ) : (
                  <CheckCircleIcon color="success" fontSize="small" />
                )}
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  Hasil Import Nilai {result.exam_type}: {result.updated_count} berhasil,{" "}
                  {result.skipped_count} dilewati
                </Typography>
              </Stack>

              {result.skipped_details.length > 0 && (
                <TableContainer sx={{ maxHeight: 160 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700, fontSize: 11 }}>Baris</TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 11 }}>NIS</TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 11 }}>Alasan Dilewati</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {result.skipped_details.map((s, idx) => (
                        <TableRow key={idx}>
                          <TableCell sx={{ fontSize: 11 }}>{s.row}</TableCell>
                          <TableCell sx={{ fontSize: 11 }}>{s.nis}</TableCell>
                          <TableCell sx={{ fontSize: 11, color: "error.main" }}>
                            {s.reason}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={handleResetAndClose}
          disabled={uploading}
          sx={{ textTransform: "none", fontWeight: 600 }}
        >
          Tutup
        </Button>
        <Button
          variant="contained"
          color={examType === "uts" ? "primary" : "secondary"}
          disabled={!selectedFile || uploading}
          onClick={handleUpload}
          startIcon={
            uploading ? <CircularProgress size={16} color="inherit" /> : <CloudUploadIcon />
          }
          sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
        >
          {uploading ? "Mengupload..." : `Upload Nilai ${examLabel}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ImportExamScoreDialog;
