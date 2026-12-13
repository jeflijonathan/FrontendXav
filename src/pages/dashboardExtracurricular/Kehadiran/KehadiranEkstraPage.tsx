import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Grid,
    MenuItem,
    Stack,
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
    EventAvailable,
    QrCode2,
    QrCodeScanner,
    Save,
    Schedule,
    Settings,
} from "@mui/icons-material";
import { DashboardHeader } from "@components/Headers";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import {
    BarcodePresenceDialog,
    PresenceSettingsDialog,
    ScanPresenceDialog,
    getBrowserPosition,
    type PresenceSettingsValue,
    type ScanPresenceSubmitPayload,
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
import AttendanceService from "@api/attendance/service";
import { snackbar } from "@utils/snackbar";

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
    const [isScanOpen, setIsScanOpen] = useState(false);
    const [scanningSubmit, setScanningSubmit] = useState(false);

    const ekstraService = useMemo(() => new ExtracurricularService(), []);
    const attendanceService = useMemo(() => new AttendanceService(), []);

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
    }, [attendanceService]);

    // Load extracurriculars for selected period
    useEffect(() => {
        if (!selectedSchoolInfoId) return;
        ekstraService.getAll(
            {
                onSuccess: (res) => {
                    const list = res.data || [];
                    setExtras(list);
                    setSelectedExtraId((prev) =>
                        list.some((x) => x.id_extracurricular === prev)
                            ? prev
                            : list[0]?.id_extracurricular || ""
                    );
                },
                onError: () => setExtras([]),
            },
            { params: { id_school_information: selectedSchoolInfoId, limit: 100 } }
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

    const handleSubmitScan = async (payload: ScanPresenceSubmitPayload) => {
        if (!selectedExtraId || !selectedMeeting) {
            return { success: false, message: "Pilih pertemuan terlebih dahulu." };
        }
        setScanningSubmit(true);
        try {
            const res = await ekstraService.scanAttendance(selectedExtraId, {
                meeting_date: selectedMeeting.date,
                meeting_number: selectedMeeting.pertemuan_ke,
                day: selectedMeeting.day,
                time_range: selectedMeeting.time_range,
                barcode: payload.barcode,
                face_image_base64: payload.faceImageBase64,
                latitude: payload.latitude,
                longitude: payload.longitude,
                use_face_verification: settings.use_face_verification,
                use_geolocation: settings.use_geolocation,
            });
            await Promise.all([loadSheet(), loadMeetings()]);
            return {
                success: true,
                message: res?.message || "Presensi berhasil dicatat.",
                studentName: res?.student_name,
            };
        } catch (err: any) {
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                "Gagal memverifikasi presensi";
            return { success: false, message: msg };
        } finally {
            setScanningSubmit(false);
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
            />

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
                    <Stack
                        direction={{ xs: "column", lg: "row" }}
                        spacing={1.5}
                        sx={{ alignItems: { lg: "center" }, justifyContent: "space-between" }}
                    >
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                                Pertemuan Ke-{selectedMeeting.pertemuan_ke} • {selectedMeeting.day}, {selectedMeeting.date}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Jam: {selectedMeeting.time_range} • Semester {selectedMeeting.semester} • Hadir: {hadirCount} / {students.length} Peserta
                            </Typography>
                        </Box>

                        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                            <Button
                                size="small"
                                variant="outlined"
                                startIcon={<Settings />}
                                onClick={() => {
                                    setDraftSettings(settings);
                                    setIsSettingsOpen(true);
                                }}
                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                            >
                                Atur Verifikasi
                            </Button>
                            <Button
                                size="small"
                                variant="outlined"
                                color="secondary"
                                startIcon={<QrCode2 />}
                                onClick={() => setIsBarcodeOpen(true)}
                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                            >
                                Tampilkan Barcode
                            </Button>
                            <Button
                                size="small"
                                variant="contained"
                                color="info"
                                startIcon={<QrCodeScanner />}
                                onClick={() => setIsScanOpen(true)}
                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                            >
                                Scan Presensi
                            </Button>
                            <Button
                                size="small"
                                variant="outlined"
                                color="success"
                                startIcon={<CheckCircleOutlined />}
                                onClick={handleMarkAllHadir}
                                disabled={students.length === 0}
                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                            >
                                Semua Hadir
                            </Button>
                            <Button
                                size="small"
                                variant="contained"
                                color="primary"
                                startIcon={<Save />}
                                onClick={handleSaveBatch}
                                disabled={savingBatch || students.length === 0}
                                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                            >
                                {savingBatch ? "Menyimpan..." : "Simpan Kehadiran"}
                            </Button>
                        </Stack>
                    </Stack>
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
                                                    src={st.profile_url || undefined}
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
                                            <Typography variant="caption" color="text.secondary">
                                                Jam: {m.time_range} • Sem. {m.semester}
                                            </Typography>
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

            {/* REUSABLE SCAN + ANTI-FAKE FACE + GPS DIALOG */}
            <ScanPresenceDialog
                isOpen={isScanOpen}
                onClose={() => setIsScanOpen(false)}
                title="Scan Barcode & Verifikasi Kehadiran Ekstra"
                description="Scan barcode/NIS peserta dengan opsi verifikasi wajah asli (Anti-Spoofing) & lokasi GPS."
                useFaceVerification={settings.use_face_verification}
                useGeolocation={settings.use_geolocation}
                onSubmitScan={handleSubmitScan}
                isSubmitting={scanningSubmit}
                readerId="ekstra-attendance-barcode-reader"
            />
        </>
    );
};

export default KehadiranEkstraPage;
