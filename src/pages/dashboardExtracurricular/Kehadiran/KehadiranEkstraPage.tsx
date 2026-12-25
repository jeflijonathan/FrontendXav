import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    FormControlLabel,
    Grid,
    MenuItem,
    Stack,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from "@mui/material";
import {
    CalendarMonth,
    CheckCircleOutlined,
    Download,
    EventAvailable,
    Lock,
    LockOpen,
    QrCode2,
    Save,
    Schedule,
    Settings,
} from "@mui/icons-material";
import { DashboardHeader } from "@components/Headers";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import {
    BarcodePresenceDialog,
    PresenceSettingsDialog,
    getBrowserPosition,
    type PresenceSettingsValue,
} from "@components/Attendance";
import SchoolInformationService from "@api/schoolinformation/service";
import type { SchoolInformationResponseModel } from "@api/schoolinformation/model";
import ExtracurricularService from "@api/extracurricular/service";
import type {
    ExtraAttendanceMeetingItem,
    ExtraAttendanceMeetingsResponse,
    ExtraAttendanceStudentItem,
    ExtracurricularResponseModel,
} from "@api/extracurricular/model";
import attendanceService from "@api/attendance/service";
import { snackbar } from "@utils/snackbar";
import getProfilePhotoUrl from "@utils/getProfilePhotoUrl";

