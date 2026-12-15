import React from "react";
import { Box, Card, Chip, Typography, Tooltip, CircularProgress, Stack } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type {
    DailyAttendanceStatus,
    DailyMeetingItem,
    DailyMonthlyLedgerResponse,
} from "@api/dailyAttendance/model";

interface DailyLedgerTableProps {
    ledger: DailyMonthlyLedgerResponse | null;
    isLoading: boolean;
    meetings: DailyMeetingItem[];
    canEdit: boolean;
    onSelectDateToEdit: (meeting: DailyMeetingItem) => void;
}

const renderCellSymbol = (
    status: DailyAttendanceStatus | null | undefined,
    isEffective: boolean,
    isDark: boolean
) => {
    if (!status) {
        return (
            <Typography
                variant="caption"
                sx={{
                    color: isEffective
                        ? isDark
                            ? "#52525b"
                            : "#cbd5e1"
                        : isDark
                        ? "#3f3f46"
                        : "#e2e8f0",
                    fontSize: "10px",
                }}
            >
                {isEffective ? "" : "–"}
            </Typography>
        );
    }
    if (status === "HADIR") {
        return (
            <Typography
                component="span"
                sx={{
                    fontWeight: 900,
                    fontSize: "11px",
                    lineHeight: 1,
                    color: isDark ? "#86efac" : "#15803d",
                }}
            >
                H
            </Typography>
        );
    }
    if (status === "SAKIT") {
        return (
            <Typography
                component="span"
                sx={{ fontWeight: 900, fontSize: "11px", color: isDark ? "#fde047" : "#a16207" }}
            >
                S
            </Typography>
        );
    }
    if (status === "IZIN") {
        return (
            <Typography
                component="span"
                sx={{ fontWeight: 900, fontSize: "11px", color: isDark ? "#93c5fd" : "#1d4ed8" }}
            >
                I
            </Typography>
        );
    }
    return (
        <Typography
            component="span"
            sx={{ fontWeight: 900, fontSize: "11px", color: isDark ? "#fca5a5" : "#dc2626" }}
        >
            A
        </Typography>
    );
};

