import React, { useEffect, useMemo, useState } from "react";
import {
    Box,
    Card,
    Stack,
    TextField,
    MenuItem,
    Typography,
    Chip,
    Tabs,
    Tab,
    Button,
    CircularProgress,
    InputAdornment,
    Alert,
} from "@mui/material";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import SchoolIcon from "@mui/icons-material/School";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import RefreshIcon from "@mui/icons-material/Refresh";
import ViewAgendaIcon from "@mui/icons-material/ViewAgenda";
import TableChartIcon from "@mui/icons-material/TableChart";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import SaveIcon from "@mui/icons-material/Save";
import DownloadIcon from "@mui/icons-material/Download";
import { useTheme } from "@mui/material/styles";
import useAuthStore from "@common/store/useAuthStore";
import dailyAttendanceService from "@api/dailyAttendance/service";
import { snackbar } from "@utils/snackbar";
import useDashboardDailyAttendanceStore, {
    type DailyAttendanceTab,
} from "../store";
import useDailyAttendanceList from "./hook/useDailyAttendanceList";
import useSaveDailyAttendance from "../Update/hook/useSaveDailyAttendance";
import {
    computeDailySheetRecap,
    extractMonthOptionsFromMeetings,
    filterMeetingsBySemesterAndMonth,
    formatIndonesianShortDate,
} from "./utils/dailyAttendanceMapper";
import DailyStudentTable from "./DailyStudentTable";
import DailyMeetingSelectorDialog from "../components/DailyMeetingSelector";
import DailySummaryCards from "./DailySummaryCards";
import DailyLedgerTable from "./DailyLedgerTable";
import DailyOverallRecapTable from "./DailyOverallRecapTable";
import DailyAttendanceEditDialog from "../Update/DailyAttendanceEditDialog";

