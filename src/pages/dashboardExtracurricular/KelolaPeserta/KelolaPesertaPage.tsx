import React, { useEffect, useState } from "react";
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
    Tooltip,
    Typography,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import PersonRemoveIcon from "@mui/icons-material/PersonRemove";
import { DashboardHeader } from "@components/Headers";
import { useExtracurricularList } from "../hook/useExtracurricularList";
import { useExtracurricularParticipants } from "../hook/useExtracurricularParticipants";
import { useExtracurricularStore } from "../store";
import { AddParticipantDialog } from "./AddParticipantDialog";

const KelolaPesertaPage: React.FC = () => {
    const {
        schoolInformations,
        selectedSchoolInfoId,
        setSelectedSchoolInfoId,
        items,
        loading: loadingEkstra,
    } = useExtracurricularList();

    const { selectedExtracurricularId, setSelectedExtracurricularId } = useExtracurricularStore();
    const [addOpen, setAddOpen] = useState(false);

    useEffect(() => {
        if (items.length > 0 && !items.some((i) => i.id_extracurricular === selectedExtracurricularId)) {
            setSelectedExtracurricularId(items[0].id_extracurricular);
        } else if (items.length === 0) {
            setSelectedExtracurricularId("");
        }
    }, [items, selectedExtracurricularId, setSelectedExtracurricularId]);

    const { participants, loading, addStudents, removeStudent } =
        useExtracurricularParticipants(selectedExtracurricularId);

    const activeStudentIds = participants
        .filter((p) => p.status === "aktif")
        .map((p) => p.id_student);

    return (
        <Box>
            <DashboardHeader
                title="Kelola Peserta Ekstrakurikuler"
                subtitle="Kelola daftar peserta aktif dan riwayat keanggotaan ekstrakurikuler"
                hideSchoolInfo
                breadcrumbs={[
                    { title: "Dashboard", path: "/dashboard" },
                    { title: "Ekstrakurikuler", path: "/ekstrakurikuler/peserta" },
                    { title: "Kelola Peserta", path: "/ekstrakurikuler/peserta" },
                ]}
            />

            <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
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

                        <FormControl size="small" sx={{ minWidth: 280 }}>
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
                    </Stack>

                    <Button
                        variant="contained"
                        startIcon={<PersonAddIcon />}
                        disabled={!selectedExtracurricularId}
                        onClick={() => setAddOpen(true)}
                        sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                    >
                        Tambah Siswa
                    </Button>
                </Stack>
            </Paper>

            {loadingEkstra ? (
                <Stack alignItems="center" py={5}>
                    <CircularProgress />
                </Stack>
            ) : !selectedExtracurricularId ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                    Belum ada ekstrakurikuler yang tersedia untuk Anda kelola pada periode ini.
                </Alert>
            ) : (
                <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700 }}>NIS</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Nama Siswa</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Didaftarkan Oleh</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Tanggal Daftar</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 700, textAlign: "center" }}>Aksi</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                                        <CircularProgress size={26} />
                                    </TableCell>
                                </TableRow>
                            ) : participants.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                                        <Typography color="text.secondary">Belum ada peserta terdaftar.</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                participants.map((p) => (
                                    <TableRow key={p.id_participant} hover>
                                        <TableCell>{p.nis}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{p.nama_siswa}</TableCell>
                                        <TableCell sx={{ textTransform: "capitalize" }}>{p.didaftarkan_oleh.replace("_", " ")}</TableCell>
                                        <TableCell>
                                            {p.tanggal_daftar ? new Date(p.tanggal_daftar).toLocaleDateString("id-ID") : "-"}
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                size="small"
                                                label={p.status === "aktif" ? "Aktif" : "Keluar"}
                                                color={p.status === "aktif" ? "success" : "default"}
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            {p.status === "aktif" && (
                                                <Tooltip title="Keluarkan dari Ekstrakurikuler">
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => {
                                                            if (window.confirm(`Keluarkan "${p.nama_siswa}" dari ekstrakurikuler ini?`)) {
                                                                removeStudent(p.id_participant);
                                                            }
                                                        }}
                                                    >
                                                        <PersonRemoveIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <AddParticipantDialog
                open={addOpen}
                onClose={() => setAddOpen(false)}
                existingStudentIds={activeStudentIds}
                onAdd={(ids) => addStudents(ids, () => setAddOpen(false))}
            />
        </Box>
    );
};

export default KelolaPesertaPage;
