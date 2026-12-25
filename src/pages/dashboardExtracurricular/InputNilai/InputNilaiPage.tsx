import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Paper,
    Select,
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
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckIcon from "@mui/icons-material/Check";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import GradingIcon from "@mui/icons-material/Grading";
import ListAltIcon from "@mui/icons-material/ListAlt";
import SaveIcon from "@mui/icons-material/Save";
import ExtracurricularService from "@api/extracurricular/service";
import useAuthStore from "@common/store/useAuthStore";
import { useExtracurricularList } from "../hook/useExtracurricularList";
import { useExtracurricularParticipants } from "../hook/useExtracurricularParticipants";
import { useExtracurricularGrades } from "../hook/useExtracurricularGrades";
import { useExtracurricularStore } from "../store";
import {
    generateExtracurricularDescription,
    PREDIKAT_OPTIONS,
} from "../utils/gradeTemplate";
import type { ExtracurricularPredikat } from "@api/extracurricular/model";
import { snackbar } from "@utils/snackbar";

const extraService = new ExtracurricularService();

const InputNilaiPage: React.FC = () => {
    const { activeRole } = useAuthStore();
    const isTeacher = (activeRole || "").toLowerCase().trim() === "guru";

    const [activeStep, setActiveStep] = useState<"tp" | "grades">("tp");
    const [exportingExcel, setExportingExcel] = useState(false);

    const {
        schoolInformations,
        selectedSchoolInfoId,
        setSelectedSchoolInfoId,
        items,
        errorMessage,
    } = useExtracurricularList();

    const { selectedExtracurricularId, setSelectedExtracurricularId } = useExtracurricularStore();

    useEffect(() => {
        if (items.length > 0 && !items.some((i) => i.id_extracurricular === selectedExtracurricularId)) {
            setSelectedExtracurricularId(items[0].id_extracurricular);
        } else if (items.length === 0) {
            setSelectedExtracurricularId("");
        }
    }, [items, selectedExtracurricularId, setSelectedExtracurricularId]);

    const { participants, loading, refetch } = useExtracurricularParticipants(selectedExtracurricularId);
    const { tps, loadingTps, savingGrades, addTp, updateTp, deleteTp, saveBulkGrades } =
        useExtracurricularGrades(selectedExtracurricularId);

    // Inline "+ Tambah TP" & inline edit state (seperti menu Nilai Akademik)
    const [isAddingTP, setIsAddingTP] = useState(false);
    const [newTpText, setNewTpText] = useState("");
    const [editingTpId, setEditingTpId] = useState<string | null>(null);
    const [editingTpText, setEditingTpText] = useState("");
    const [selectedTpId, setSelectedTpId] = useState<string>("");

    const [predikatMap, setPredikatMap] = useState<Record<string, ExtracurricularPredikat | "">>({});

    const activeParticipants = useMemo(
        () => participants.filter((p) => p.status === "aktif"),
        [participants]
    );

    useEffect(() => {
        if (tps.length > 0 && !tps.some((t) => t.id_tp === selectedTpId)) {
            setSelectedTpId(tps[0].id_tp);
        } else if (tps.length === 0) {
            setSelectedTpId("");
        }
    }, [tps, selectedTpId]);

    useEffect(() => {
        const next: Record<string, ExtracurricularPredikat | ""> = {};
        activeParticipants.forEach((p) => {
            if (p.grade && (!selectedTpId || p.grade.id_tp === selectedTpId)) {
                next[p.id_participant] = p.grade.predikat;
            } else {
                next[p.id_participant] = "";
            }
        });
        setPredikatMap(next);
    }, [activeParticipants, selectedTpId]);

    const handleSaveInlineNewTP = async () => {
        const trimmed = newTpText.trim();
        if (!trimmed) {
            setIsAddingTP(false);
            setNewTpText("");
            return;
        }
        await addTp(trimmed, () => {
            setIsAddingTP(false);
            setNewTpText("");
        });
    };

    const handleSaveInlineEditTP = async () => {
        if (!editingTpId) return;
        const trimmed = editingTpText.trim();
        if (!trimmed) {
            setEditingTpId(null);
            return;
        }
        await updateTp(editingTpId, trimmed, () => {
            setEditingTpId(null);
            setEditingTpText("");
        });
    };

    const handleChangePredikat = (participantId: string, value: ExtracurricularPredikat | "") => {
        setPredikatMap((prev) => ({
            ...prev,
            [participantId]: value,
        }));
    };

    const handleSaveAll = async () => {
        if (!selectedTpId) {
            snackbar.warning("Pilih Tujuan Pembelajaran (TP) pada filter terlebih dahulu.");
            return;
        }
        const payload = Object.entries(predikatMap)
            .filter(([, pred]) => Boolean(pred))
            .map(([id_participant, pred]) => ({
                id_participant,
                id_tp: selectedTpId,
                predikat: pred as ExtracurricularPredikat,
            }));
        if (payload.length === 0) {
            snackbar.warning("Pilih Predikat untuk minimal 1 peserta.");
            return;
        }
        await saveBulkGrades(payload, refetch);
    };

    const selectedTpObj = useMemo(
        () => tps.find((t) => t.id_tp === selectedTpId) || null,
        [tps, selectedTpId]
    );

    const handleExportExcel = async () => {
        if (!selectedExtracurricularId) {
            snackbar.warning("Pilih ekstrakurikuler terlebih dahulu.");
            return;
        }
        setExportingExcel(true);
        try {
            await extraService.exportGradesExcel(selectedExtracurricularId);
            snackbar.success("Daftar Nilai Ekstrakurikuler berhasil diunduh.");
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal mengunduh Daftar Nilai Ekstrakurikuler.");
        } finally {
            setExportingExcel(false);
        }
    };

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            {/* Top Bar (mengikuti gaya Kurikulum Merdeka / Nilai Akademik) */}
            <Paper
                elevation={0}
                sx={{
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    display: "flex",
                    flexDirection: { xs: "column", md: "row" },
                    alignItems: { xs: "flex-start", md: "center" },
                    justifyContent: "space-between",
                    gap: 1.5,
                }}
            >
                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        {isTeacher ? "Penilaian Ekstrakurikuler" : "Rekap Nilai Ekstrakurikuler"}
                    </Typography>
                    <Typography color="text.disabled">|</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                        1. Input TP → 2. Nilai Deskripsi (Tanpa Angka)
                    </Typography>
                </Stack>

                <Chip
                    icon={<CheckCircleIcon sx={{ fontSize: 16 }} />}
                    label="Tersimpan & Sinkron"
                    color="success"
                    variant="outlined"
                    size="small"
                    sx={{ fontWeight: 700 }}
                />
            </Paper>

            {/* Stepper Alur Kerja (1. Input TP -> 2. Nilai Deskripsi) */}
            <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
                <Button
                    variant={activeStep === "tp" ? "contained" : "outlined"}
                    onClick={() => setActiveStep("tp")}
                    startIcon={<ListAltIcon />}
                    sx={{ borderRadius: 2.5, textTransform: "none", fontWeight: 700, px: 2.5 }}
                >
                    1. Input TP ({tps.length})
                </Button>
                <Button
                    variant={activeStep === "grades" ? "contained" : "outlined"}
                    onClick={() => setActiveStep("grades")}
                    startIcon={<GradingIcon />}
                    sx={{ borderRadius: 2.5, textTransform: "none", fontWeight: 700, px: 2.5 }}
                >
                    2. Nilai Deskripsi ({activeParticipants.length} Peserta)
                </Button>
            </Stack>

            {/* Filter Ekstrakurikuler */}
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2}
                    alignItems={{ xs: "stretch", md: "center" }}
                    justifyContent="space-between"
                >
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} flex={1}>
                        <FormControl size="small" sx={{ minWidth: 180 }}>
                            <InputLabel>Tahun Ajaran</InputLabel>
                            <Select
                                label="Tahun Ajaran"
                                value={selectedSchoolInfoId}
                                onChange={(e) => setSelectedSchoolInfoId(e.target.value)}
                            >
                                {schoolInformations.map((si) => (
                                    <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                        TP {si.periode}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 260 }}>
                            <InputLabel>Pilih Ekstrakurikuler</InputLabel>
                            <Select
                                label="Pilih Ekstrakurikuler"
                                value={selectedExtracurricularId}
                                onChange={(e) => setSelectedExtracurricularId(e.target.value)}
                            >
                                {items.map((ek) => (
                                    <MenuItem key={ek.id_extracurricular} value={ek.id_extracurricular}>
                                        {ek.nama_ekstra} ({ek.semester})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {activeStep === "grades" && (
                            <FormControl size="small" sx={{ minWidth: 280 }}>
                                <InputLabel>Tujuan Pembelajaran (TP)</InputLabel>
                                <Select
                                    label="Tujuan Pembelajaran (TP)"
                                    value={selectedTpId}
                                    onChange={(e) => setSelectedTpId(e.target.value)}
                                >
                                    {tps.length === 0 ? (
                                        <MenuItem value="">Belum ada TP</MenuItem>
                                    ) : (
                                        tps.map((t, idx) => (
                                            <MenuItem key={t.id_tp} value={t.id_tp}>
                                                TP {idx + 1}: {t.deskripsi_tp}
                                            </MenuItem>
                                        ))
                                    )}
                                </Select>
                            </FormControl>
                        )}
                    </Stack>

                    {activeStep === "tp" ? (
                        <Stack direction="row" spacing={1.5}>
                            <Button
                                variant="outlined"
                                color="success"
                                startIcon={
                                    exportingExcel ? <CircularProgress size={16} color="inherit" /> : <FileDownloadIcon />
                                }
                                disabled={!selectedExtracurricularId || exportingExcel}
                                onClick={handleExportExcel}
                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                            >
                                {exportingExcel ? "Mengunduh..." : "Export Excel"}
                            </Button>
                            <Button
                                variant="contained"
                                endIcon={<ArrowForwardIcon />}
                                disabled={!selectedExtracurricularId}
                                onClick={() => setActiveStep("grades")}
                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                            >
                                Lanjut ke Nilai Deskripsi
                            </Button>
                        </Stack>
                    ) : (
                        <Stack direction="row" spacing={1.5} flexWrap="wrap">
                            <Button
                                variant="outlined"
                                color="success"
                                startIcon={
                                    exportingExcel ? <CircularProgress size={16} color="inherit" /> : <FileDownloadIcon />
                                }
                                disabled={!selectedExtracurricularId || exportingExcel}
                                onClick={handleExportExcel}
                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                            >
                                {exportingExcel ? "Mengunduh..." : "Export Excel"}
                            </Button>
                            <Button
                                variant="outlined"
                                startIcon={<ArrowBackIcon />}
                                onClick={() => setActiveStep("tp")}
                                sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                            >
                                Kembali ke Input TP
                            </Button>
                            {isTeacher && (
                                <Button
                                    variant="contained"
                                    startIcon={
                                        savingGrades ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />
                                    }
                                    disabled={savingGrades || activeParticipants.length === 0 || tps.length === 0}
                                    onClick={handleSaveAll}
                                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                                >
                                    {savingGrades ? "Menyimpan..." : "Simpan Semua Nilai"}
                                </Button>
                            )}
                        </Stack>
                    )}
                </Stack>
            </Paper>

            {!selectedExtracurricularId ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                    {errorMessage || "Belum ada ekstrakurikuler yang tersedia pada periode ini."}
                </Alert>
            ) : activeStep === "tp" ? (
                /* STEP 1: SETTING TP (GAYA NILAI AKADEMIK) */
                <Paper elevation={0} sx={{ borderRadius: 3, border: "1px solid", borderColor: "divider", overflow: "hidden" }}>
                    <Box sx={{ p: 2.5, borderBottom: "1px solid", borderColor: "divider", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                Daftar Tujuan Pembelajaran (TP)
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                TP yang diinput di sini akan menjadi pilihan pada form input nilai deskripsi peserta.
                            </Typography>
                        </Box>
                        {isTeacher && !isAddingTP && (
                            <Button
                                variant="contained"
                                size="small"
                                startIcon={<AddIcon />}
                                onClick={() => setIsAddingTP(true)}
                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                            >
                                + Tambah TP
                            </Button>
                        )}
                    </Box>

                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700, width: 90 }}>Kode</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Deskripsi Tujuan Pembelajaran (TP)</TableCell>
                                    {isTeacher && (
                                        <TableCell sx={{ fontWeight: 700, width: 120, textAlign: "center" }}>
                                            Aksi
                                        </TableCell>
                                    )}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loadingTps ? (
                                    <TableRow>
                                        <TableCell colSpan={isTeacher ? 3 : 2} align="center" sx={{ py: 4 }}>
                                            <CircularProgress size={24} />
                                        </TableCell>
                                    </TableRow>
                                ) : tps.length === 0 && !isAddingTP ? (
                                    <TableRow>
                                        <TableCell colSpan={isTeacher ? 3 : 2} align="center" sx={{ py: 4 }}>
                                            <Typography color="text.secondary">
                                                Belum ada Tujuan Pembelajaran.{" "}
                                                {isTeacher ? 'Klik "+ Tambah TP" untuk menambahkan.' : ""}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    tps.map((tp, idx) => (
                                        <TableRow key={tp.id_tp} hover>
                                            <TableCell sx={{ fontWeight: 700, color: "primary.main" }}>
                                                TP {idx + 1}
                                            </TableCell>
                                            <TableCell>
                                                {editingTpId === tp.id_tp ? (
                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <TextField
                                                            size="small"
                                                            fullWidth
                                                            autoFocus
                                                            value={editingTpText}
                                                            onChange={(e) => setEditingTpText(e.target.value)}
                                                            onKeyDown={(e) => {
                                                                if (e.key === "Enter") handleSaveInlineEditTP();
                                                                if (e.key === "Escape") setEditingTpId(null);
                                                            }}
                                                        />
                                                        <IconButton size="small" color="success" onClick={handleSaveInlineEditTP}>
                                                            <CheckIcon fontSize="small" />
                                                        </IconButton>
                                                        <IconButton size="small" onClick={() => setEditingTpId(null)}>
                                                            <CloseIcon fontSize="small" />
                                                        </IconButton>
                                                    </Stack>
                                                ) : (
                                                    tp.deskripsi_tp
                                                )}
                                            </TableCell>
                                            {isTeacher && (
                                                <TableCell align="center">
                                                    <Tooltip title="Edit TP">
                                                        <IconButton
                                                            size="small"
                                                            color="primary"
                                                            onClick={() => {
                                                                setEditingTpId(tp.id_tp);
                                                                setEditingTpText(tp.deskripsi_tp);
                                                            }}
                                                        >
                                                            <EditIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Hapus TP">
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => deleteTp(tp.id_tp)}
                                                        >
                                                            <DeleteOutlineIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </TableCell>
                                            )}
                                        </TableRow>
                                    ))
                                )}

                                {isTeacher && isAddingTP && (
                                    <TableRow sx={{ bgcolor: "action.hover" }}>
                                        <TableCell sx={{ fontWeight: 700, color: "primary.main" }}>Baru</TableCell>
                                        <TableCell>
                                            <TextField
                                                size="small"
                                                fullWidth
                                                autoFocus
                                                placeholder="Contoh: menguasai teknik dasar passing bola voli"
                                                value={newTpText}
                                                onChange={(e) => setNewTpText(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") handleSaveInlineNewTP();
                                                    if (e.key === "Escape") {
                                                        setIsAddingTP(false);
                                                        setNewTpText("");
                                                    }
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            <IconButton size="small" color="success" onClick={handleSaveInlineNewTP}>
                                                <CheckIcon fontSize="small" />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                onClick={() => {
                                                    setIsAddingTP(false);
                                                    setNewTpText("");
                                                }}
                                            >
                                                <CloseIcon fontSize="small" />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            ) : (
                /* STEP 2: INPUT NILAI DESKRIPSI BERDASARKAN TP & PREDIKAT (TANPA ANGKA) */
                <>
                    {tps.length === 0 && (
                        <Alert severity="warning" sx={{ borderRadius: 2 }}>
                            Belum ada Tujuan Pembelajaran (TP).{" "}
                            {isTeacher
                                ? 'Silakan kembali ke langkah "1. Input TP" untuk menambahkan TP terlebih dahulu.'
                                : ""}
                        </Alert>
                    )}

                    <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700 }}>NIS</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Nama Peserta</TableCell>
                                    <TableCell sx={{ fontWeight: 700, minWidth: 190 }}>Predikat</TableCell>
                                    <TableCell sx={{ fontWeight: 700, minWidth: 340 }}>Deskripsi Otomatis</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={4} align="center" sx={{ py: 5 }}>
                                            <CircularProgress size={26} />
                                        </TableCell>
                                    </TableRow>
                                ) : activeParticipants.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} align="center" sx={{ py: 5 }}>
                                            <Typography color="text.secondary">
                                                Belum ada peserta aktif pada ekstrakurikuler ini.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    activeParticipants.map((p) => {
                                        const currentPred = predikatMap[p.id_participant] || "";
                                        const previewText =
                                            currentPred && selectedTpObj
                                                ? generateExtracurricularDescription(
                                                      selectedTpObj.deskripsi_tp,
                                                      currentPred
                                                  )
                                                : "-";

                                        return (
                                            <TableRow key={p.id_participant} hover>
                                                <TableCell>{p.nis}</TableCell>
                                                <TableCell sx={{ fontWeight: 600 }}>{p.nama_siswa}</TableCell>
                                                <TableCell>
                                                    {isTeacher ? (
                                                        <Select
                                                            size="small"
                                                            fullWidth
                                                            displayEmpty
                                                            disabled={!selectedTpId}
                                                            value={currentPred}
                                                            onChange={(e) =>
                                                                handleChangePredikat(
                                                                    p.id_participant,
                                                                    e.target.value as ExtracurricularPredikat | ""
                                                                )
                                                            }
                                                        >
                                                            <MenuItem value="">-- Pilih Predikat --</MenuItem>
                                                            {PREDIKAT_OPTIONS.map((opt) => (
                                                                <MenuItem key={opt.value} value={opt.value}>
                                                                    {opt.label}
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                    ) : (
                                                        PREDIKAT_OPTIONS.find(
                                                            (o) => o.value === currentPred
                                                        )?.label || "-"
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" sx={{ fontStyle: "italic" }}>
                                                        {previewText}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            )}
        </Box>
    );
};

export default InputNilaiPage;