export const DailyAttendanceView: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const { activeRole, user } = useAuthStore();
    const roleKey = String(activeRole || user?.roles?.[0]?.name || "").toLowerCase().trim();
    const isStudent = roleKey === "siswa" || roleKey === "student";
    const [isMeetingPickerOpen, setIsMeetingPickerOpen] = useState(false);
    const [exportingType, setExportingType] = useState<"monthly" | "cards" | null>(null);

    const { state, setState, resetOnPeriodChange, resetOnClassChange } =
        useDashboardDailyAttendanceStore();
    const { fetchDailyMeetings, fetchMonthlyLedger, fetchDailySheet } =
        useDailyAttendanceList();

    const refreshAll = async () => {
        await fetchDailyMeetings();
        await fetchMonthlyLedger();
        await fetchDailySheet();
    };

    const {
        openEditDialog,
        closeEditDialog,
        handleStudentStatusChange,
        handleStudentNotesChange,
        handleMarkAllHadir,
        handleSaveDaily,
    } = useSaveDailyAttendance(refreshAll);

    const monthOptions = useMemo(
        () => extractMonthOptionsFromMeetings(state.meetings),
        [state.meetings]
    );

    const filteredMeetings = useMemo(
        () =>
            filterMeetingsBySemesterAndMonth(
                state.meetings,
                state.semesterFilter,
                state.selectedMonthKey
            ),
        [state.meetings, state.semesterFilter, state.selectedMonthKey]
    );

    const canEdit = state.isPiketOrStaff || state.isPengurusKelas;
    const effectiveTab: DailyAttendanceTab =
        !canEdit && state.activeTab === "input" ? "ledger" : state.activeTab;

    useEffect(() => {
        if (!canEdit && !state.isLoadingMeetings && state.activeTab === "input") {
            setState({ activeTab: "ledger" });
        }
    }, [canEdit, state.isLoadingMeetings, state.activeTab, setState]);

    const inputMeetingOptions = useMemo(
        () => (filteredMeetings.length > 0 ? filteredMeetings : state.meetings),
        [filteredMeetings, state.meetings]
    );

    const activeInputMeeting = useMemo(
        () =>
            state.meetings.find((m) => m.date === state.selectedMeetingDate) ||
            inputMeetingOptions[0] ||
            null,
        [state.meetings, state.selectedMeetingDate, inputMeetingOptions]
    );

    const sheetRecap = useMemo(
        () => computeDailySheetRecap(state.sheetStudents),
        [state.sheetStudents]
    );

    const handleExportMonthlyDocx = async () => {
        if (!state.selectedSchoolInfoId || !state.selectedClassId) return;
        let targetYear = state.ledgerYear;
        let targetMonth = state.ledgerMonth;
        if (state.selectedMonthKey && state.selectedMonthKey !== "ALL" && state.selectedMonthKey.includes("-")) {
            const [yStr, mStr] = state.selectedMonthKey.split("-");
            targetYear = Number(yStr) || targetYear;
            targetMonth = Number(mStr) || targetMonth;
        }
        setExportingType("monthly");
        try {
            await dailyAttendanceService.exportMonthlyLedgerDocx(
                state.selectedSchoolInfoId,
                state.selectedClassId,
                targetYear,
                targetMonth
            );
            snackbar.success("Buku Absensi Murid (.docx) berhasil diunduh.");
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal mengekspor Buku Absensi Murid.");
        } finally {
            setExportingType(null);
        }
    };

    const handleExportDailyCardsDocx = async () => {
        if (!state.selectedSchoolInfoId || !state.selectedClassId) return;
        setExportingType("cards");
        try {
            await dailyAttendanceService.exportDailyCardsDocx(
                state.selectedSchoolInfoId,
                state.selectedClassId,
                state.semesterFilter,
                state.selectedMonthKey
            );
            snackbar.success("Daftar Absensi Harian (.docx) berhasil diunduh.");
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal mengekspor Daftar Absensi Harian.");
        } finally {
            setExportingType(null);
        }
    };

    return (
        <Box sx={{ p: { xs: 1.5, sm: 2.5 }, maxWidth: "100%", overflowX: "hidden" }}>
            {/* Filter Controls Card */}
            <Card
                variant="outlined"
                sx={{
                    p: { xs: 2, sm: 2.5 },
                    mb: 2.5,
                    borderRadius: 3,
                    bgcolor: isDark ? "#18181b" : "#ffffff",
                    borderColor: isDark ? "#27272a" : "#e2e8f0",
                }}
            >
                <Stack spacing={2}>
                    <Stack
                        direction={{ xs: "column", md: "row" }}
                        spacing={1.5}
                        sx={{ alignItems: { md: "center" }, justifyContent: "space-between" }}
                    >
                        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                            {!canEdit && (
                                <Chip
                                    label="Mode Siswa (Lihat Kehadiran Kelas)"
                                    size="small"
                                    color="info"
                                    sx={{ fontWeight: 800 }}
                                />
                            )}
                            {state.isPengurusKelas && (
                                <Chip
                                    label="Mode Pengurus Kelas (Input 1x/Hari)"
                                    size="small"
                                    color="primary"
                                    sx={{ fontWeight: 800 }}
                                />
                            )}
                            {state.isPiketOrStaff && (
                                <Chip
                                    label="Mode Guru Piket / Staff (Dapat Mengedit Semua Kelas)"
                                    size="small"
                                    color="success"
                                    sx={{ fontWeight: 800 }}
                                />
                            )}
                            <Chip
                                icon={<CalendarMonthIcon sx={{ fontSize: "14px !important" }} />}
                                label={
                                    state.hasCalendar
                                        ? `Kalender Akademik Aktif (${state.meetings.length} Hari Efektif)`
                                        : `Hari Efektif Default (${state.meetings.length} Hari)`
                                }
                                size="small"
                                variant="outlined"
                                sx={{ fontWeight: 700 }}
                            />
                        </Stack>

                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={
                                state.isLoadingMeetings ? (
                                    <CircularProgress size={16} />
                                ) : (
                                    <RefreshIcon />
                                )
                            }
                            onClick={refreshAll}
                            disabled={state.isLoadingMeetings}
                            sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                        >
                            Refresh
                        </Button>
                    </Stack>

                    {/* Dropdown Filter */}
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                        <TextField
                            select
                            size="small"
                            label="Tahun Pelajaran"
                            disabled={state.isLoadingSchoolInfo}
                            value={state.selectedSchoolInfoId}
                            onChange={(e) => resetOnPeriodChange(e.target.value)}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <AccountBalanceIcon sx={{ fontSize: 18 }} />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                            sx={{ minWidth: { xs: "100%", sm: 220 } }}
                        >
                            {state.schoolInfos.map((s) => (
                                <MenuItem key={s.id_school_information} value={s.id_school_information}>
                                    {s.periode || s.name_school}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            size="small"
                            label="Kelas"
                            disabled={state.isLoadingMeetings || state.classes.length === 0}
                            value={state.selectedClassId}
                            onChange={(e) => resetOnClassChange(e.target.value)}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SchoolIcon sx={{ fontSize: 18 }} />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                            sx={{ minWidth: { xs: "100%", sm: 200 } }}
                        >
                            {state.classes.map((c) => (
                                <MenuItem key={c.id_class} value={c.id_class}>
                                    {c.name}
                                </MenuItem>
                            ))}
                        </TextField>

                        {state.activeTab !== "input" && (
                            <>
                                <TextField
                                    select
                                    size="small"
                                    label="Semester"
                                    value={state.semesterFilter}
                                    onChange={(e) =>
                                        setState({ semesterFilter: e.target.value as "ALL" | "GANJIL" | "GENAP" })
                                    }
                                    sx={{ minWidth: { xs: "100%", sm: 160 } }}
                                >
                                    <MenuItem value="ALL">Semua Semester</MenuItem>
                                    <MenuItem value="GANJIL">Semester Ganjil</MenuItem>
                                    <MenuItem value="GENAP">Semester Genap</MenuItem>
                                </TextField>

                                <TextField
                                    select
                                    size="small"
                                    label="Bulan"
                                    value={state.selectedMonthKey}
                                    onChange={(e) => setState({ selectedMonthKey: e.target.value })}
                                    sx={{ minWidth: { xs: "100%", sm: 210 } }}
                                >
                                    <MenuItem value="ALL">Semua Bulan (Rekap Keseluruhan)</MenuItem>
                                    {monthOptions.map((m) => (
                                        <MenuItem key={m.key} value={m.key}>
                                            {m.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </>
                        )}
                    </Stack>
                </Stack>
            </Card>

            {state.classes.length === 0 && !state.isLoadingMeetings && (
                <Alert severity="warning" sx={{ mb: 2.5, borderRadius: 2 }}>
                    Tidak ada kelas yang dapat diakses untuk akun ini.
                </Alert>
            )}

            {/* Tabs Switcher & Export Buttons */}
            {state.selectedClassId && (
                <>
                    <Stack
                        direction={{ xs: "column", lg: "row" }}
                        spacing={1.5}
                        sx={{ mb: 2, alignItems: { lg: "center" }, justifyContent: "space-between" }}
                    >
                        <Tabs
                            value={effectiveTab}
                            onChange={(_, val) =>
                                setState({ activeTab: val as DailyAttendanceTab })
                            }
                            variant="scrollable"
                            scrollButtons="auto"
                            sx={{
                                bgcolor: isDark ? "#18181b" : "#f1f5f9",
                                borderRadius: 2,
                                p: 0.5,
                                display: "inline-flex",
                                maxWidth: "100%",
                                minHeight: 40,
                                "& .MuiTabs-indicator": { display: "none" },
                                "& .MuiTab-root": {
                                    minHeight: 34,
                                    borderRadius: 1.5,
                                    textTransform: "none",
                                    fontWeight: 800,
                                    px: 2,
                                },
                                "& .Mui-selected": {
                                    bgcolor: isDark ? "#2563eb" : "#ffffff",
                                    color: isDark ? "#ffffff !important" : "#1d4ed8 !important",
                                    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                                },
                            }}
                        >
                            {canEdit && (
                                <Tab
                                    value="input"
                                    icon={<HowToRegIcon sx={{ fontSize: 17 }} />}
                                    iconPosition="start"
                                    label="Input Kehadiran Harian"
                                />
                            )}
                            <Tab
                                value="ledger"
                                icon={<TableChartIcon sx={{ fontSize: 17 }} />}
                                iconPosition="start"
                                label="Buku Induk Kehadiran (Tgl 1–31)"
                            />
                            <Tab
                                value="cards"
                                icon={<ViewAgendaIcon sx={{ fontSize: 17 }} />}
                                iconPosition="start"
                                label="Daftar Absensi Harian (S / I / Alpa)"
                            />
                        </Tabs>
                        {!isStudent && (
                            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color="primary"
                                    startIcon={
                                        exportingType === "monthly" ? (
                                            <CircularProgress size={15} color="inherit" />
                                        ) : (
                                            <DownloadIcon />
                                        )
                                    }
                                    disabled={exportingType !== null}
                                    onClick={handleExportMonthlyDocx}
                                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                                >
                                    Export Buku Absensi Murid (.docx)
                                </Button>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color="secondary"
                                    startIcon={
                                        exportingType === "cards" ? (
                                            <CircularProgress size={15} color="inherit" />
                                        ) : (
                                            <DownloadIcon />
                                        )
                                    }
                                    disabled={exportingType !== null}
                                    onClick={handleExportDailyCardsDocx}
                                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                                >
                                    Export Daftar Absensi Harian (.docx)
                                </Button>
                            </Stack>
                        )}
                    </Stack>

                    {effectiveTab === "input" ? (
                        <Stack spacing={2}>
                            <Card
                                variant="outlined"
                                sx={{
                                    p: { xs: 1.75, sm: 2 },
                                    borderRadius: 2.5,
                                    bgcolor: isDark ? "#18181b" : "#ffffff",
                                    borderColor: isDark ? "#27272a" : "#e2e8f0",
                                }}
                            >
                                <Stack spacing={1.5}>
                                    <Stack
                                        direction={{ xs: "column", md: "row" }}
                                        spacing={1.5}
                                        sx={{
                                            alignItems: { md: "center" },
                                            justifyContent: "space-between",
                                        }}
                                    >
                                        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { sm: "center" } }}>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                size="small"
                                                startIcon={<CalendarMonthIcon />}
                                                onClick={() => setIsMeetingPickerOpen(true)}
                                                disabled={state.isLoadingMeetings || state.meetings.length === 0}
                                                sx={{
                                                    textTransform: "none",
                                                    fontWeight: 700,
                                                    borderRadius: 2,
                                                    px: 2,
                                                    height: 40,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                Pilih Pertemuan
                                            </Button>

                                            <Box>
                                                <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: 800, whiteSpace: "nowrap" }}>
                                                        {activeInputMeeting
                                                            ? `Pertemuan Ke-${activeInputMeeting.pertemuan_ke} • ${activeInputMeeting.day}, ${formatIndonesianShortDate(
                                                                  activeInputMeeting.date
                                                              )}`
                                                            : "Pilih Pertemuan"}
                                                    </Typography>
                                                    {activeInputMeeting && (
                                                        <Chip
                                                            label={
                                                                !activeInputMeeting.is_recorded
                                                                    ? "Belum Diisi"
                                                                    : activeInputMeeting.is_nihil
                                                                    ? "Nihil"
                                                                    : `${activeInputMeeting.absent_students.length} Tidak Hadir`
                                                            }
                                                            size="small"
                                                            color={
                                                                !activeInputMeeting.is_recorded
                                                                    ? "default"
                                                                    : activeInputMeeting.is_nihil
                                                                    ? "success"
                                                                    : "warning"
                                                            }
                                                            variant={activeInputMeeting.is_recorded ? "filled" : "outlined"}
                                                            sx={{ fontWeight: 800, fontSize: "10.5px", height: 20 }}
                                                        />
                                                    )}
                                                </Stack>
                                                {(state.sheetRecordedBy || state.sheetUpdatedBy) && (
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            color: isDark ? "#a1a1aa" : "#64748b",
                                                            fontWeight: 700,
                                                        }}
                                                    >
                                                        {state.sheetRecordedBy ? `Diinput oleh: ${state.sheetRecordedBy}` : ""}
                                                        {state.sheetRecordedBy && state.sheetUpdatedBy ? " · " : ""}
                                                        {state.sheetUpdatedBy ? `Terakhir diperbarui: ${state.sheetUpdatedBy}` : ""}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </Stack>

                                        {canEdit && (
                                            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    color="success"
                                                    startIcon={<DoneAllIcon />}
                                                    onClick={handleMarkAllHadir}
                                                    disabled={
                                                        state.isLoadingSheet ||
                                                        state.sheetStudents.length === 0
                                                    }
                                                    sx={{
                                                        textTransform: "none",
                                                        fontWeight: 700,
                                                        borderRadius: 2,
                                                    }}
                                                >
                                                    Semua Hadir (Nihil)
                                                </Button>
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    startIcon={
                                                        state.isSaving ? (
                                                            <CircularProgress size={16} color="inherit" />
                                                        ) : (
                                                            <SaveIcon />
                                                        )
                                                    }
                                                    onClick={() => handleSaveDaily(activeInputMeeting)}
                                                    disabled={
                                                        state.isLoadingSheet ||
                                                        state.isSaving ||
                                                        !activeInputMeeting ||
                                                        state.sheetStudents.length === 0
                                                    }
                                                    sx={{
                                                        textTransform: "none",
                                                        fontWeight: 800,
                                                        borderRadius: 2,
                                                    }}
                                                >
                                                    {state.isSaving
                                                        ? "Menyimpan..."
                                                        : "Simpan Buku Induk"}
                                                </Button>
                                            </Stack>
                                        )}
                                    </Stack>

                                    <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", gap: 0.75 }}>
                                        <Chip label={`Total: ${sheetRecap.TOTAL}`} size="small" sx={{ fontWeight: 800 }} />
                                        <Chip label={`Hadir: ${sheetRecap.HADIR}`} size="small" color="success" sx={{ fontWeight: 800 }} />
                                        <Chip label={`Izin: ${sheetRecap.IZIN}`} size="small" color="info" sx={{ fontWeight: 800 }} />
                                        <Chip label={`Sakit: ${sheetRecap.SAKIT}`} size="small" color="warning" sx={{ fontWeight: 800 }} />
                                        <Chip label={`Alpa: ${sheetRecap.ALPA}`} size="small" color="error" sx={{ fontWeight: 800 }} />
                                    </Stack>
                                </Stack>
                            </Card>

                            <DailyStudentTable
                                students={state.sheetStudents}
                                onStatusChange={handleStudentStatusChange}
                                onNotesChange={handleStudentNotesChange}
                                isLoading={state.isLoadingSheet}
                                disabled={!canEdit || state.isSaving}
                            />

                            <DailyMeetingSelectorDialog
                                open={isMeetingPickerOpen}
                                onClose={() => setIsMeetingPickerOpen(false)}
                                meetings={state.meetings}
                                selectedDate={activeInputMeeting?.date || ""}
                                onSelectDate={(date) => setState({ selectedMeetingDate: date })}
                                disabled={state.isLoadingMeetings}
                            />
                        </Stack>
                    ) : state.activeTab === "cards" ? (
                        <DailySummaryCards meetings={filteredMeetings} />
                    ) : state.selectedMonthKey === "ALL" ? (
                        <DailyOverallRecapTable
                            recap={state.overallRecap}
                            isLoading={state.isLoadingOverallRecap}
                        />
                    ) : (
                        <DailyLedgerTable
                            ledger={state.monthlyLedger}
                            isLoading={state.isLoadingLedger}
                            meetings={state.meetings}
                            canEdit={canEdit}
                            onSelectDateToEdit={openEditDialog}
                        />
                    )}
                </>
            )}

            {/* Dialog Input / Edit Buku Induk Harian */}
            <DailyAttendanceEditDialog
                open={state.isEditDialogOpen}
                meeting={state.editingMeeting}
                students={state.sheetStudents}
                recordedBy={state.sheetRecordedBy}
                updatedBy={state.sheetUpdatedBy}
                isLoading={state.isLoadingSheet}
                isSaving={state.isSaving}
                onClose={closeEditDialog}
                onStatusChange={handleStudentStatusChange}
                onNotesChange={handleStudentNotesChange}
                onMarkAllHadir={handleMarkAllHadir}
                onSave={() => handleSaveDaily()}
            />
        </Box>
    );
};

export default DailyAttendanceView;
