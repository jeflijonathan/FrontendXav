import React, { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Chip,
    CircularProgress,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { DashboardHeader } from "@components/Headers";
import ExtracurricularService from "@api/extracurricular/service";
import type { MyExtracurricularModel } from "@api/extracurricular/model";
import { snackbar } from "@utils/snackbar";
import { ScheduleDetailButton } from "../components/ScheduleDetailButton";

const extraService = new ExtracurricularService();

const EkstrakurikulerSayaPage: React.FC = () => {
    const [items, setItems] = useState<MyExtracurricularModel[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        extraService.getMyExtracurriculars({
            onSuccess: (data) => setItems(data),
            onError: (err) => snackbar.error(err.message || "Gagal memuat ekstrakurikuler saya"),
            onFullfilled: () => setLoading(false),
        });
    }, []);

    return (
        <Box>
            <DashboardHeader
                title="Ekstrakurikuler Saya"
                description="Daftar ekstrakurikuler yang Anda ikuti beserta nilai deskripsi dari pembina"
            />

            {loading ? (
                <Stack alignItems="center" py={6}>
                    <CircularProgress />
                </Stack>
            ) : items.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                    Anda belum terdaftar pada ekstrakurikuler apa pun. Silakan buka menu{" "}
                    <strong>Registrasi Ekstrakurikuler</strong> untuk mendaftar.
                </Alert>
            ) : (
                <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700 }}>Nama Ekstra</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Tahun Ajaran / Semester</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Jadwal</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Pembina</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Predikat</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Deskripsi Nilai</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {items.map((item) => (
                                <TableRow key={item.id_participant} hover>
                                    <TableCell sx={{ fontWeight: 600 }}>{item.nama_ekstra}</TableCell>
                                    <TableCell sx={{ textTransform: "capitalize" }}>
                                        TP {item.periode} • {item.semester}
                                    </TableCell>
                                    <TableCell>
                                        <ScheduleDetailButton
                                            jadwal={item.jadwal}
                                            namaEkstra={item.nama_ekstra}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {item.coaches.length > 0 ? item.coaches.join(", ") : "-"}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            size="small"
                                            label={item.status_peserta === "aktif" ? "Aktif" : "Keluar"}
                                            color={item.status_peserta === "aktif" ? "success" : "default"}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ textTransform: "capitalize", fontWeight: 600 }}>
                                        {item.grade?.predikat_label || "-"}
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">
                                            {item.grade?.deskripsi || "Belum dinilai"}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
};

export default EkstrakurikulerSayaPage;
