import React, { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EventNoteIcon from "@mui/icons-material/EventNote";
import GroupIcon from "@mui/icons-material/Group";
import PersonIcon from "@mui/icons-material/Person";
import { DashboardHeader } from "@components/Headers";
import ExtracurricularService from "@api/extracurricular/service";
import { useExtracurricularList } from "../hook/useExtracurricularList";
import type { ExtracurricularResponseModel, ExtracurricularSemester } from "@api/extracurricular/model";
import { snackbar } from "@utils/snackbar";
import { ScheduleDetailButton } from "../components/ScheduleDetailButton";

const extraService = new ExtracurricularService();

const RegistrasiEkstraPage: React.FC = () => {
    const {
        schoolInformations,
        selectedSchoolInfoId,
        setSelectedSchoolInfoId,
        selectedSemester,
        setSelectedSemester,
        items,
        loading,
        errorMessage,
        refetch,
    } = useExtracurricularList({ forRegistration: true });

    const [confirmTarget, setConfirmTarget] = useState<ExtracurricularResponseModel | null>(null);
    const [registering, setRegistering] = useState(false);

    const handleConfirmRegister = async () => {
        if (!confirmTarget) return;
        setRegistering(true);
        await extraService.registerSelf(confirmTarget.id_extracurricular, {
            onSuccess: () => {
                snackbar.success(`Berhasil mendaftar ke ${confirmTarget.nama_ekstra}!`);
                setConfirmTarget(null);
                refetch();
            },
            onError: (err) => snackbar.error(err.message || "Gagal mendaftar ekstrakurikuler"),
            onFullfilled: () => setRegistering(false),
        });
    };

    return (
        <Box>
            <DashboardHeader
                title="Registrasi Ekstrakurikuler"
                subtitle="Pilih dan daftar ekstrakurikuler aktif pada tahun ajaran & semester berjalan"
                hideSchoolInfo
                breadcrumbs={[
                    { title: "Dashboard", path: "/dashboard" },
                    { title: "Ekstrakurikuler", path: "/ekstrakurikuler/registrasi" },
                    { title: "Registrasi", path: "/ekstrakurikuler/registrasi" },
                ]}
            />

            <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                    <FormControl size="small" sx={{ minWidth: 200 }}>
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

                    <FormControl size="small" sx={{ minWidth: 160 }}>
                        <InputLabel>Semester</InputLabel>
                        <Select
                            label="Semester"
                            value={selectedSemester}
                            onChange={(e) => setSelectedSemester(e.target.value as ExtracurricularSemester | "")}
                        >
                            <MenuItem value="">Semua</MenuItem>
                            <MenuItem value="ganjil">Ganjil</MenuItem>
                            <MenuItem value="genap">Genap</MenuItem>
                        </Select>
                    </FormControl>
                </Stack>
            </Paper>

            {loading ? (
                <Stack alignItems="center" py={6}>
                    <CircularProgress />
                </Stack>
            ) : items.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                    {errorMessage || "Belum ada ekstrakurikuler aktif yang dibuka pada periode ini."}
                </Alert>
            ) : (
                <Grid container spacing={2.5}>
                    {items.map((ek) => {
                        const isFull = ek.sisa_kuota !== null && ek.sisa_kuota <= 0;
                        const isRegistered = Boolean(ek.is_registered);
                        return (
                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={ek.id_extracurricular}>
                                <Card
                                    elevation={0}
                                    sx={{
                                        height: "100%",
                                        display: "flex",
                                        flexDirection: "column",
                                        borderRadius: 3,
                                        border: "1px solid",
                                        borderColor: isRegistered ? "success.main" : "divider",
                                    }}
                                >
                                    <CardContent sx={{ flex: 1 }}>
                                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1} mb={1}>
                                            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.05rem" }}>
                                                {ek.nama_ekstra}
                                            </Typography>
                                            <Chip
                                                size="small"
                                                label={ek.semester.toUpperCase()}
                                                color="primary"
                                                variant="outlined"
                                            />
                                        </Stack>

                                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>
                                            Jenis: <strong>{ek.category_extra_name}</strong>
                                        </Typography>

                                        <Stack spacing={0.8} sx={{ fontSize: "0.85rem" }}>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <EventNoteIcon fontSize="small" color="action" />
                                                <ScheduleDetailButton
                                                    jadwal={ek.jadwal}
                                                    namaEkstra={ek.nama_ekstra}
                                                />
                                            </Stack>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <PersonIcon fontSize="small" color="action" />
                                                <Typography variant="body2">
                                                    Pembina:{" "}
                                                    {ek.coaches.length > 0
                                                        ? ek.coaches.map((c) => c.name).join(", ")
                                                        : "-"}
                                                </Typography>
                                            </Stack>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <GroupIcon fontSize="small" color="action" />
                                                <Typography variant="body2">
                                                    Sisa Kuota:{" "}
                                                    <strong>
                                                        {ek.sisa_kuota !== null ? `${ek.sisa_kuota} / ${ek.kuota}` : "Tidak Dibatasi"}
                                                    </strong>
                                                </Typography>
                                            </Stack>
                                        </Stack>

                                        {ek.deskripsi && (
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                                                {ek.deskripsi}
                                            </Typography>
                                        )}
                                    </CardContent>

                                    <CardActions sx={{ p: 2, pt: 0 }}>
                                        {isRegistered ? (
                                            <Button
                                                fullWidth
                                                variant="outlined"
                                                color="success"
                                                disabled
                                                startIcon={<CheckCircleIcon />}
                                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                                            >
                                                Sudah Terdaftar
                                            </Button>
                                        ) : isFull ? (
                                            <Button
                                                fullWidth
                                                variant="outlined"
                                                disabled
                                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                                            >
                                                Kuota penuh
                                            </Button>
                                        ) : (
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                onClick={() => setConfirmTarget(ek)}
                                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                                            >
                                                Daftar
                                            </Button>
                                        )}
                                    </CardActions>
                                </Card>
                            </Grid>
                        );
                    })}
                </Grid>
            )}

            <Dialog open={Boolean(confirmTarget)} onClose={() => !registering && setConfirmTarget(null)} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ fontWeight: 700 }}>Konfirmasi Pendaftaran</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">
                        Apakah Anda yakin ingin mendaftar ke ekstrakurikuler{" "}
                        <strong>{confirmTarget?.nama_ekstra}</strong> (Semester{" "}
                        <strong>{confirmTarget?.semester}</strong>)?
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setConfirmTarget(null)} disabled={registering} sx={{ textTransform: "none" }}>
                        Batal
                    </Button>
                    <Button
                        variant="contained"
                        disabled={registering}
                        onClick={handleConfirmRegister}
                        sx={{ textTransform: "none", fontWeight: 700 }}
                    >
                        {registering ? "Mendaftar..." : "Ya, Daftar"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default RegistrasiEkstraPage;