export const DailyLedgerTable: React.FC<DailyLedgerTableProps> = ({
    ledger,
    isLoading,
    meetings,
    canEdit,
    onSelectDateToEdit,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    if (isLoading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                <Stack spacing={1.5} sx={{ alignItems: "center" }}>
                    <CircularProgress size={28} />
                    <Typography variant="caption" sx={{ color: isDark ? "#a1a1aa" : "#64748b" }}>
                        Memuat buku induk kehadiran bulanan...
                    </Typography>
                </Stack>
            </Box>
        );
    }

    if (!ledger || ledger.rows.length === 0) {
        return (
            <Card
                variant="outlined"
                sx={{
                    p: 4,
                    textAlign: "center",
                    borderRadius: 2.5,
                    bgcolor: isDark ? "#18181b" : "#ffffff",
                    borderColor: isDark ? "#27272a" : "#e2e8f0",
                }}
            >
                <Typography variant="body2" sx={{ color: isDark ? "#a1a1aa" : "#64748b", fontWeight: 700 }}>
                    Belum ada data siswa pada kelas atau bulan yang dipilih.
                </Typography>
            </Card>
        );
    }

    const effectiveSet = new Set(ledger.effective_days || []);
    const meetingByDay = new Map<number, DailyMeetingItem>();
    for (const m of meetings) {
        const y = Number(m.date.slice(0, 4));
        const mo = Number(m.date.slice(5, 7));
        const d = Number(m.date.slice(8, 10));
        if (y === ledger.year && mo === ledger.month) {
            meetingByDay.set(d, m);
        }
    }

    // Bangun kolom matriks pertemuan: P1, P2, P3, ... (hanya hari efektif / pertemuan bulan ini)
    const effectiveDaysSorted = Array.from(effectiveSet).sort((a, b) => a - b);
    const meetingDays =
        effectiveDaysSorted.length > 0
            ? effectiveDaysSorted
            : Array.from(meetingByDay.keys()).sort((a, b) => a - b);

    const meetingColumns = meetingDays.map((d, idx) => {
        const m = meetingByDay.get(d);
        const pLabel = `P${m?.pertemuan_ke ?? idx + 1}`;
        const dateStr = m?.date
            ? new Date(m.date).toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
              })
            : new Date(ledger.year, ledger.month - 1, d).toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
              });
        const isRecorded = Boolean(
            m?.is_recorded ||
            ledger.rows.some((r) => Boolean(r.days[String(d)]))
        );
        return { day: d, label: pLabel, dateStr, meeting: m, isRecorded };
    });

    // Hitung jumlah pertemuan yang sudah memiliki data absensi pada bulan ini
    const recordedDaysCount = meetingColumns.filter((col) => col.isRecorded).length;

    const totalPossiblePresences = ledger.rows.length * recordedDaysCount;
    const totalPoinAll = ledger.rows.reduce((acc, r) => {
        const hadirCount = meetingColumns.filter((col) => {
            const rawVal = r.days[String(col.day)];
            return rawVal === "HADIR" || (!rawVal && col.isRecorded);
        }).length;
        return acc + hadirCount * 1 + (r.sakit || 0) * 1 + (r.izin || 0) * 0.5;
    }, 0);
    const overallAttendancePct =
        totalPossiblePresences > 0
            ? Math.round((totalPoinAll / totalPossiblePresences) * 1000) / 10
            : 100;

    // Ekstrak alasan/keterangan per tanggal dari row.ket (mis. "Tgl 4: [Surat Izin] ...")
    const getReasonForDay = (ket: string | null | undefined, day: number, status: DailyAttendanceStatus): string => {
        const clean = (ket || "").replace(/&nbsp;/g, " ").trim();
        if (clean) {
            const parts = clean.split(/(?=Tgl\s+\d+:)/i);
            const matched = parts.find((p) => new RegExp(`^Tgl\\s+${day}\\b`, "i").test(p.trim()));
            if (matched) {
                return matched.trim();
            }
        }
        if (status === "SAKIT") return `Tgl ${day}: Sakit`;
        if (status === "IZIN") return `Tgl ${day}: Izin`;
        return `Tgl ${day}: Tanpa Keterangan (Alpa)`;
    };

    const borderClr = isDark ? "#27272a" : "#cbd5e1";
    const headerBg = isDark ? "#1f2937" : "#f8fafc";
    const stickyBg = isDark ? "#09090b" : "#ffffff";

    return (
        <Card
            variant="outlined"
            sx={{
                borderRadius: 2.5,
                overflow: "hidden",
                bgcolor: isDark ? "#09090b" : "#ffffff",
                borderColor: borderClr,
            }}
        >
            {/* Ringkasan Persentase Kehadiran Keseluruhan */}
            <Box
                sx={{
                    px: 2,
                    py: 1.25,
                    borderBottom: `1px solid ${borderClr}`,
                    bgcolor: headerBg,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                }}
            >
                <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
                    <Typography variant="caption" sx={{ fontWeight: 700, color: isDark ? "#cbd5e1" : "#334155" }}>
                        Keterangan: <strong style={{ color: isDark ? "#86efac" : "#15803d" }}>H = Hadir</strong> •{" "}
                        <strong style={{ color: isDark ? "#fde047" : "#a16207" }}>S = Sakit</strong> •{" "}
                        <strong style={{ color: isDark ? "#93c5fd" : "#1d4ed8" }}>I = Izin</strong> •{" "}
                        <strong style={{ color: isDark ? "#fca5a5" : "#b91c1c" }}>A = Alpa</strong>
                    </Typography>
                    <Typography variant="caption" sx={{ color: isDark ? "#94a3b8" : "#64748b" }}>
                        (Arahkan kursor ke sel S / I / A untuk melihat alasan)
                    </Typography>
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Chip
                        size="small"
                        label={`Total Pertemuan: ${meetingColumns.length} (${recordedDaysCount} Tercatat)`}
                        variant="outlined"
                        sx={{ fontWeight: 700, fontSize: "11px" }}
                    />
                    <Chip
                        size="small"
                        color={overallAttendancePct < 95 ? "error" : "success"}
                        label={`Total Persentase Kehadiran Keseluruhan: ${overallAttendancePct}%`}
                        sx={{ fontWeight: 800, fontSize: "11.5px" }}
                    />
                </Stack>
            </Box>

            <Box sx={{ overflowX: "auto" }}>
                <Box
                    component="table"
                    sx={{
                        borderCollapse: "separate",
                        borderSpacing: 0,
                        width: "max-content",
                        minWidth: "100%",
                        fontSize: "12px",
                    }}
                >
                    <Box component="thead">
                        {/* Baris Header 1 */}
                        <Box component="tr" sx={{ bgcolor: headerBg }}>
                            <Box
                                component="th"
                                rowSpan={2}
                                sx={{
                                    position: "sticky",
                                    left: 0,
                                    zIndex: 3,
                                    bgcolor: headerBg,
                                    borderRight: `1px solid ${borderClr}`,
                                    borderBottom: `1px solid ${borderClr}`,
                                    px: 0.75,
                                    py: 1,
                                    textAlign: "center",
                                    width: 38,
                                    minWidth: 38,
                                    boxSizing: "border-box",
                                }}
                            >
                                No
                            </Box>
                            <Box
                                component="th"
                                rowSpan={2}
                                sx={{
                                    position: "sticky",
                                    left: 38,
                                    zIndex: 3,
                                    bgcolor: headerBg,
                                    borderRight: `1px solid ${borderClr}`,
                                    borderBottom: `1px solid ${borderClr}`,
                                    px: 1,
                                    py: 1,
                                    textAlign: "left",
                                    width: 80,
                                    minWidth: 80,
                                    boxSizing: "border-box",
                                }}
                            >
                                NIS
                            </Box>
                            <Box
                                component="th"
                                rowSpan={2}
                                sx={{
                                    position: "sticky",
                                    left: 118,
                                    zIndex: 3,
                                    bgcolor: headerBg,
                                    borderRight: `1px solid ${borderClr}`,
                                    borderBottom: `1px solid ${borderClr}`,
                                    px: 1.25,
                                    py: 1,
                                    textAlign: "left",
                                    minWidth: 170,
                                    boxSizing: "border-box",
                                }}
                            >
                                Nama Murid
                            </Box>
                            <Box
                                component="th"
                                rowSpan={2}
                                sx={{
                                    borderRight: `1px solid ${borderClr}`,
                                    borderBottom: `1px solid ${borderClr}`,
                                    px: 0.75,
                                    py: 1,
                                    textAlign: "center",
                                    width: 38,
                                    minWidth: 38,
                                    boxSizing: "border-box",
                                }}
                            >
                                L/P
                            </Box>
                            <Box
                                component="th"
                                colSpan={Math.max(1, meetingColumns.length)}
                                sx={{
                                    px: 1,
                                    py: 0.75,
                                    borderRight: `1px solid ${borderClr}`,
                                    borderBottom: `1px solid ${borderClr}`,
                                    textAlign: "center",
                                    fontWeight: 900,
                                    letterSpacing: "0.12em",
                                }}
                            >
                                PERTEMUAN
                            </Box>
                            <Box
                                component="th"
                                colSpan={6}
                                sx={{
                                    position: "sticky",
                                    right: 0,
                                    zIndex: 3,
                                    bgcolor: headerBg,
                                    px: 1,
                                    py: 0.75,
                                    borderLeft: `2px solid ${borderClr}`,
                                    borderBottom: `1px solid ${borderClr}`,
                                    textAlign: "center",
                                    fontWeight: 800,
                                }}
                            >
                                Total
                            </Box>
                        </Box>

                        {/* Baris Header 2: Pertemuan P1, P2, P3... & S I A Jml % */}
                        <Box component="tr" sx={{ bgcolor: headerBg }}>
                            {meetingColumns.length === 0 ? (
                                <Box component="th" sx={{ px: 1, py: 0.6, border: `1px solid ${borderClr}`, textAlign: "center", fontSize: "11px", color: "#94a3b8" }}>
                                    -
                                </Box>
                            ) : (
                                meetingColumns.map((col) => {
                                    const clickable = canEdit && Boolean(col.meeting);

                                    return (
                                        <Box
                                            key={col.day}
                                            component="th"
                                            onClick={() => {
                                                if (clickable && col.meeting) onSelectDateToEdit(col.meeting);
                                            }}
                                            sx={{
                                                px: 0.5,
                                                py: 0.6,
                                                borderRight: `1px solid ${borderClr}`,
                                                borderBottom: `1px solid ${borderClr}`,
                                                textAlign: "center",
                                                minWidth: 34,
                                                fontSize: "10.5px",
                                                fontWeight: 800,
                                                bgcolor: col.meeting?.is_recorded
                                                    ? isDark
                                                        ? "rgba(37, 99, 235, 0.18)"
                                                        : "#eff6ff"
                                                    : headerBg,
                                                color: isDark ? "#e4e4e7" : "#0f172a",
                                                cursor: clickable ? "pointer" : "default",
                                                "&:hover": clickable
                                                    ? { bgcolor: isDark ? "#2563eb" : "#dbeafe" }
                                                    : undefined,
                                            }}
                                        >
                                            <Tooltip
                                                title={
                                                    clickable
                                                        ? `${col.label}: ${col.dateStr} (Klik untuk input/edit)`
                                                        : `${col.label}: ${col.dateStr}`
                                                }
                                                arrow
                                            >
                                                <span>{col.label}</span>
                                            </Tooltip>
                                        </Box>
                                    );
                                })
                            )}
                            <Box component="th" sx={{ position: "sticky", right: 192, zIndex: 3, bgcolor: headerBg, borderLeft: `2px solid ${borderClr}`, borderRight: `1px solid ${borderClr}`, borderBottom: `1px solid ${borderClr}`, py: 0.5, width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", color: isDark ? "#86efac" : "#15803d" }}>
                                H
                            </Box>
                            <Box component="th" sx={{ position: "sticky", right: 162, zIndex: 3, bgcolor: headerBg, borderRight: `1px solid ${borderClr}`, borderBottom: `1px solid ${borderClr}`, py: 0.5, width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", color: isDark ? "#fde047" : "#a16207" }}>
                                S
                            </Box>
                            <Box component="th" sx={{ position: "sticky", right: 132, zIndex: 3, bgcolor: headerBg, borderRight: `1px solid ${borderClr}`, borderBottom: `1px solid ${borderClr}`, py: 0.5, width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", color: isDark ? "#93c5fd" : "#1d4ed8" }}>
                                I
                            </Box>
                            <Box component="th" sx={{ position: "sticky", right: 102, zIndex: 3, bgcolor: headerBg, borderRight: `1px solid ${borderClr}`, borderBottom: `1px solid ${borderClr}`, py: 0.5, width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", color: isDark ? "#fca5a5" : "#dc2626" }}>
                                A
                            </Box>
                            <Box component="th" sx={{ position: "sticky", right: 64, zIndex: 3, bgcolor: headerBg, borderRight: `1px solid ${borderClr}`, borderBottom: `1px solid ${borderClr}`, py: 0.5, width: 38, minWidth: 38, boxSizing: "border-box", textAlign: "center" }}>
                                Jml
                            </Box>
                            <Box component="th" sx={{ position: "sticky", right: 0, zIndex: 3, bgcolor: headerBg, borderBottom: `1px solid ${borderClr}`, px: 0.5, py: 0.5, width: 64, minWidth: 64, boxSizing: "border-box", textAlign: "center" }}>
                                % Hadir
                            </Box>
                        </Box>
                    </Box>

                    <Box component="tbody">
                        {ledger.rows.map((row) => {
                            const hadirCount = meetingColumns.filter((col) => {
                                const rawVal = row.days[String(col.day)];
                                return rawVal === "HADIR" || (!rawVal && col.isRecorded);
                            }).length;
                            const totalPoin = hadirCount * 1 + (row.sakit || 0) * 1 + (row.izin || 0) * 0.5;
                            const pct =
                                recordedDaysCount > 0
                                    ? Math.round((totalPoin / recordedDaysCount) * 1000) / 10
                                    : null;

                            return (
                            <Box
                                key={row.id_student}
                                component="tr"
                                sx={{
                                    "&:hover td": {
                                        bgcolor: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                                    },
                                }}
                            >
                                <Box
                                    component="td"
                                    sx={{
                                        position: "sticky",
                                        left: 0,
                                        zIndex: 2,
                                        bgcolor: stickyBg,
                                        borderRight: `1px solid ${borderClr}`,
                                        borderBottom: `1px solid ${borderClr}`,
                                        px: 0.75,
                                        py: 0.75,
                                        textAlign: "center",
                                        width: 38,
                                        minWidth: 38,
                                        boxSizing: "border-box",
                                    }}
                                >
                                    {row.no}
                                </Box>
                                <Box
                                    component="td"
                                    sx={{
                                        position: "sticky",
                                        left: 38,
                                        zIndex: 2,
                                        bgcolor: stickyBg,
                                        borderRight: `1px solid ${borderClr}`,
                                        borderBottom: `1px solid ${borderClr}`,
                                        px: 1,
                                        py: 0.75,
                                        fontFamily: "monospace",
                                        fontSize: "11.5px",
                                        width: 80,
                                        minWidth: 80,
                                        boxSizing: "border-box",
                                    }}
                                >
                                    {row.nis}
                                </Box>
                                <Box
                                    component="td"
                                    sx={{
                                        position: "sticky",
                                        left: 118,
                                        zIndex: 2,
                                        bgcolor: stickyBg,
                                        borderRight: `1px solid ${borderClr}`,
                                        borderBottom: `1px solid ${borderClr}`,
                                        px: 1.25,
                                        py: 0.75,
                                        fontWeight: 600,
                                        whiteSpace: "nowrap",
                                        minWidth: 170,
                                        boxSizing: "border-box",
                                    }}
                                >
                                    {row.name}
                                </Box>
                                <Box
                                    component="td"
                                    sx={{
                                        borderRight: `1px solid ${borderClr}`,
                                        borderBottom: `1px solid ${borderClr}`,
                                        px: 0.75,
                                        py: 0.75,
                                        textAlign: "center",
                                        width: 38,
                                        minWidth: 38,
                                        boxSizing: "border-box",
                                    }}
                                >
                                    {row.gender}
                                </Box>

                                {meetingColumns.length === 0 ? (
                                    <Box component="td" sx={{ px: 1, py: 0.5, borderRight: `1px solid ${borderClr}`, borderBottom: `1px solid ${borderClr}`, textAlign: "center" }}>
                                        -
                                    </Box>
                                ) : (
                                    meetingColumns.map((col) => {
                                        const rawVal = row.days[String(col.day)];
                                        const val: DailyAttendanceStatus | null =
                                            rawVal || (col.isRecorded ? "HADIR" : null);
                                        const isAbsent = val === "SAKIT" || val === "IZIN" || val === "ALPA";
                                        const reasonTitle = isAbsent
                                            ? getReasonForDay(row.ket, col.day, val)
                                            : "";
                                        const symbolEl = renderCellSymbol(val, true, isDark);

                                        return (
                                            <Box
                                                key={col.day}
                                                component="td"
                                                sx={{
                                                    px: 0.25,
                                                    py: 0.5,
                                                    borderRight: `1px solid ${borderClr}`,
                                                    borderBottom: `1px solid ${borderClr}`,
                                                    textAlign: "center",
                                                    cursor: isAbsent ? "help" : "default",
                                                }}
                                            >
                                                {isAbsent ? (
                                                    <Tooltip title={reasonTitle} arrow placement="top">
                                                        <Box component="span" sx={{ display: "inline-block", px: 0.75 }}>
                                                            {symbolEl}
                                                        </Box>
                                                    </Tooltip>
                                                ) : (
                                                    symbolEl
                                                )}
                                            </Box>
                                        );
                                    })
                                )}

                                <Box component="td" sx={{ position: "sticky", right: 192, zIndex: 2, bgcolor: stickyBg, borderLeft: `2px solid ${borderClr}`, borderRight: `1px solid ${borderClr}`, borderBottom: `1px solid ${borderClr}`, py: 0.75, width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", fontWeight: 700, color: isDark ? "#86efac" : "#15803d" }}>
                                    {hadirCount}
                                </Box>
                                <Box component="td" sx={{ position: "sticky", right: 162, zIndex: 2, bgcolor: stickyBg, borderRight: `1px solid ${borderClr}`, borderBottom: `1px solid ${borderClr}`, py: 0.75, width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", fontWeight: 700, color: isDark ? "#fde047" : "#a16207" }}>
                                    {row.sakit || 0}
                                </Box>
                                <Box component="td" sx={{ position: "sticky", right: 132, zIndex: 2, bgcolor: stickyBg, borderRight: `1px solid ${borderClr}`, borderBottom: `1px solid ${borderClr}`, py: 0.75, width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", fontWeight: 700, color: isDark ? "#93c5fd" : "#1d4ed8" }}>
                                    {row.izin || 0}
                                </Box>
                                <Box component="td" sx={{ position: "sticky", right: 102, zIndex: 2, bgcolor: stickyBg, borderRight: `1px solid ${borderClr}`, borderBottom: `1px solid ${borderClr}`, py: 0.75, width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", fontWeight: 700, color: isDark ? "#fca5a5" : "#dc2626" }}>
                                    {row.alpa || 0}
                                </Box>
                                <Box component="td" sx={{ position: "sticky", right: 64, zIndex: 2, bgcolor: stickyBg, borderRight: `1px solid ${borderClr}`, borderBottom: `1px solid ${borderClr}`, py: 0.75, width: 38, minWidth: 38, boxSizing: "border-box", textAlign: "center", fontWeight: 800 }}>
                                    {row.total_absent || 0}
                                </Box>
                                <Box
                                    component="td"
                                    sx={{
                                        position: "sticky",
                                        right: 0,
                                        zIndex: 2,
                                        bgcolor: stickyBg,
                                        borderBottom: `1px solid ${borderClr}`,
                                        px: 0.5,
                                        py: 0.75,
                                        width: 64,
                                        minWidth: 64,
                                        boxSizing: "border-box",
                                        textAlign: "center",
                                        fontWeight: 800,
                                        color:
                                            pct === null
                                                ? undefined
                                                : pct < 95
                                                ? isDark
                                                    ? "#fca5a5"
                                                    : "#dc2626"
                                                : isDark
                                                ? "#86efac"
                                                : "#15803d",
                                    }}
                                >
                                    {pct === null ? "-" : `${pct}%`}
                                </Box>
                            </Box>
                            );
                        })}
                    </Box>
                </Box>
            </Box>
        </Card>
    );
};

export default DailyLedgerTable;