const KehadiranEkstraPage: React.FC = () => {
    const [schoolInfos, setSchoolInfos] = useState<SchoolInformationResponseModel[]>([]);
    const [selectedSchoolInfoId, setSelectedSchoolInfoId] = useState("");
    const [extras, setExtras] = useState<ExtracurricularResponseModel[]>([]);
    const [selectedExtraId, setSelectedExtraId] = useState("");

    const [meetingsData, setMeetingsData] = useState<ExtraAttendanceMeetingsResponse | null>(null);
    const [loadingMeetings, setLoadingMeetings] = useState(false);
    const [selectedMeeting, setSelectedMeeting] = useState<ExtraAttendanceMeetingItem | null>(null);
    const [isMeetingPickerOpen, setIsMeetingPickerOpen] = useState(false);

    const [students, setStudents] = useState<ExtraAttendanceStudentItem[]>([]);
    const [loadingSheet, setLoadingSheet] = useState(false);
    const [savingBatch, setSavingBatch] = useState(false);

    // Reusable verification dialogs (Barcode / Anti-Fake Face / GPS)
    const [settings, setSettings] = useState<PresenceSettingsValue>({
        use_barcode: true,
        use_face_verification: true,
        use_geolocation: false,
        school_latitude: null,
        school_longitude: null,
        max_radius_meters: 200,
    });
    const [draftSettings, setDraftSettings] = useState<PresenceSettingsValue>(settings);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [savingSettings, setSavingSettings] = useState(false);
    const [gettingLocation, setGettingLocation] = useState(false);

    const [isBarcodeOpen, setIsBarcodeOpen] = useState(false);

    const [sessionStatus, setSessionStatus] = useState<{
        is_open: boolean;
        raw_is_open: boolean;
        close_at: string | null;
        closed_reason: string | null;
    }>({ is_open: false, raw_is_open: false, close_at: null, closed_reason: null });
    const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
    const [draftIsOpen, setDraftIsOpen] = useState(true);
    const [draftCloseAt, setDraftCloseAt] = useState("");
    const [savingSessionStatus, setSavingSessionStatus] = useState(false);
    const [agenda, setAgenda] = useState("");
    const [exportingBuku, setExportingBuku] = useState(false);
    const [exportingKehadiran, setExportingKehadiran] = useState(false);

    const ekstraService = useMemo(() => new ExtracurricularService(), []);

    // Load periods & teacher verification settings
    useEffect(() => {
        const siService = new SchoolInformationService();
        siService.getAll({
            onSuccess: (res: any) => {
                const list: SchoolInformationResponseModel[] = Array.isArray(res?.data)
                    ? res.data
                    : Array.isArray(res)
                    ? res
                    : [];
                setSchoolInfos(list);
                const active = list.find((s) => s.status === true) || list[0];
                if (active) setSelectedSchoolInfoId(active.id_school_information);
            },
            onError: () => {},
        });

        attendanceService
            .getSettings()
            .then((res) => {
                const loaded: PresenceSettingsValue = {
                    use_barcode: true,
                    use_face_verification: Boolean(res?.use_face_verification),
                    use_geolocation: Boolean(res?.use_geolocation),
                    school_latitude: res?.school_latitude ?? null,
                    school_longitude: res?.school_longitude ?? null,
                    max_radius_meters: res?.max_radius_meters ?? 200,
                };
                setSettings(loaded);
                setDraftSettings(loaded);
            })
            .catch(() => {});
    }, []);

    // Load extracurriculars for selected period
    useEffect(() => {
        if (!selectedSchoolInfoId) return;
        ekstraService.getAll(
            {
                onSuccess: (res) => {
                    const list = Array.isArray(res) ? res : [];
                    setExtras(list);
                    setSelectedExtraId((prev) =>
                        list.some((x) => x.id_extracurricular === prev)
                            ? prev
                            : list[0]?.id_extracurricular || ""
                    );
                },
                onError: () => setExtras([]),
            },
            { id_school_information: selectedSchoolInfoId }
        );
    }, [selectedSchoolInfoId, ekstraService]);

    const loadMeetings = useCallback(async () => {
        if (!selectedExtraId) {
            setMeetingsData(null);
            setSelectedMeeting(null);
            return;
        }
        setLoadingMeetings(true);
        try {
            const res: ExtraAttendanceMeetingsResponse = await ekstraService.getAttendanceMeetings(
                selectedExtraId
            );
            setMeetingsData(res);
            setSelectedMeeting((prev) => {
                if (prev && res.meetings.some((m) => m.date === prev.date)) {
                    return res.meetings.find((m) => m.date === prev.date) || null;
                }
                return res.meetings[0] || null;
            });
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal memuat daftar pertemuan ekstrakurikuler");
            setMeetingsData(null);
            setSelectedMeeting(null);
        } finally {
            setLoadingMeetings(false);
        }
    }, [selectedExtraId, ekstraService]);

    useEffect(() => {
        loadMeetings();
    }, [loadMeetings]);

    const loadSheet = useCallback(async () => {
        if (!selectedExtraId || !selectedMeeting) {
            setStudents([]);
            return;
        }
        setLoadingSheet(true);
        try {
            const res = await ekstraService.getAttendanceSheet(selectedExtraId, selectedMeeting.date);
            setStudents(res?.students || []);
            setAgenda(res?.agenda || "");
            setSessionStatus({
                is_open: res?.is_open === true,
                raw_is_open: res?.raw_is_open === true,
                close_at: res?.close_at || null,
                closed_reason: res?.closed_reason || null,
            });
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal memuat daftar peserta");
            setStudents([]);
        } finally {
            setLoadingSheet(false);
        }
    }, [selectedExtraId, selectedMeeting, ekstraService]);

    useEffect(() => {
        loadSheet();
    }, [loadSheet]);

    const handleStatusChange = (
        idStudent: string,
        status: "HADIR" | "SAKIT" | "IZIN" | "ALPA"
    ) => {
        setStudents((prev) =>
            prev.map((s) => (s.id_student === idStudent ? { ...s, status } : s))
        );
    };

    const handleNotesChange = (idStudent: string, notes: string) => {
        setStudents((prev) =>
            prev.map((s) => (s.id_student === idStudent ? { ...s, notes } : s))
        );
    };

    const handleMarkAllHadir = () => {
        setStudents((prev) => prev.map((s) => ({ ...s, status: "HADIR" })));
    };

    const handleSaveBatch = async () => {
        if (!selectedExtraId || !selectedMeeting) return;
        setSavingBatch(true);
        try {
            await ekstraService.saveAttendanceBatch(selectedExtraId, {
                meeting_date: selectedMeeting.date,
                meeting_number: selectedMeeting.pertemuan_ke,
                day: selectedMeeting.day,
                time_range: selectedMeeting.time_range,
                agenda,
                attendances: students.map((s) => ({
                    id_student: s.id_student,
                    status: s.status === "BELUM_DICATAT" ? "HADIR" : s.status,
                    notes: s.notes || "",
                })),
            });
            snackbar.success(`Kehadiran Pertemuan ${selectedMeeting.pertemuan_ke} berhasil disimpan.`);
            await Promise.all([loadSheet(), loadMeetings()]);
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal menyimpan kehadiran");
        } finally {
            setSavingBatch(false);
        }
    };

    const handleSaveSettings = async () => {
        setSavingSettings(true);
        try {
            await attendanceService.updateSettings({
                use_face_verification: draftSettings.use_face_verification,
                use_geolocation: draftSettings.use_geolocation,
                school_latitude: draftSettings.school_latitude,
                school_longitude: draftSettings.school_longitude,
                max_radius_meters: draftSettings.max_radius_meters,
            });
            setSettings(draftSettings);
            setIsSettingsOpen(false);
            snackbar.success("Pengaturan verifikasi kehadiran berhasil disimpan.");
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal menyimpan pengaturan");
        } finally {
            setSavingSettings(false);
        }
    };

    const handleUseCurrentLocation = async () => {
        setGettingLocation(true);
        try {
            const pos = await getBrowserPosition();
            setDraftSettings((prev) => ({
                ...prev,
                school_latitude: Number(pos.latitude.toFixed(6)),
                school_longitude: Number(pos.longitude.toFixed(6)),
            }));
            snackbar.success("Koordinat lokasi saat ini berhasil diambil.");
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal mengambil lokasi GPS");
        } finally {
            setGettingLocation(false);
        }
    };

    const handleOpenSessionModal = () => {
        setDraftIsOpen(sessionStatus.raw_is_open);
        setDraftCloseAt(sessionStatus.close_at || "");
        setIsSessionModalOpen(true);
    };

    const handleSaveSessionStatus = async () => {
        if (!selectedExtraId || !selectedMeeting) return;
        setSavingSessionStatus(true);
        try {
            const res = await ekstraService.updateAttendanceSessionStatus(selectedExtraId, {
                meeting_date: selectedMeeting.date,
                meeting_number: selectedMeeting.pertemuan_ke,
                is_open: draftIsOpen,
                close_at: draftCloseAt ? draftCloseAt : null,
            });
            setSessionStatus({
                is_open: res?.is_open === true,
                raw_is_open: res?.raw_is_open === true,
                close_at: res?.close_at || null,
                closed_reason: res?.closed_reason || null,
            });
            setIsSessionModalOpen(false);
            snackbar.success("Status buka/tutup form kehadiran berhasil diperbarui.");
            await loadMeetings();
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal memperbarui status form kehadiran");
        } finally {
            setSavingSessionStatus(false);
        }
    };

    const handleExportBukuKemajuan = async () => {
        if (!selectedExtraId) return;
        setExportingBuku(true);
        try {
            await ekstraService.exportBukuKemajuan(selectedExtraId);
            snackbar.success("Buku Kemajuan Ekstra (PDF) berhasil diexport.");
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal mengexport Buku Kemajuan Ekstra");
        } finally {
            setExportingBuku(false);
        }
    };

    const handleExportKehadiranPdf = async () => {
        if (!selectedExtraId) return;
        setExportingKehadiran(true);
        try {
            await ekstraService.exportKehadiranPdf(selectedExtraId);
            snackbar.success("Daftar Kehadiran Ekstrakurikuler (PDF) berhasil diexport.");
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal mengexport Daftar Kehadiran Ekstrakurikuler");
        } finally {
            setExportingKehadiran(false);
        }
    };

    const qrPayload = useMemo(() => {
        if (!selectedExtraId || !selectedMeeting || !meetingsData) return "";
        return JSON.stringify({
            app: "SMK_XAVERIUS_PALEMBANG",
            type: "PRESENSI_EKSTRA",
            id_extracurricular: selectedExtraId,
            nama_ekstra: meetingsData.nama_ekstra,
            category_name: meetingsData.category_name,
            pertemuan_ke: selectedMeeting.pertemuan_ke,
            date: selectedMeeting.date,
            day: selectedMeeting.day,
            time_range: selectedMeeting.time_range,
        });
    }, [selectedExtraId, selectedMeeting, meetingsData]);

    const hadirCount = students.filter((s) => s.status === "HADIR").length;

    return (
        <>
            <DashboardHeader
                title="Kehadiran Ekstrakurikuler"
                description="Catat kehadiran peserta ekstrakurikuler per pertemuan sesuai jadwal kategori ekstra dengan verifikasi Barcode, Anti-Fake Face, dan Lokasi."
            >
                <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Button
                        variant="outlined"
                        color="error"
                        startIcon={<Download />}
                        disabled={!selectedExtraId || exportingBuku}
                        onClick={handleExportBukuKemajuan}
                        sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, whiteSpace: "nowrap" }}
                    >
                        {exportingBuku ? "Mengexport..." : "Buku Kemajuan (PDF)"}
                    </Button>
                    <Button
                        variant="outlined"
                        color="primary"
                        startIcon={<Download />}
                        disabled={!selectedExtraId || exportingKehadiran}
                        onClick={handleExportKehadiranPdf}
                        sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, whiteSpace: "nowrap" }}
                    >
                        {exportingKehadiran ? "Mengexport..." : "Kehadiran Ekstra (PDF)"}
                    </Button>
                </Stack>
            </DashboardHeader>

            <Card variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3, mb: 2.5 }}>
                <Grid container spacing={2} sx={{ alignItems: "center" }}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label="Tahun Pelajaran"
                            value={selectedSchoolInfoId}
                            onChange={(e) => setSelectedSchoolInfoId(e.target.value)}
                        >
                            {schoolInfos.map((si) => (
                                <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                    {si.periode || si.name_school} {si.status ? "(Aktif)" : ""}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 5 }}>
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label="Ekstrakurikuler"
                            value={selectedExtraId}
                            onChange={(e) => setSelectedExtraId(e.target.value)}
                        >
                            {extras.map((ex) => (
                                <MenuItem key={ex.id_extracurricular} value={ex.id_extracurricular}>
                                    {ex.nama_ekstra} ({ex.category_extra_name || "-"})
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                        <Button
                            fullWidth
                            variant="contained"
                            startIcon={<CalendarMonth />}
                            disabled={!selectedExtraId || loadingMeetings}
                            onClick={() => setIsMeetingPickerOpen(true)}
                            sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, height: 40 }}
                        >
                            Pilih Pertemuan
                        </Button>
                    </Grid>
                </Grid>

                {meetingsData && (
                    <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: "wrap", gap: 1, alignItems: "center" }}>
                        <Chip
                            icon={<Schedule sx={{ fontSize: "16px !important" }} />}
                            label={`Kategori Jadwal: ${meetingsData.category_name || "-"}`}
                            color="primary"
                            variant="outlined"
                            size="small"
                            sx={{ fontWeight: 700 }}
                        />
                        {meetingsData.schedule_slots.length > 0 ? (
                            meetingsData.schedule_slots.map((sl, i) => (
                                <Chip
                                    key={i}
                                    label={`${sl.day} (${sl.time_range})`}
                                    size="small"
                                    color="info"
                                    sx={{ fontWeight: 700 }}
                                />
                            ))
                        ) : (
                            <Chip
                                label="Kategori ekstra belum dijadwalkan di Roster — menampilkan seluruh hari efektif"
                                size="small"
                                color="warning"
                                variant="outlined"
                            />
                        )}
                    </Stack>
                )}
            </Card>

            {/* Selected Meeting Action Bar */}
            {selectedMeeting && (
                <Card variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3, mb: 2.5 }}>
                    <Stack spacing={1.75}>
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "flex-start",
                                gap: 1.5,
                            }}
                        >
                            <Box>
                                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ gap: 0.75 }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 800, whiteSpace: "nowrap" }}>
                                        Pertemuan Ke-{selectedMeeting.pertemuan_ke} • {selectedMeeting.day}, {selectedMeeting.date}
                                    </Typography>
                                    <Chip
                                        size="small"
                                        icon={sessionStatus.is_open ? <LockOpen sx={{ fontSize: "14px !important" }} /> : <Lock sx={{ fontSize: "14px !important" }} />}
                                        label={sessionStatus.is_open ? "Form Dibuka" : "Form Ditutup"}
                                        color={sessionStatus.is_open ? "success" : "error"}
                                        sx={{ fontWeight: 700 }}
                                    />
                                    {sessionStatus.close_at && (
                                        <Chip
                                            size="small"
                                            variant="outlined"
                                            color="warning"
                                            label={`Tutup: ${sessionStatus.close_at.replace("T", " ")}`}
                                            sx={{ fontWeight: 600 }}
                                        />
                                    )}
                                </Stack>
                                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
                                    Jam: {selectedMeeting.time_range} • Semester {selectedMeeting.semester} • Hadir: {hadirCount} / {students.length} Peserta
                                </Typography>
                            </Box>

                            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1, flexShrink: 0 }}>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color={sessionStatus.is_open ? "warning" : "success"}
                                    startIcon={sessionStatus.is_open ? <Lock /> : <LockOpen />}
                                    onClick={handleOpenSessionModal}
                                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, whiteSpace: "nowrap" }}
                                >
                                    Buka / Tutup Form
                                </Button>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<Settings />}
                                    onClick={() => {
                                        setDraftSettings(settings);
                                        setIsSettingsOpen(true);
                                    }}
                                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, whiteSpace: "nowrap" }}
                                >
                                    Atur Verifikasi
                                </Button>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color="secondary"
                                    startIcon={<QrCode2 />}
                                    onClick={() => setIsBarcodeOpen(true)}
                                    disabled={!sessionStatus.is_open}
                                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, whiteSpace: "nowrap" }}
                                >
                                    Tampilkan Barcode
                                </Button>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color="success"
                                    startIcon={<CheckCircleOutlined />}
                                    onClick={handleMarkAllHadir}
                                    disabled={!sessionStatus.is_open || students.length === 0}
                                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, whiteSpace: "nowrap" }}
                                >
                                    Semua Hadir
                                </Button>
                                <Button
                                    size="small"
                                    variant="contained"
                                    color="primary"
                                    startIcon={<Save />}
                                    onClick={handleSaveBatch}
                                    disabled={!sessionStatus.is_open || savingBatch || students.length === 0}
                                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, whiteSpace: "nowrap" }}
                                >
                                    {savingBatch ? "Menyimpan..." : "Simpan Kehadiran"}
                                </Button>
                            </Stack>
                        </Box>
                    </Stack>

                    {!sessionStatus.is_open && (
                        <Alert severity="warning" sx={{ mt: 2, borderRadius: 2 }}>
                            {sessionStatus.closed_reason ||
                                "Form kehadiran pertemuan ini sedang ditutup. Klik tombol Buka / Tutup Form untuk membuka akses kehadiran dan barcode."}
                        </Alert>
                    )}

                    <Box sx={{ mt: 2, pt: 2, borderTop: "1px dashed", borderColor: "divider" }}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Agenda / Materi Yang Diberikan (Buku Kemajuan Ekstra)"
                            placeholder="Contoh: Teknik dasar passing bawah & servis bola voli..."
                            value={agenda}
                            onChange={(e) => setAgenda(e.target.value)}
                            disabled={!sessionStatus.is_open}
                            multiline
                            minRows={1}
                            maxRows={3}
                        />
                    </Box>
                </Card>
            )}

            {/* Participant Attendance Table */}
            <Card variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
                {loadingMeetings || loadingSheet ? (
                    <Box sx={{ py: 6, display: "flex", justifyContent: "center" }}>
                        <CircularProgress size={28} />
                    </Box>
                ) : !selectedMeeting ? (
                    <Box sx={{ p: 3 }}>
                        <Alert severity="info">
                            Silakan klik tombol <strong>Pilih Pertemuan</strong> untuk memilih pertemuan ekstrakurikuler yang akan dicatat kehadirannya.
                        </Alert>
                    </Box>
                ) : students.length === 0 ? (
                    <Box sx={{ p: 3 }}>
                        <Alert severity="warning">
                            Belum ada peserta aktif terdaftar pada ekstrakurikuler ini.
                        </Alert>
                    </Box>
                ) : (
                    <Box sx={{ overflowX: "auto" }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700, width: 50 }}>No</TableCell>
                                    <TableCell sx={{ fontWeight: 700, width: 110 }}>NIS</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Nama Peserta</TableCell>
                                    <TableCell sx={{ fontWeight: 700, width: 120 }}>Kelas</TableCell>
                                    <TableCell sx={{ fontWeight: 700, width: 290 }}>Status Kehadiran</TableCell>
                                    <TableCell sx={{ fontWeight: 700, width: 220 }}>Catatan</TableCell>
                                    <TableCell sx={{ fontWeight: 700, width: 140 }}>Metode</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {students.map((st) => (
                                    <TableRow key={st.id_student} hover>
                                        <TableCell>{st.no}</TableCell>
                                        <TableCell>{st.nis}</TableCell>
                                        <TableCell>
                                            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                                                <Avatar
                                                    src={getProfilePhotoUrl(st.profile_url)}
                                                    sx={{ width: 28, height: 28, fontSize: 12 }}
                                                >
                                                    {st.name.charAt(0)}
                                                </Avatar>
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {st.name}
                                                </Typography>
                                            </Stack>
                                        </TableCell>
                                        <TableCell>{st.class_name}</TableCell>
                                        <TableCell>
                                            <ToggleButtonGroup
                                                size="small"
                                                exclusive
                                                disabled={!sessionStatus.is_open}
                                                value={st.status === "BELUM_DICATAT" ? null : st.status}
                                                onChange={(_, val) => {
                                                    if (val) handleStatusChange(st.id_student, val);
                                                }}
                                            >
                                                <ToggleButton value="HADIR" color="success" sx={{ fontWeight: 700, px: 1.2 }}>
                                                    Hadir
                                                </ToggleButton>
                                                <ToggleButton value="SAKIT" color="warning" sx={{ fontWeight: 700, px: 1.2 }}>
                                                    Sakit
                                                </ToggleButton>
                                                <ToggleButton value="IZIN" color="info" sx={{ fontWeight: 700, px: 1.2 }}>
                                                    Izin
                                                </ToggleButton>
                                                <ToggleButton value="ALPA" color="error" sx={{ fontWeight: 700, px: 1.2 }}>
                                                    Alpa
                                                </ToggleButton>
                                            </ToggleButtonGroup>
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                size="small"
                                                fullWidth
                                                placeholder="Catatan..."
                                                disabled={!sessionStatus.is_open}
                                                value={st.notes || ""}
                                                onChange={(e) => handleNotesChange(st.id_student, e.target.value)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {st.verification_method ? (
                                                <Chip label={st.verification_method} size="small" variant="outlined" />
                                            ) : (
                                                <Typography variant="caption" color="text.disabled">
                                                    -
                                                </Typography>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Box>
                )}
            </Card>

            {/* POP-UP PILIH PERTEMUAN */}
            <BaseDialog
                isOpen={isMeetingPickerOpen}
                onClose={() => setIsMeetingPickerOpen(false)}
                maxWidth="md"
            >
                <DialogHeader
                    title="Pilih Pertemuan Ekstrakurikuler"
                    description={`Daftar pertemuan sesuai jadwal kategori ekstra (${meetingsData?.category_name || "-"})`}
                    onClose={() => setIsMeetingPickerOpen(false)}
                />
                <DialogBody>
                    {!meetingsData || meetingsData.meetings.length === 0 ? (
                        <Alert severity="info">
                            Belum ada pertemuan yang tersedia pada kalender akademik untuk periode ini.
                        </Alert>
                    ) : (
                        <Grid container spacing={1.5}>
                            {meetingsData.meetings.map((m) => {
                                const isSelected = selectedMeeting?.date === m.date;
                                return (
                                    <Grid key={m.date} size={{ xs: 12, sm: 6, md: 4 }}>
                                        <Card
                                            variant="outlined"
                                            onClick={() => {
                                                setSelectedMeeting(m);
                                                setIsMeetingPickerOpen(false);
                                            }}
                                            sx={{
                                                p: 1.75,
                                                borderRadius: 2.5,
                                                cursor: "pointer",
                                                borderWidth: isSelected ? 2 : 1,
                                                borderColor: isSelected ? "primary.main" : "divider",
                                                transition: "all 0.15s ease",
                                                "&:hover": {
                                                    borderColor: "primary.main",
                                                    transform: "translateY(-1px)",
                                                },
                                            }}
                                        >
                                            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
                                                <Chip
                                                    icon={<EventAvailable sx={{ fontSize: "14px !important" }} />}
                                                    label={`Pertemuan ${m.pertemuan_ke}`}
                                                    size="small"
                                                    color={isSelected ? "primary" : "default"}
                                                    sx={{ fontWeight: 800 }}
                                                />
                                                <Chip
                                                    label={m.is_recorded ? `${m.hadir_count}/${m.total_participants} Hadir` : "Belum dicatat"}
                                                    size="small"
                                                    color={m.is_recorded ? "success" : "default"}
                                                    variant="outlined"
                                                    sx={{ fontSize: "11px" }}
                                                />
                                            </Stack>
                                            <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.75 }}>
                                                {m.day}, {m.date}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                                Jam: {m.time_range} • Sem. {m.semester}
                                            </Typography>
                                            <Stack direction="row" spacing={0.5} sx={{ mt: 0.75, flexWrap: "wrap", gap: 0.5 }}>
                                                <Chip
                                                    size="small"
                                                    label={m.is_open === true ? "Dibuka" : "Ditutup"}
                                                    color={m.is_open === true ? "success" : "error"}
                                                    variant="outlined"
                                                    sx={{ height: 20, fontSize: "10px", fontWeight: 700 }}
                                                />
                                                {m.close_at && (
                                                    <Chip
                                                        size="small"
                                                        label={`Tutup: ${m.close_at.replace("T", " ")}`}
                                                        variant="outlined"
                                                        sx={{ height: 20, fontSize: "10px" }}
                                                    />
                                                )}
                                            </Stack>
                                        </Card>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    )}
                </DialogBody>
                <DialogFooter>
                    <Button
                        onClick={() => setIsMeetingPickerOpen(false)}
                        variant="outlined"
                        sx={{ textTransform: "none", borderRadius: 2 }}
                    >
                        Tutup
                    </Button>
                </DialogFooter>
            </BaseDialog>

            {/* REUSABLE VERIFICATION SETTINGS DIALOG */}
            <PresenceSettingsDialog
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                draft={draftSettings}
                onChangeDraft={setDraftSettings}
                onSave={handleSaveSettings}
                isSaving={savingSettings}
                onUseCurrentLocation={handleUseCurrentLocation}
                isGettingLocation={gettingLocation}
                showBarcodeToggle
                title="Pengaturan Verifikasi Kehadiran Ekstra"
                description="Guru/Pembina dapat mengatur verifikasi Barcode, Deteksi Wajah & Muka Palsu (Anti-Spoofing), serta Validasi Lokasi GPS."
            />

            {/* REUSABLE BARCODE DISPLAY DIALOG */}
            <BarcodePresenceDialog
                isOpen={isBarcodeOpen}
                onClose={() => setIsBarcodeOpen(false)}
                title="Barcode Presensi Ekstrakurikuler"
                description="Tampilkan barcode ini kepada peserta untuk verifikasi kehadiran pertemuan ekstrakurikuler."
                chips={[
                    { label: meetingsData?.nama_ekstra || "Ekstrakurikuler", color: "primary" },
                    { label: selectedMeeting ? `Pertemuan ${selectedMeeting.pertemuan_ke}` : "-", color: "secondary" },
                    { label: selectedMeeting ? `${selectedMeeting.day}, ${selectedMeeting.date}` : "-", color: "info" },
                ]}
                qrPayload={qrPayload}
                footerCaption={`${meetingsData?.nama_ekstra || "EKSTRA"} • PERTEMUAN ${selectedMeeting?.pertemuan_ke || "-"}`}
                hadirCount={hadirCount}
                totalCount={students.length}
                onRefresh={loadSheet}
                useFaceVerification={settings.use_face_verification}
                useGeolocation={settings.use_geolocation}
            />

            {/* DIALOG BUKA / TUTUP FORM KEHADIRAN & TANGGAL TUTUP */}
            <BaseDialog isOpen={isSessionModalOpen} onClose={() => setIsSessionModalOpen(false)} maxWidth="xs" fullWidth>
                <DialogHeader
                    title="Buka / Tutup Form Kehadiran"
                    description={
                        selectedMeeting
                            ? `Pertemuan Ke-${selectedMeeting.pertemuan_ke} (${selectedMeeting.day}, ${selectedMeeting.date})`
                            : undefined
                    }
                    onClose={() => setIsSessionModalOpen(false)}
                />
                <DialogBody>
                    <Stack spacing={2} sx={{ pt: 0.5 }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={draftIsOpen}
                                    onChange={(e) => setDraftIsOpen(e.target.checked)}
                                    color="success"
                                />
                            }
                            label={
                                <Box>
                                    <Typography variant="body2" fontWeight={700}>
                                        {draftIsOpen ? "Form Kehadiran Dibuka" : "Form Kehadiran Ditutup"}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {draftIsOpen
                                            ? "Siswa dapat melakukan scan barcode untuk mencatat kehadiran."
                                            : "Siswa tidak dapat melakukan scan barcode pada pertemuan ini."}
                                    </Typography>
                                </Box>
                            }
                        />

                        <Box>
                            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: "block", mb: 0.75 }}>
                                Tanggal & Jam Tutup Form (Opsional)
                            </Typography>
                            <TextField
                                type="datetime-local"
                                size="small"
                                fullWidth
                                value={draftCloseAt}
                                onChange={(e) => setDraftCloseAt(e.target.value)}
                                helperText="Jika diisi, form otomatis tertutup setelah melewati tanggal & jam tersebut."
                            />
                        </Box>

                        {draftCloseAt && (
                            <Button
                                size="small"
                                color="inherit"
                                onClick={() => setDraftCloseAt("")}
                                sx={{ alignSelf: "flex-start", textTransform: "none" }}
                            >
                                Hapus Tanggal Tutup
                            </Button>
                        )}
                    </Stack>
                </DialogBody>
                <DialogFooter>
                    <Button
                        onClick={() => setIsSessionModalOpen(false)}
                        variant="outlined"
                        disabled={savingSessionStatus}
                        sx={{ textTransform: "none", borderRadius: 2 }}
                    >
                        Batal
                    </Button>
                    <Button
                        onClick={handleSaveSessionStatus}
                        variant="contained"
                        disabled={savingSessionStatus}
                        sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                    >
                        {savingSessionStatus ? "Menyimpan..." : "Simpan Status"}
                    </Button>
                </DialogFooter>
            </BaseDialog>
        </>
    );
};

export default KehadiranEkstraPage;
