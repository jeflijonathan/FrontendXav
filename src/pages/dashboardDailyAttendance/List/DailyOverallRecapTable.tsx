import React from "react";
import {
    Box,
    Card,
    Chip,
    CircularProgress,
    Stack,
    Tooltip,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type {
    DailyAttendanceStatus,
    DailyOverallRecapDayEntry,
    DailyOverallRecapResponse,
} from "@api/dailyAttendance/model";

interface DailyOverallRecapTableProps {
    recap: DailyOverallRecapResponse | null;
    isLoading: boolean;
}

const statusLabelMap: Record<DailyAttendanceStatus, string> = {
    HADIR: "Hadir",
    SAKIT: "Sakit",
    IZIN: "Izin",
    ALPA: "Alpa",
};

export const DailyOverallRecapTable: React.FC<DailyOverallRecapTableProps> = ({
    recap,
    isLoading,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    if (isLoading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                <Stack spacing={1.5} sx={{ alignItems: "center" }}>
                    <CircularProgress size={28} />
                    <Typography variant="caption" sx={{ color: isDark ? "#a1a1aa" : "#64748b" }}>
                        Memuat seluruh pertemuan buku induk...
                    </Typography>
                </Stack>
            </Box>
        );
    }

    if (!recap || recap.rows.length === 0 || recap.meetings.length === 0) {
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
                <Typography variant="body2" sx={{ color: isDark ? "#a1a1aa" : "#64748b" }}>
                    Belum ada data siswa atau kalender efektif untuk rekap keseluruhan.
                </Typography>
            </Card>
        );
    }

    const borderColor = isDark ? "#27272a" : "#cbd5e1";
    const headerBg = isDark ? "#1f2937" : "#f8fafc";
    const stickyBg = isDark ? "#18181b" : "#ffffff";

    const recordedDates = new Set<string>(
        recap.meetings
            .filter((mt) => recap.rows.some((r) => Boolean(r.days[mt.date])))
            .map((mt) => mt.date)
    );

    const renderCell = (entry: DailyOverallRecapDayEntry | undefined, dateIso: string, dateLabel: string, pKe: number) => {
        const effectiveEntry: DailyOverallRecapDayEntry | undefined =
            entry ?? (recordedDates.has(dateIso) ? { status: "ALPA", notes: "Belum tercatat / siswa baru" } : undefined);

        if (!effectiveEntry) {
            return (
                <Typography variant="caption" sx={{ color: isDark ? "#52525b" : "#cbd5e1", fontSize: "10px" }}>
                    –
                </Typography>
            );
        }
        if (effectiveEntry.status === "HADIR") {
            return (
                <Tooltip arrow title={`P${pKe} (${dateLabel}): Hadir`}>
                    <Typography
                        component="span"
                        sx={{
                            fontWeight: 900,
                            fontSize: "11px",
                            lineHeight: 1,
                            color: isDark ? "#86efac" : "#15803d",
                            cursor: "default",
                        }}
                    >
                        H
                    </Typography>
                </Tooltip>
            );
        }

        const codeChar = effectiveEntry.status === "SAKIT" ? "S" : effectiveEntry.status === "IZIN" ? "I" : "A";
        const color =
            effectiveEntry.status === "SAKIT"
                ? isDark
                    ? "#fde047"
                    : "#a16207"
                : effectiveEntry.status === "IZIN"
                ? isDark
                    ? "#93c5fd"
                    : "#1d4ed8"
                : isDark
                ? "#fca5a5"
                : "#dc2626";

        const tooltipText = effectiveEntry.notes
            ? `P${pKe} (${dateLabel}) — ${statusLabelMap[effectiveEntry.status]}: ${effectiveEntry.notes}`
            : `P${pKe} (${dateLabel}) — ${statusLabelMap[effectiveEntry.status]}`;

        return (
            <Tooltip arrow title={tooltipText}>
                <Typography
                    component="span"
                    sx={{
                        fontWeight: 900,
                        fontSize: "11px",
                        color,
                        cursor: "help",
                        textDecoration: effectiveEntry.notes ? "underline dotted" : "none",
                    }}
                >
                    {codeChar}
                </Typography>
            </Tooltip>
        );
    };

    const recordedMeetingDates = recap.meetings.filter((mt) => recordedDates.has(mt.date));
    const totalPossibleOverall = recap.rows.length * recordedMeetingDates.length;
    const totalPoinOverall = recap.rows.reduce((acc, row) => {
        let h = 0;
        let s = 0;
        let i = 0;
        recordedMeetingDates.forEach((mt) => {
            const st = row.days[mt.date]?.status ?? "ALPA";
            if (st === "HADIR") h += 1;
            else if (st === "SAKIT") s += 1;
            else if (st === "IZIN") i += 1;
        });
        return acc + h * 1 + s * 1 + i * 0.5;
    }, 0);
    const overallPct =
        totalPossibleOverall > 0
            ? Math.round((totalPoinOverall / totalPossibleOverall) * 1000) / 10
            : null;

    return (
        <Card
            variant="outlined"
            sx={{
                borderRadius: 2.5,
                bgcolor: stickyBg,
                borderColor,
                overflow: "hidden",
            }}
        >
            <Box
                sx={{
                    px: 2,
                    py: 1.5,
                    borderBottom: `1px solid ${borderColor}`,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                }}
            >
                <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                        Rekap Seluruh Pertemuan ({recap.meetings.length} Pertemuan, {recap.months.length} Bulan)
                    </Typography>
                    <Chip
                        label={
                            recap.semester === "GANJIL"
                                ? "Semester Ganjil"
                                : recap.semester === "GENAP"
                                ? "Semester Genap"
                                : "Semua Semester"
                        }
                        size="small"
                        color="primary"
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                    />
                    <Chip
                        size="small"
                        label={`Total Pertemuan: ${recap.meetings.length} (${recordedMeetingDates.length} Tercatat)`}
                        variant="outlined"
                        sx={{ fontWeight: 700, fontSize: "11px" }}
                    />
                    {overallPct !== null && (
                        <Chip
                            size="small"
                            color={overallPct < 95 ? "error" : "success"}
                            label={`Total Persentase Kehadiran Keseluruhan: ${overallPct}%`}
                            sx={{ fontWeight: 800, fontSize: "11.5px" }}
                        />
                    )}
                </Stack>
                <Typography variant="caption" sx={{ color: isDark ? "#a1a1aa" : "#64748b" }}>
                    <strong style={{ color: isDark ? "#86efac" : "#15803d" }}>H = Hadir</strong> •{" "}
                    <strong style={{ color: isDark ? "#fde047" : "#a16207" }}>S = Sakit</strong> •{" "}
                    <strong style={{ color: isDark ? "#93c5fd" : "#1d4ed8" }}>I = Izin</strong> •{" "}
                    <strong style={{ color: isDark ? "#fca5a5" : "#dc2626" }}>A = Alpa</strong>{" "}
                    (Arahkan kursor ke P1..P{recap.meetings.length} untuk tanggal, dan ke S/I/A untuk alasan)
                </Typography>
            </Box>

            <Box sx={{ overflowX: "auto" }}>
                <table
                    style={{
                        width: "max-content",
                        minWidth: "100%",
                        borderCollapse: "separate",
                        borderSpacing: 0,
                        fontSize: "12px",
                    }}
                >
                    <thead>
                        <tr style={{ backgroundColor: headerBg }}>
                            <th
                                rowSpan={2}
                                style={{
                                    position: "sticky",
                                    left: 0,
                                    zIndex: 3,
                                    backgroundColor: headerBg,
                                    borderRight: `1px solid ${borderColor}`,
                                    borderBottom: `1px solid ${borderColor}`,
                                    padding: "8px 6px",
                                    minWidth: 38,
                                    textAlign: "center",
                                }}
                            >
                                No
                            </th>
                            <th
                                rowSpan={2}
                                style={{
                                    position: "sticky",
                                    left: 38,
                                    zIndex: 3,
                                    backgroundColor: headerBg,
                                    borderRight: `1px solid ${borderColor}`,
                                    borderBottom: `1px solid ${borderColor}`,
                                    padding: "8px 8px",
                                    minWidth: 80,
                                    textAlign: "left",
                                }}
                            >
                                NIS
                            </th>
                            <th
                                rowSpan={2}
                                style={{
                                    position: "sticky",
                                    left: 118,
                                    zIndex: 3,
                                    backgroundColor: headerBg,
                                    borderRight: `1px solid ${borderColor}`,
                                    borderBottom: `1px solid ${borderColor}`,
                                    padding: "8px 10px",
                                    minWidth: 170,
                                    textAlign: "left",
                                }}
                            >
                                Nama Murid
                            </th>
                            <th
                                rowSpan={2}
                                style={{
                                    borderRight: `1px solid ${borderColor}`,
                                    borderBottom: `1px solid ${borderColor}`,
                                    padding: "8px 6px",
                                    minWidth: 38,
                                    textAlign: "center",
                                }}
                            >
                                L/P
                            </th>
                            {recap.months.map((m) => (
                                <th
                                    key={m.key}
                                    colSpan={m.effective_days}
                                    style={{
                                        borderRight: `1px solid ${borderColor}`,
                                        borderBottom: `1px solid ${borderColor}`,
                                        padding: "6px 6px",
                                        textAlign: "center",
                                        fontWeight: 800,
                                    }}
                                >
                                    {m.label}
                                </th>
                            ))}
                            <th
                                colSpan={6}
                                style={{
                                    position: "sticky",
                                    right: 0,
                                    zIndex: 3,
                                    backgroundColor: headerBg,
                                    borderLeft: `2px solid ${borderColor}`,
                                    borderBottom: `1px solid ${borderColor}`,
                                    padding: "6px 8px",
                                    textAlign: "center",
                                    fontWeight: 800,
                                }}
                            >
                                Total
                            </th>
                        </tr>
                        <tr style={{ backgroundColor: headerBg }}>
                            {recap.meetings.map((mt) => (
                                <th
                                    key={mt.date}
                                    style={{
                                        borderRight: `1px solid ${borderColor}`,
                                        borderBottom: `1px solid ${borderColor}`,
                                        padding: "4px 4px",
                                        minWidth: 30,
                                        fontSize: "10px",
                                        fontWeight: 700,
                                        textAlign: "center",
                                    }}
                                >
                                    <Tooltip arrow title={`Pertemuan ${mt.pertemuan_ke} (${mt.date_label})`}>
                                        <span style={{ cursor: "help" }}>P{mt.pertemuan_ke}</span>
                                    </Tooltip>
                                </th>
                            ))}
                            <th style={{ position: "sticky", right: 192, zIndex: 3, backgroundColor: headerBg, borderLeft: `2px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, borderBottom: `1px solid ${borderColor}`, padding: "4px 0", width: 30, minWidth: 30, boxSizing: "border-box", color: isDark ? "#86efac" : "#15803d" }}>H</th>
                            <th style={{ position: "sticky", right: 162, zIndex: 3, backgroundColor: headerBg, borderRight: `1px solid ${borderColor}`, borderBottom: `1px solid ${borderColor}`, padding: "4px 0", width: 30, minWidth: 30, boxSizing: "border-box", color: isDark ? "#fde047" : "#a16207" }}>S</th>
                            <th style={{ position: "sticky", right: 132, zIndex: 3, backgroundColor: headerBg, borderRight: `1px solid ${borderColor}`, borderBottom: `1px solid ${borderColor}`, padding: "4px 0", width: 30, minWidth: 30, boxSizing: "border-box", color: isDark ? "#93c5fd" : "#1d4ed8" }}>I</th>
                            <th style={{ position: "sticky", right: 102, zIndex: 3, backgroundColor: headerBg, borderRight: `1px solid ${borderColor}`, borderBottom: `1px solid ${borderColor}`, padding: "4px 0", width: 30, minWidth: 30, boxSizing: "border-box", color: isDark ? "#fca5a5" : "#dc2626" }}>A</th>
                            <th style={{ position: "sticky", right: 64, zIndex: 3, backgroundColor: headerBg, borderRight: `1px solid ${borderColor}`, borderBottom: `1px solid ${borderColor}`, padding: "4px 0", width: 38, minWidth: 38, boxSizing: "border-box" }}>Jml</th>
                            <th style={{ position: "sticky", right: 0, zIndex: 3, backgroundColor: headerBg, borderBottom: `1px solid ${borderColor}`, padding: "4px 4px", width: 64, minWidth: 64, boxSizing: "border-box" }}>% Hadir</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recap.rows.map((row) => {
                            let hadirCount = 0;
                            let sakitCount = 0;
                            let izinCount = 0;
                            let alpaCount = 0;
                            recordedMeetingDates.forEach((mt) => {
                                const st = row.days[mt.date]?.status ?? "ALPA";
                                if (st === "HADIR") hadirCount += 1;
                                else if (st === "SAKIT") sakitCount += 1;
                                else if (st === "IZIN") izinCount += 1;
                                else alpaCount += 1;
                            });
                            const totalAbsentCount = sakitCount + izinCount + alpaCount;
                            const totalRecordedCount = hadirCount + totalAbsentCount;
                            const totalPoin = hadirCount * 1 + sakitCount * 1 + izinCount * 0.5;
                            const attendancePct =
                                totalRecordedCount > 0
                                    ? Math.round((totalPoin / totalRecordedCount) * 1000) / 10
                                    : null;

                            return (
                            <tr key={row.id_student}>
                                <td
                                    style={{
                                        position: "sticky",
                                        left: 0,
                                        zIndex: 2,
                                        backgroundColor: stickyBg,
                                        borderRight: `1px solid ${borderColor}`,
                                        borderBottom: `1px solid ${borderColor}`,
                                        padding: "6px",
                                        textAlign: "center",
                                    }}
                                >
                                    {row.no}
                                </td>
                                <td
                                    style={{
                                        position: "sticky",
                                        left: 38,
                                        zIndex: 2,
                                        backgroundColor: stickyBg,
                                        borderRight: `1px solid ${borderColor}`,
                                        borderBottom: `1px solid ${borderColor}`,
                                        padding: "6px 8px",
                                        fontFamily: "monospace",
                                    }}
                                >
                                    {row.nis}
                                </td>
                                <td
                                    style={{
                                        position: "sticky",
                                        left: 118,
                                        zIndex: 2,
                                        backgroundColor: stickyBg,
                                        borderRight: `1px solid ${borderColor}`,
                                        borderBottom: `1px solid ${borderColor}`,
                                        padding: "6px 10px",
                                        fontWeight: 600,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    {row.name}
                                </td>
                                <td
                                    style={{
                                        borderRight: `1px solid ${borderColor}`,
                                        borderBottom: `1px solid ${borderColor}`,
                                        padding: "6px",
                                        textAlign: "center",
                                    }}
                                >
                                    {row.gender}
                                </td>
                                {recap.meetings.map((mt) => (
                                    <td
                                        key={`${row.id_student}-${mt.date}`}
                                        style={{
                                            borderRight: `1px solid ${borderColor}`,
                                            borderBottom: `1px solid ${borderColor}`,
                                            padding: "4px 2px",
                                            textAlign: "center",
                                        }}
                                    >
                                        {renderCell(row.days[mt.date], mt.date, mt.date_label, mt.pertemuan_ke)}
                                    </td>
                                ))}
                                <td style={{ position: "sticky", right: 192, zIndex: 2, backgroundColor: stickyBg, borderLeft: `2px solid ${borderColor}`, borderRight: `1px solid ${borderColor}`, borderBottom: `1px solid ${borderColor}`, padding: "6px 0", width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", fontWeight: 700, color: isDark ? "#86efac" : "#15803d" }}>
                                    {hadirCount}
                                </td>
                                <td style={{ position: "sticky", right: 162, zIndex: 2, backgroundColor: stickyBg, borderRight: `1px solid ${borderColor}`, borderBottom: `1px solid ${borderColor}`, padding: "6px 0", width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", fontWeight: 700, color: isDark ? "#fde047" : "#a16207" }}>
                                    {sakitCount}
                                </td>
                                <td style={{ position: "sticky", right: 132, zIndex: 2, backgroundColor: stickyBg, borderRight: `1px solid ${borderColor}`, borderBottom: `1px solid ${borderColor}`, padding: "6px 0", width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", fontWeight: 700, color: isDark ? "#93c5fd" : "#1d4ed8" }}>
                                    {izinCount}
                                </td>
                                <td style={{ position: "sticky", right: 102, zIndex: 2, backgroundColor: stickyBg, borderRight: `1px solid ${borderColor}`, borderBottom: `1px solid ${borderColor}`, padding: "6px 0", width: 30, minWidth: 30, boxSizing: "border-box", textAlign: "center", fontWeight: 700, color: isDark ? "#fca5a5" : "#dc2626" }}>
                                    {alpaCount}
                                </td>
                                <td style={{ position: "sticky", right: 64, zIndex: 2, backgroundColor: stickyBg, borderRight: `1px solid ${borderColor}`, borderBottom: `1px solid ${borderColor}`, padding: "6px 0", width: 38, minWidth: 38, boxSizing: "border-box", textAlign: "center", fontWeight: 800 }}>
                                    {totalAbsentCount}
                                </td>
                                <td
                                    style={{
                                        position: "sticky",
                                        right: 0,
                                        zIndex: 2,
                                        backgroundColor: stickyBg,
                                        borderBottom: `1px solid ${borderColor}`,
                                        padding: "6px 4px",
                                        width: 64,
                                        minWidth: 64,
                                        boxSizing: "border-box",
                                        textAlign: "center",
                                        fontWeight: 800,
                                        color:
                                            attendancePct === null
                                                ? undefined
                                                : attendancePct < 95
                                                ? isDark
                                                    ? "#fca5a5"
                                                    : "#dc2626"
                                                : isDark
                                                ? "#86efac"
                                                : "#15803d",
                                    }}
                                >
                                    {attendancePct === null ? "-" : `${attendancePct}%`}
                                </td>
                            </tr>
                            );
                        })}
                    </tbody>
                </table>
            </Box>
        </Card>
    );
};

export default DailyOverallRecapTable;
