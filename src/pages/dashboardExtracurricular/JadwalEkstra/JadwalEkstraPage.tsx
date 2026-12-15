import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Card,
    Chip,
    CircularProgress,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import EventNoteIcon from "@mui/icons-material/EventNote";
import { DashboardHeader } from "@components/Headers";
import ExtracurricularService from "@api/extracurricular/service";
import type { MyExtracurricularModel } from "@api/extracurricular/model";
import { snackbar } from "@utils/snackbar";

const extraService = new ExtracurricularService();
const DAY_NAMES_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

interface StudentScheduleRow {
    id_extracurricular: string;
    nama_ekstra: string;
    subtitle: string;
    day: string;
    time: string;
    isToday: boolean;
}

const JadwalEkstraPage: React.FC = () => {
    const [myExtras, setMyExtras] = useState<MyExtracurricularModel[]>([]);
    const [loading, setLoading] = useState(true);
    const todayName = DAY_NAMES_ID[new Date().getDay()] || "";

    useEffect(() => {
        extraService.getMyExtracurriculars({
            onSuccess: (data) => setMyExtras(data),
            onError: (err) => snackbar.error(err.message || "Gagal memuat jadwal ekstrakurikuler"),
            onFullfilled: () => setLoading(false),
        });
    }, []);

    const scheduleRows = useMemo<StudentScheduleRow[]>(() => {
        const todayLower = todayName.toLowerCase();
        const rows: StudentScheduleRow[] = [];

        myExtras.forEach((ex) => {
            if (ex.status_peserta !== "aktif") return;
            const rawJadwal = (ex.jadwal || "").trim();
            if (!rawJadwal || rawJadwal === "-") return;

            rawJadwal
                .split(",")
                .map((p) => p.trim())
                .filter(Boolean)
                .forEach((part) => {
                    const m = part.match(/^([^(]+?)\s*\(([^)]+)\)$/);
                    const day = m ? m[1].trim() : part;
                    const time = m ? m[2].trim() : "-";
                    rows.push({
                        id_extracurricular: ex.id_extracurricular,
                        nama_ekstra: ex.nama_ekstra,
                        subtitle: `${ex.category_extra_name || "Ekstrakurikuler"} • TP ${ex.periode}`,
                        day,
                        time,
                        isToday: day.toLowerCase() === todayLower,
                    });
                });
        });

        return rows;
    }, [myExtras, todayName]);

    return (
        <Box>
            <DashboardHeader
                title="Jadwal Ekstrakurikuler"
                description="Jadwal kegiatan ekstrakurikuler yang Anda ikuti. Hari yang berwarna biru menandakan jadwal hari ini."
            >
                <Chip
                    size="small"
                    label={`Hari Ini: ${todayName}`}
                    color="primary"
                    variant="outlined"
                    sx={{ fontWeight: 700, borderRadius: 999 }}
                />
            </DashboardHeader>

            {loading ? (
                <Stack alignItems="center" py={6}>
                    <CircularProgress />
                </Stack>
            ) : scheduleRows.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                    Belum ada jadwal ekstrakurikuler aktif. Silakan daftar melalui menu{" "}
                    <strong>Registrasi Ekstrakurikuler</strong>.
                </Alert>
            ) : (
                <Card variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
                    <Box
                        sx={{
                            px: 2.5,
                            py: 1.75,
                            borderBottom: "1px solid",
                            borderColor: "divider",
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                        }}
                    >
                        <EventNoteIcon color="primary" fontSize="small" />
                        <Typography variant="subtitle1" fontWeight={700}>
                            Daftar Jadwal Ekstrakurikuler
                        </Typography>
                    </Box>
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: "action.hover" }}>
                                    <TableCell sx={{ fontWeight: 700, width: 64 }}>No</TableCell>
                                    <TableCell sx={{ fontWeight: 700, width: 150 }}>Hari</TableCell>
                                    <TableCell sx={{ fontWeight: 700, width: 180 }}>Jam</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Nama Ekstra</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {scheduleRows.map((row, idx) => (
                                    <TableRow
                                        key={`${row.id_extracurricular}-${row.day}-${row.time}-${idx}`}
                                        hover
                                        sx={{
                                            bgcolor: row.isToday ? "rgba(25, 118, 210, 0.05)" : "inherit",
                                        }}
                                    >
                                        <TableCell sx={{ color: "text.secondary" }}>{idx + 1}</TableCell>
                                        <TableCell>
                                            <Chip
                                                size="small"
                                                label={row.day}
                                                color={row.isToday ? "primary" : "default"}
                                                variant={row.isToday ? "filled" : "outlined"}
                                                sx={{
                                                    fontWeight: 700,
                                                    borderRadius: 999,
                                                    px: 0.5,
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: row.isToday ? 700 : 500 }}>
                                            {row.time}
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={700}>
                                                {row.nama_ekstra}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {row.subtitle}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            )}
        </Box>
    );
};

export default JadwalEkstraPage;
