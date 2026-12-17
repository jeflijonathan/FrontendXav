import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    FormControlLabel,
    MenuItem,
    Stack,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SaveIcon from "@mui/icons-material/Save";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import BusinessIcon from "@mui/icons-material/Business";
import { DashboardHeader } from "@components/Headers";
import useAuthStore from "../../common/store/useAuthStore";
import InternshipSupervisorService from "@api/internshipSupervisor/service";
import type {
    InternshipScheduleDayModel,
    InternshipScheduleResponse,
    InternshipSupervisorModel,
} from "@api/internshipSupervisor/model";
import { snackbar } from "@utils/snackbar";

const DEFAULT_DAYS: InternshipScheduleDayModel[] = [
    { day_of_week: "MINGGU", day_order: 0, is_holiday: true, jam_masuk: "", jam_istirahat: "", jam_pulang: "" },
    { day_of_week: "SENIN", day_order: 1, is_holiday: false, jam_masuk: "08:00", jam_istirahat: "12:00 - 13:00", jam_pulang: "17:00" },
    { day_of_week: "SELASA", day_order: 2, is_holiday: false, jam_masuk: "08:00", jam_istirahat: "12:00 - 13:00", jam_pulang: "17:00" },
    { day_of_week: "RABU", day_order: 3, is_holiday: false, jam_masuk: "08:00", jam_istirahat: "12:00 - 13:00", jam_pulang: "17:00" },
    { day_of_week: "KAMIS", day_order: 4, is_holiday: false, jam_masuk: "08:00", jam_istirahat: "12:00 - 13:00", jam_pulang: "17:00" },
    { day_of_week: "JUM'AT", day_order: 5, is_holiday: false, jam_masuk: "08:00", jam_istirahat: "12:00 - 13:00", jam_pulang: "17:00" },
    { day_of_week: "SABTU", day_order: 6, is_holiday: false, jam_masuk: "08:00", jam_istirahat: "12:00 - 13:00", jam_pulang: "17:00" },
];

function parseBreakRange(val: string): { start: string; end: string } {
    const clean = (val || "").trim();
    if (!clean) return { start: "", end: "" };
    const parts = clean.split("-").map((s) => s.trim());
    return {
        start: parts[0] || "",
        end: parts[1] || "",
    };
}

function formatBreakRange(start: string, end: string): string {
    if (start && end) return `${start} - ${end}`;
    return start || end || "";
}

