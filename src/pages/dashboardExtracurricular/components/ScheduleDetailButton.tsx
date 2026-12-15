import React, { useMemo, useState } from "react";
import {
    Alert,
    Button,
    Chip,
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
import ScheduleIcon from "@mui/icons-material/Schedule";
import TodayIcon from "@mui/icons-material/Today";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";

interface ScheduleRow {
    day: string;
    time: string;
    isToday: boolean;
}

const DAY_NAMES_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function getTodayNameId(): string {
    return DAY_NAMES_ID[new Date().getDay()] || "";
}

function parseJadwalRows(jadwal?: string | null): ScheduleRow[] {
    if (!jadwal || jadwal.trim() === "-" || jadwal.trim() === "") return [];
    const todayLower = getTodayNameId().toLowerCase();

    return jadwal
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => {
            const match = part.match(/^([^(]+?)\s*\(([^)]+)\)$/);
            if (match) {
                const day = match[1].trim();
                const time = match[2].trim();
                return {
                    day,
                    time,
                    isToday: day.toLowerCase() === todayLower,
                };
            }
            return {
                day: part,
                time: "-",
                isToday: part.toLowerCase().includes(todayLower),
            };
        });
}

interface Props {
    jadwal?: string | null;
    namaEkstra?: string;
}

export const ScheduleDetailButton: React.FC<Props> = ({ jadwal, namaEkstra }) => {
    const [open, setOpen] = useState(false);
    const todayName = getTodayNameId();
    const rows = useMemo(() => parseJadwalRows(jadwal), [jadwal]);
    const hasToday = rows.some((r) => r.isToday);

    if (rows.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                -
            </Typography>
        );
    }

    return (
        <>
            <Button
                size="small"
                variant={hasToday ? "contained" : "outlined"}
                color="primary"
                startIcon={<ScheduleIcon fontSize="small" />}
                onClick={() => setOpen(true)}
                sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: 2,
                    whiteSpace: "nowrap",
                }}
            >
                {hasToday ? "Detail Jadwal (Hari Ini)" : `Detail Jadwal (${rows.length})`}
            </Button>

            <BaseDialog isOpen={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogHeader
                    title="Detail Jadwal Ekstrakurikuler"
                    description={`${namaEkstra || "Ekstrakurikuler"} • Hari ini: ${todayName}`}
                    onClose={() => setOpen(false)}
                />
                <DialogBody>
                    {rows.length === 0 ? (
                        <Alert severity="info">Belum ada jadwal terdaftar.</Alert>
                    ) : (
                        <TableContainer
                            component={Paper}
                            variant="outlined"
                            sx={{ borderRadius: 2.5, overflow: "hidden" }}
                        >
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 700, width: 56 }}>No</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Hari</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Jam Pelaksanaan</TableCell>
                                        <TableCell sx={{ fontWeight: 700, textAlign: "center" }}>Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {rows.map((row, idx) => (
                                        <TableRow
                                            key={`${row.day}-${row.time}-${idx}`}
                                            sx={{
                                                bgcolor: row.isToday ? "rgba(25, 118, 210, 0.08)" : "inherit",
                                            }}
                                        >
                                            <TableCell>{idx + 1}</TableCell>
                                            <TableCell>
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <Chip
                                                        size="small"
                                                        label={row.day}
                                                        color={row.isToday ? "primary" : "default"}
                                                        variant={row.isToday ? "filled" : "outlined"}
                                                        sx={{ fontWeight: 700, borderRadius: 999 }}
                                                    />
                                                </Stack>
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: row.isToday ? 700 : 500 }}>
                                                {row.time}
                                            </TableCell>
                                            <TableCell align="center">
                                                {row.isToday ? (
                                                    <Chip
                                                        size="small"
                                                        icon={<TodayIcon sx={{ fontSize: "14px !important" }} />}
                                                        label="Hari Ini"
                                                        color="primary"
                                                        sx={{ fontWeight: 700, borderRadius: 999 }}
                                                    />
                                                ) : (
                                                    <Chip
                                                        size="small"
                                                        label="Terjadwal"
                                                        variant="outlined"
                                                        sx={{ borderRadius: 999, color: "text.secondary" }}
                                                    />
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </DialogBody>
                <DialogFooter>
                    <Button
                        variant="outlined"
                        onClick={() => setOpen(false)}
                        sx={{ textTransform: "none", borderRadius: 2 }}
                    >
                        Tutup
                    </Button>
                </DialogFooter>
            </BaseDialog>
        </>
    );
};