const DashboardPklSchedule: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const service = useMemo(() => new InternshipSupervisorService(), []);

    const { activeRole, user } = useAuthStore();
    const currentRole = useMemo(() => {
        const fromStore = activeRole || user?.roles?.[0]?.name || "";
        if (fromStore) return String(fromStore).toLowerCase();
        try {
            const raw = localStorage.getItem("user_data");
            const parsed = raw ? JSON.parse(raw) : {};
            return String(parsed?.role || localStorage.getItem("user_role") || "").toLowerCase();
        } catch {
            return "";
        }
    }, [activeRole, user]);

    const isStudent = currentRole === "siswa" || currentRole === "student";
    const isIdukaSupervisor = currentRole === "pembimbing_iduka" || currentRole === "pembimbing_pkl";
    const canEdit = !isStudent;

    const [supervisors, setSupervisors] = useState<InternshipSupervisorModel[]>([]);
    const [selectedSupervisorId, setSelectedSupervisorId] = useState<string>("");
    const [scheduleInfo, setScheduleInfo] = useState<InternshipScheduleResponse | null>(null);
    const [days, setDays] = useState<InternshipScheduleDayModel[]>(DEFAULT_DAYS);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const loadScheduleForSupervisor = useCallback(
        async (supId: string) => {
            if (!supId) return;
            setLoading(true);
            setErrorMsg(null);
            try {
                const res = await service.getSchedules(supId);
                setScheduleInfo(res);
                setDays(res.days?.length ? res.days : DEFAULT_DAYS);
            } catch (err: any) {
                setErrorMsg(err?.response?.data?.detail || err?.message || "Gagal memuat jadwal PKL.");
            } finally {
                setLoading(false);
            }
        },
        [service]
    );

    useEffect(() => {
        let active = true;
        const init = async () => {
            setLoading(true);
            setErrorMsg(null);
            if (isStudent || isIdukaSupervisor) {
                try {
                    const res = await service.getMySchedule();
                    if (!active) return;
                    setScheduleInfo(res);
                    setSelectedSupervisorId(res.id_internship_supervisor);
                    setDays(res.days?.length ? res.days : DEFAULT_DAYS);
                } catch (err: any) {
                    if (!active) return;
                    setErrorMsg(err?.response?.data?.detail || err?.message || "Jadwal PKL belum tersedia.");
                } finally {
                    if (active) setLoading(false);
                }
                return;
            }

            service.getAll(
                {
                    onSuccess: (res) => {
                        if (!active) return;
                        setSupervisors(res.data || []);
                        if (res.data && res.data.length > 0) {
                            const firstId = res.data[0].id;
                            setSelectedSupervisorId(firstId);
                            loadScheduleForSupervisor(firstId);
                        } else {
                            setLoading(false);
                        }
                    },
                    onError: (err) => {
                        if (!active) return;
                        setErrorMsg(err.message || "Gagal memuat daftar tempat PKL.");
                        setLoading(false);
                    },
                },
                { page: 1, limit: 200 }
            );
        };
        init();
        return () => {
            active = false;
        };
    }, [isStudent, isIdukaSupervisor, service, loadScheduleForSupervisor]);

    const handleChangeSupervisor = (newId: string) => {
        setSelectedSupervisorId(newId);
        loadScheduleForSupervisor(newId);
    };

    const handleToggleHoliday = (dayName: string, isHoliday: boolean) => {
        setDays((prev) =>
            prev.map((d) =>
                d.day_of_week === dayName
                    ? {
                          ...d,
                          is_holiday: isHoliday,
                          jam_masuk: isHoliday ? "" : d.jam_masuk || "08:00",
                          jam_istirahat: isHoliday ? "" : d.jam_istirahat || "12:00 - 13:00",
                          jam_pulang: isHoliday ? "" : d.jam_pulang || "17:00",
                      }
                    : d
            )
        );
    };

    const handleFieldChange = (
        dayName: string,
        field: "jam_masuk" | "jam_istirahat" | "jam_pulang",
        value: string
    ) => {
        setDays((prev) =>
            prev.map((d) => (d.day_of_week === dayName ? { ...d, [field]: value } : d))
        );
    };

    const handlePresetWeekend = (saturdayHoliday: boolean) => {
        setDays((prev) =>
            prev.map((d) => {
                if (d.day_of_week === "MINGGU") {
                    return { ...d, is_holiday: true, jam_masuk: "", jam_istirahat: "", jam_pulang: "" };
                }
                if (d.day_of_week === "SABTU") {
                    return {
                        ...d,
                        is_holiday: saturdayHoliday,
                        jam_masuk: saturdayHoliday ? "" : d.jam_masuk || "08:00",
                        jam_istirahat: saturdayHoliday ? "" : d.jam_istirahat || "12:00 - 13:00",
                        jam_pulang: saturdayHoliday ? "" : d.jam_pulang || "17:00",
                    };
                }
                return d;
            })
        );
        snackbar.info(
            saturdayHoliday
                ? "Hari Sabtu & Minggu ditandai Libur"
                : "Hari Minggu ditandai Libur (Sabtu masuk)"
        );
    };

    const handleCopyMondayToWorkdays = () => {
        const senin = days.find((d) => d.day_of_week === "SENIN");
        if (!senin) return;
        setDays((prev) =>
            prev.map((d) =>
                d.is_holiday
                    ? d
                    : {
                          ...d,
                          jam_masuk: senin.jam_masuk,
                          jam_istirahat: senin.jam_istirahat,
                          jam_pulang: senin.jam_pulang,
                      }
            )
        );
        snackbar.info("Jam hari Senin diterapkan ke seluruh hari aktif.");
    };

    const handleSave = async () => {
        if (!selectedSupervisorId) {
            snackbar.error("Pilih tempat PKL (IDUKA) terlebih dahulu.");
            return;
        }
        setSaving(true);
        try {
            const updated = await service.saveSchedules({
                id_internship_supervisor: selectedSupervisorId,
                days: days.map((d) => ({
                    day_of_week: d.day_of_week,
                    is_holiday: d.is_holiday,
                    jam_masuk: d.is_holiday ? "" : d.jam_masuk,
                    jam_istirahat: d.is_holiday ? "" : d.jam_istirahat,
                    jam_pulang: d.is_holiday ? "" : d.jam_pulang,
                })),
            });
            setScheduleInfo(updated);
            setDays(updated.days);
            snackbar.success("Pelaksanaan jam masuk, istirahat, dan pulang PKL berhasil disimpan.");
        } catch (err: any) {
            snackbar.error(err?.response?.data?.detail || err?.message || "Gagal menyimpan jadwal PKL.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            <DashboardHeader
                title="Pelaksanaan Jam Masuk, Istirahat & Pulang PKL"
                subtitle="Atur jadwal jam kerja harian di tempat PKL (IDUKA) termasuk pengaturan hari libur Sabtu/Minggu."
            />

            <Stack spacing={2.5} sx={{ mt: 2 }}>
                {/* Filter / Info IDUKA */}
                <Card
                    variant="outlined"
                    sx={{
                        p: 2,
                        borderRadius: 2.5,
                        bgcolor: isDark ? "#18181b" : "#ffffff",
                        borderColor: isDark ? "#27272a" : "#e2e8f0",
                    }}
                >
                    <Stack
                        direction={{ xs: "column", md: "row" }}
                        spacing={2}
                        alignItems={{ xs: "stretch", md: "center" }}
                        justifyContent="space-between"
                    >
                        {!isStudent && !isIdukaSupervisor ? (
                            <TextField
                                select
                                size="small"
                                label="Pilih Tempat PKL (IDUKA)"
                                value={selectedSupervisorId}
                                onChange={(e) => handleChangeSupervisor(e.target.value)}
                                sx={{ minWidth: { xs: "100%", md: 360 } }}
                            >
                                {supervisors.map((sup) => (
                                    <MenuItem key={sup.id} value={sup.id}>
                                        {sup.nama_iduka} ({sup.bidang_usaha})
                                    </MenuItem>
                                ))}
                            </TextField>
                        ) : (
                            <Stack direction="row" spacing={1.5} alignItems="center">
                                <BusinessIcon color="primary" />
                                <Box>
                                    <Typography variant="subtitle2" fontWeight={800}>
                                        {scheduleInfo?.nama_iduka || "Tempat PKL (IDUKA)"}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {scheduleInfo?.bidang_usaha ? `${scheduleInfo.bidang_usaha} • ` : ""}
                                        {scheduleInfo?.alamat || ""}
                                    </Typography>
                                </Box>
                            </Stack>
                        )}

                        {canEdit && selectedSupervisorId && (
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color="warning"
                                    startIcon={<EventBusyIcon />}
                                    onClick={() => handlePresetWeekend(false)}
                                >
                                    Liburkan Minggu
                                </Button>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color="error"
                                    startIcon={<EventBusyIcon />}
                                    onClick={() => handlePresetWeekend(true)}
                                >
                                    Liburkan Sabtu & Minggu
                                </Button>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<ContentCopyIcon />}
                                    onClick={handleCopyMondayToWorkdays}
                                >
                                    Samakan dengan Senin
                                </Button>
                            </Stack>
                        )}
                    </Stack>
                </Card>

                {errorMsg && <Alert severity="info">{errorMsg}</Alert>}

                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                        <CircularProgress size={32} />
                    </Box>
                ) : selectedSupervisorId ? (
                    <Card
                        variant="outlined"
                        sx={{
                            borderRadius: 2.5,
                            overflow: "hidden",
                            bgcolor: isDark ? "#09090b" : "#ffffff",
                            borderColor: isDark ? "#27272a" : "#cbd5e1",
                        }}
                    >
                        <Box
                            sx={{
                                px: 2.5,
                                py: 1.75,
                                borderBottom: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                                bgcolor: isDark ? "#18181b" : "#f8fafc",
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1.5,
                            }}
                        >
                            <Stack direction="row" spacing={1} alignItems="center">
                                <AccessTimeIcon color="primary" fontSize="small" />
                                <Typography variant="subtitle1" fontWeight={900} sx={{ letterSpacing: "0.02em" }}>
                                    PELAKSANAAN JAM MASUK, ISTIRAHAT DAN PULANG PKL
                                </Typography>
                            </Stack>
                            {scheduleInfo?.nama_iduka && (
                                <Chip
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                    label={scheduleInfo.nama_iduka}
                                    sx={{ fontWeight: 700 }}
                                />
                            )}
                        </Box>

                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f1f5f9" }}>
                                        <TableCell sx={{ fontWeight: 900, width: 140 }}>HARI</TableCell>
                                        <TableCell sx={{ fontWeight: 900, width: 150, textAlign: "center" }}>
                                            STATUS HARI
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 900, minWidth: 150, textAlign: "center" }}>
                                            JAM MASUK
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 900, minWidth: 250, textAlign: "center" }}>
                                            JAM ISTIRAHAT
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 900, minWidth: 150, textAlign: "center" }}>
                                            JAM PULANG
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {days.map((row) => {
                                        const br = parseBreakRange(row.jam_istirahat);
                                        const isWeekend = row.day_of_week === "MINGGU" || row.day_of_week === "SABTU";
                                        return (
                                            <TableRow
                                                key={row.day_of_week}
                                                sx={{
                                                    bgcolor: row.is_holiday
                                                        ? isDark
                                                            ? "rgba(239, 68, 68, 0.08)"
                                                            : "rgba(254, 226, 226, 0.45)"
                                                        : undefined,
                                                }}
                                            >
                                                <TableCell sx={{ fontWeight: 800 }}>
                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <span>{row.day_of_week}</span>
                                                        {isWeekend && (
                                                            <Chip
                                                                size="small"
                                                                label="Akhir Pekan"
                                                                variant="outlined"
                                                                sx={{ height: 18, fontSize: "10px" }}
                                                            />
                                                        )}
                                                    </Stack>
                                                </TableCell>

                                                <TableCell sx={{ textAlign: "center" }}>
                                                    {canEdit ? (
                                                        <FormControlLabel
                                                            control={
                                                                <Switch
                                                                    size="small"
                                                                    color="error"
                                                                    checked={row.is_holiday}
                                                                    onChange={(e) =>
                                                                        handleToggleHoliday(row.day_of_week, e.target.checked)
                                                                    }
                                                                />
                                                            }
                                                            label={
                                                                <Chip
                                                                    size="small"
                                                                    label={row.is_holiday ? "LIBUR" : "MASUK"}
                                                                    color={row.is_holiday ? "error" : "success"}
                                                                    variant={row.is_holiday ? "filled" : "outlined"}
                                                                    sx={{ fontWeight: 800, fontSize: "10.5px" }}
                                                                />
                                                            }
                                                            sx={{ m: 0 }}
                                                        />
                                                    ) : (
                                                        <Chip
                                                            size="small"
                                                            label={row.is_holiday ? "LIBUR" : "MASUK"}
                                                            color={row.is_holiday ? "error" : "success"}
                                                            sx={{ fontWeight: 800, fontSize: "10.5px" }}
                                                        />
                                                    )}
                                                </TableCell>

                                                <TableCell sx={{ textAlign: "center" }}>
                                                    {row.is_holiday ? (
                                                        <Typography variant="caption" color="error" fontWeight={800}>
                                                            LIBUR
                                                        </Typography>
                                                    ) : canEdit ? (
                                                        <TextField
                                                            type="time"
                                                            size="small"
                                                            value={row.jam_masuk || ""}
                                                            onChange={(e) =>
                                                                handleFieldChange(row.day_of_week, "jam_masuk", e.target.value)
                                                            }
                                                            sx={{ width: 135 }}
                                                        />
                                                    ) : (
                                                        <Typography fontWeight={700}>{row.jam_masuk || "-"}</Typography>
                                                    )}
                                                </TableCell>

                                                <TableCell sx={{ textAlign: "center" }}>
                                                    {row.is_holiday ? (
                                                        <Typography variant="caption" color="error" fontWeight={800}>
                                                            LIBUR
                                                        </Typography>
                                                    ) : canEdit ? (
                                                        <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
                                                            <TextField
                                                                type="time"
                                                                size="small"
                                                                value={br.start}
                                                                onChange={(e) =>
                                                                    handleFieldChange(
                                                                        row.day_of_week,
                                                                        "jam_istirahat",
                                                                        formatBreakRange(e.target.value, br.end)
                                                                    )
                                                                }
                                                                sx={{ width: 120 }}
                                                            />
                                                            <Typography variant="caption" fontWeight={700}>
                                                                s/d
                                                            </Typography>
                                                            <TextField
                                                                type="time"
                                                                size="small"
                                                                value={br.end}
                                                                onChange={(e) =>
                                                                    handleFieldChange(
                                                                        row.day_of_week,
                                                                        "jam_istirahat",
                                                                        formatBreakRange(br.start, e.target.value)
                                                                    )
                                                                }
                                                                sx={{ width: 120 }}
                                                            />
                                                        </Stack>
                                                    ) : (
                                                        <Typography fontWeight={700}>{row.jam_istirahat || "-"}</Typography>
                                                    )}
                                                </TableCell>

                                                <TableCell sx={{ textAlign: "center" }}>
                                                    {row.is_holiday ? (
                                                        <Typography variant="caption" color="error" fontWeight={800}>
                                                            LIBUR
                                                        </Typography>
                                                    ) : canEdit ? (
                                                        <TextField
                                                            type="time"
                                                            size="small"
                                                            value={row.jam_pulang || ""}
                                                            onChange={(e) =>
                                                                handleFieldChange(row.day_of_week, "jam_pulang", e.target.value)
                                                            }
                                                            sx={{ width: 135 }}
                                                        />
                                                    ) : (
                                                        <Typography fontWeight={700}>{row.jam_pulang || "-"}</Typography>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        {canEdit && (
                            <Box
                                sx={{
                                    px: 2.5,
                                    py: 2,
                                    borderTop: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                                    display: "flex",
                                    justifyContent: "flex-end",
                                }}
                            >
                                <Button
                                    variant="contained"
                                    startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                                    disabled={saving}
                                    onClick={handleSave}
                                    sx={{ fontWeight: 800, px: 3 }}
                                >
                                    {saving ? "Menyimpan..." : "Simpan Jadwal PKL"}
                                </Button>
                            </Box>
                        )}
                    </Card>
                ) : null}
            </Stack>
        </Box>
    );
};

export default DashboardPklSchedule;
