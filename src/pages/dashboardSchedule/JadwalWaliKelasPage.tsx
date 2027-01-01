import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { DashboardHeader } from "@components/Headers";
import { useScheduleStore } from "./store/useScheduleStore";
import useAuthStore from "@common/store/useAuthStore";
import { snackbar } from "@utils/snackbar";
import axios from "axios";
import { getCookie } from "@utils/cookie";
import ClassService from "@api/class/service";
import type { ClassResponseModel } from "@api/class/model";
import logoSMK from "../../assets/logoSMK.png";
import { VerifiedDriveUploadCard } from "./components/VerifiedDriveUploadCard";
import type { DayName } from "./types";

const DAY_PAIRS: Array<[DayName, DayName]> = [
    ["Senin", "Selasa"],
    ["Rabu", "Kamis"],
    ["Jumat", "Sabtu"],
];

const DAY_HEADER_COLORS: Record<DayName, string> = {
    Senin: "#DCE6F1",
    Selasa: "#FFF2CC",
    Rabu: "#D9EAD3",
    Kamis: "#D0E0E3",
    Jumat: "#FCE5CD",
    Sabtu: "#EAD1DC",
};

const INDONESIAN_MONTHS = [
    "", "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const classService = new ClassService();

const JadwalWaliKelasPage: React.FC = () => {
    const {
        schoolInformations,
        selectedSchoolInfoId,
        setSchoolInformationId,
        rows,
        teachers,
        approvalData,
        saveDocumentDriveLink,
        loadScheduleFromDatabase,
        isLoadingDatabase,
    } = useScheduleStore();
    const { user, activeRole } = useAuthStore();

    const [apiClasses, setApiClasses] = useState<ClassResponseModel[]>([]);
    const [selectedWaliFilter, setSelectedWaliFilter] = useState<string>("ALL");
    const [selectedClassName, setSelectedClassName] = useState<string>("");
    const [semester, setSemester] = useState<string>("1 (Ganjil)");
    const [isDownloading, setIsDownloading] = useState(false);

    useEffect(() => {
        loadScheduleFromDatabase();
    }, [loadScheduleFromDatabase]);

    useEffect(() => {
        if (!selectedSchoolInfoId) return;
        classService.getAll(
            {
                onSuccess: (res) => {
                    if (res && Array.isArray(res.data)) {
                        setApiClasses(res.data);
                    }
                },
                onError: () => {
                    setApiClasses([]);
                },
            },
            { params: { id_school_information: selectedSchoolInfoId, limit: 200 } }
        );
    }, [selectedSchoolInfoId]);

    const classOptions = useMemo(() => {
        const map = new Map<string, { name: string; guardianName: string; guardianId?: string | null; guardianNiy?: string | null }>();
        apiClasses.forEach((c) => {
            if (!c.name) return;
            const detail = c.details?.find((d) => d.id_school_information === selectedSchoolInfoId);
            const guardian = detail?.class_guardian || c.class_guardian;
            const gName = guardian
                ? `${guardian.first_name || ""} ${guardian.last_name || ""}`.trim()
                : "";
            if (!gName) return; // Hanya tampilkan kelas yang sudah memiliki Wali Kelas
            map.set(c.name, {
                name: c.name,
                guardianName: gName,
                guardianId: detail?.id_class_guardian || c.id_class_guardian,
                guardianNiy: guardian?.niy || null,
            });
        });
        return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, "id", { numeric: true }));
    }, [apiClasses, selectedSchoolInfoId]);

    const isKurikulum = useMemo(() => {
        const r = (activeRole || "").toLowerCase().trim();
        if (r) return r === "kurikulum";
        return user?.roles?.some((role) => (role.name || "").toLowerCase().trim() === "kurikulum") ?? false;
    }, [activeRole, user?.roles]);

    const accessibleClassOptions = useMemo(() => {
        if (isKurikulum) return classOptions;
        const fullName = (user?.full_name || "").toLowerCase().trim();
        const identifier = (user?.identifier || "").trim();
        return classOptions.filter((c) => {
            if (identifier && c.guardianNiy && c.guardianNiy.trim() === identifier) {
                return true;
            }
            const gNameLower = c.guardianName.toLowerCase().trim();
            if (fullName && gNameLower) {
                return gNameLower.includes(fullName) || fullName.includes(gNameLower);
            }
            return false;
        });
    }, [isKurikulum, classOptions, user?.full_name, user?.identifier]);

    const waliOptions = useMemo(() => {
        const map = new Map<string, string>();
        accessibleClassOptions.forEach((c) => {
            const key = c.guardianId || c.guardianName;
            if (!map.has(key)) {
                map.set(key, c.guardianName);
            }
        });
        return Array.from(map.entries())
            .map(([key, name]) => ({ key, name }))
            .sort((a, b) => a.name.localeCompare(b.name, "id"));
    }, [accessibleClassOptions]);

    const filteredClassOptions = useMemo(() => {
        if (!isKurikulum || selectedWaliFilter === "ALL") return accessibleClassOptions;
        return accessibleClassOptions.filter(
            (c) => (c.guardianId || c.guardianName) === selectedWaliFilter
        );
    }, [isKurikulum, accessibleClassOptions, selectedWaliFilter]);

    // Auto-select class from filteredClassOptions
    useEffect(() => {
        if (filteredClassOptions.length === 0) {
            setSelectedClassName("");
            return;
        }
        if (!selectedClassName || !filteredClassOptions.some((c) => c.name === selectedClassName)) {
            setSelectedClassName(filteredClassOptions[0].name);
        }
    }, [filteredClassOptions, selectedClassName]);

    const activeClassInfo = useMemo(
        () => classOptions.find((c) => c.name === selectedClassName) || null,
        [classOptions, selectedClassName]
    );

    const activeSchoolInfo = useMemo(
        () => schoolInformations.find((i) => i.id_school_information === selectedSchoolInfoId) || null,
        [schoolInformations, selectedSchoolInfoId]
    );

    const teacherNameMap = useMemo(() => {
        const map = new Map<number, string>();
        teachers.forEach((t) => {
            if (t.code != null) {
                map.set(Number(t.code), t.name || `Guru #${t.code}`);
            }
        });
        return map;
    }, [teachers]);

    const activeRows = useMemo(() => {
        if (
            semester.toLowerCase().includes("genap") &&
            approvalData?.semesterSchedules?.Genap &&
            approvalData.semesterSchedules.Genap.length > 0
        ) {
            return approvalData.semesterSchedules.Genap;
        }
        return rows;
    }, [semester, approvalData?.semesterSchedules, rows]);

    // Group schedule slots per day for the selected class
    const daySlots = useMemo(() => {
        const slots: Record<DayName, Array<{ jp: string; mapel: string; guru: string }>> = {
            Senin: [],
            Selasa: [],
            Rabu: [],
            Kamis: [],
            Jumat: [],
            Sabtu: [],
        };
        if (!selectedClassName) return slots;

        activeRows.forEach((r) => {
            if (r.specialActivity) return;
            const d = r.day as DayName;
            if (!slots[d]) return;
            const jpStr = String(r.jp ?? "-");
            const cell = r.classCells?.[selectedClassName];
            let mapel = "";
            let guru = "";
            if (cell && (cell.subjectName || cell.teacherCode != null)) {
                mapel = cell.subjectName || "-";
                if (cell.teacherCode != null) {
                    guru = teacherNameMap.get(Number(cell.teacherCode)) || cell.teacherName || `Guru #${cell.teacherCode}`;
                } else {
                    guru = cell.teacherName || "-";
                }
            }
            slots[d].push({ jp: jpStr, mapel, guru });
        });
        return slots;
    }, [activeRows, selectedClassName, teacherNameMap]);

    const handleDownloadPdf = async () => {
        if (!selectedSchoolInfoId || !selectedClassName) {
            snackbar.warning("Silakan pilih Tahun Ajaran dan Kelas terlebih dahulu.");
            return;
        }
        setIsDownloading(true);
        try {
            const backendUrl = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
            const token = getCookie("access_token") || getCookie("accessToken");
            const res = await axios.get(
                `${backendUrl}/api/matrix-schedules/${selectedSchoolInfoId}/export-homeroom-pdf`,
                {
                    params: { class_name: selectedClassName, semester },
                    responseType: "blob",
                    withCredentials: true,
                    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
                }
            );
            const safeClass = selectedClassName.replace(/[/\s]+/g, "_");
            const safePeriode = (activeSchoolInfo?.periode || "2026-2027").replace(/[/\s]+/g, "-");
            const disposition = res.headers["content-disposition"] || "";
            const match = disposition.match(/filename="?([^"]+)"?/);
            const filename = match?.[1] || `Jadwal_Wali_Kelas_${safeClass}_${safePeriode}.pdf`;

            const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = blobUrl;
            link.setAttribute("download", filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(blobUrl);
            snackbar.success("Dokumen jadwal wali kelas berhasil diunduh!");
        } catch (err: any) {
            console.error(err);
            snackbar.error(
                err?.response?.data?.detail || "Gagal mengunduh PDF jadwal wali kelas. Pastikan jadwal sudah disimpan."
            );
        } finally {
            setIsDownloading(false);
        }
    };

    const now = new Date();
    const monthYearLabel = `${INDONESIAN_MONTHS[now.getMonth() + 1]} ${now.getFullYear()}`;
    const periodeLabel = (activeSchoolInfo?.periode || "2026/2027")
        .replace(/\b(ganjil|genap)\b/gi, "")
        .replace(/\s+/g, " ")
        .trim() || "2026/2027";
    const schoolNameLabel = (activeSchoolInfo?.name_school || "SMK XAVERIUS PALEMBANG").toUpperCase();
    const schoolAddressLabel =
        (activeSchoolInfo as any)?.address || "Jalan Betawi Raya No 1707 Sematang Borang Palembang";

    return (
        <Box>
            <DashboardHeader
                title="Jadwal Wali Kelas"
                subtitle="Pratinjau dan unduh jadwal pelajaran per kelas (pegangan wali kelas)"
                hideSchoolInfo
                breadcrumbs={[
                    { title: "Dashboard", path: "/dashboard" },
                    { title: "Jadwal", path: "/jadwal-pelajaran" },
                    { title: "Jadwal Wali Kelas", path: "/jadwal-wali-kelas" },
                ]}
            />

            {/* Filter & Action Toolbar */}
            <Paper
                elevation={0}
                sx={{
                    p: { xs: 2, sm: 2.5 },
                    mb: 3,
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: 1.5,
                            flex: "1 1 auto",
                            minWidth: 0,
                        }}
                    >
                        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 180 }, flex: { xs: "1 1 100%", sm: "0 1 auto" } }}>
                            <InputLabel>Tahun Ajaran</InputLabel>
                            <Select
                                label="Tahun Ajaran"
                                value={selectedSchoolInfoId || ""}
                                onChange={(e) => setSchoolInformationId(e.target.value)}
                            >
                                {schoolInformations.map((info) => (
                                    <MenuItem key={info.id_school_information} value={info.id_school_information}>
                                        TP {info.periode}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {isKurikulum && (
                            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 195 }, flex: { xs: "1 1 100%", sm: "0 1 auto" } }}>
                                <InputLabel>Wali Kelas</InputLabel>
                                <Select
                                    label="Wali Kelas"
                                    value={selectedWaliFilter}
                                    onChange={(e) => setSelectedWaliFilter(String(e.target.value))}
                                >
                                    <MenuItem value="ALL">Semua Wali Kelas</MenuItem>
                                    {waliOptions.map((w) => (
                                        <MenuItem key={w.key} value={w.key}>
                                            {w.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}

                        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 215 }, flex: { xs: "1 1 100%", sm: "0 1 auto" } }}>
                            <InputLabel>Kelas</InputLabel>
                            <Select
                                label="Kelas"
                                value={selectedClassName}
                                disabled={!isKurikulum && filteredClassOptions.length <= 1}
                                onChange={(e) => setSelectedClassName(String(e.target.value))}
                            >
                                {filteredClassOptions.map((c) => (
                                    <MenuItem key={c.name} value={c.name}>
                                        {c.name} — {c.guardianName}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 145 }, flex: { xs: "1 1 100%", sm: "0 1 auto" } }}>
                            <InputLabel>Semester</InputLabel>
                            <Select
                                label="Semester"
                                value={semester}
                                onChange={(e) => setSemester(e.target.value)}
                            >
                                <MenuItem value="1 (Ganjil)">1 (Ganjil)</MenuItem>
                                <MenuItem value="2 (Genap)">2 (Genap)</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={
                            isDownloading ? (
                                <CircularProgress size={16} color="inherit" />
                            ) : (
                                <DownloadIcon />
                            )
                        }
                        disabled={isDownloading || isLoadingDatabase || !selectedClassName}
                        onClick={handleDownloadPdf}
                        sx={{
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 700,
                            height: 40,
                            px: 2.5,
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                            width: { xs: "100%", sm: "auto" },
                        }}
                    >
                        {isDownloading ? "Mengunduh..." : "Unduh PDF"}
                    </Button>
                </Box>
            </Paper>

            {selectedClassName && (
                <VerifiedDriveUploadCard
                    title="Pengumpulan Berkas Disahkan (Jadwal Wali Kelas)"
                    subtitle={`Unggah link Google Drive berkas jadwal kelas ${selectedClassName} yang telah disahkan (Semester ${semester}).`}
                    savedUrl={approvalData?.homeroomSchedules?.[`${selectedClassName}__${semester}`]?.googleDriveUrl || ""}
                    savedNotes={approvalData?.homeroomSchedules?.[`${selectedClassName}__${semester}`]?.notes || ""}
                    updatedAt={approvalData?.homeroomSchedules?.[`${selectedClassName}__${semester}`]?.updatedAt}
                    updatedBy={approvalData?.homeroomSchedules?.[`${selectedClassName}__${semester}`]?.updatedBy}
                    onSave={(url, notes) =>
                        saveDocumentDriveLink(
                            "homeroomSchedules",
                            `${selectedClassName}__${semester}`,
                            url,
                            notes,
                            user?.full_name || activeClassInfo?.guardianName
                        )
                    }
                />
            )}

            {isLoadingDatabase ? (
                <Paper sx={{ p: 6, textAlign: "center", borderRadius: 3 }}>
                    <CircularProgress />
                    <Typography sx={{ mt: 2 }} color="text.secondary">
                        Memuat data jadwal...
                    </Typography>
                </Paper>
            ) : !selectedClassName ? (
                <Alert severity={isKurikulum ? "info" : "warning"} sx={{ borderRadius: 2 }}>
                    {isKurikulum
                        ? "Belum ada kelas yang memiliki Wali Kelas pada periode ini."
                        : "Anda tidak terdaftar sebagai Wali Kelas pada periode ini. Hanya Wali Kelas bersangkutan atau Kurikulum yang dapat melihat jadwal wali kelas."}
                </Alert>
            ) : (
                /* Preview Dokumen Template */
                <Paper
                    elevation={0}
                    sx={{
                        p: { xs: 2, md: 4 },
                        borderRadius: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        bgcolor: "#ffffff",
                        color: "#000000",
                        fontFamily: '"Times New Roman", Times, serif',
                        '& .MuiTypography-root': { fontFamily: '"Times New Roman", Times, serif' },
                        overflowX: "auto",
                    }}
                >
                    <Box sx={{ minWidth: 860, maxWidth: 1050, mx: "auto" }}>
                        {/* Header Dokumen */}
                        <Stack direction="row" spacing={3} alignItems="center" sx={{ pb: 1.5, borderBottom: "2px solid #000" }}>
                            <Box
                                component="img"
                                src={logoSMK}
                                alt="Logo Sekolah"
                                sx={{ width: 68, height: 68, objectFit: "contain" }}
                            />
                            <Box>
                                <Typography sx={{ fontWeight: 800, fontSize: "1.15rem", lineHeight: 1.25 }}>
                                    JADWAL PELAJARAN
                                </Typography>
                                <Typography sx={{ fontWeight: 800, fontSize: "1.05rem", lineHeight: 1.25 }}>
                                    {schoolNameLabel}
                                </Typography>
                                <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", lineHeight: 1.3 }}>
                                    SEMESTER {semester.toUpperCase()} TAHUN PELAJARAN {periodeLabel}
                                </Typography>
                                <Typography sx={{ fontSize: "0.78rem", color: "#333" }}>
                                    Alamat : {schoolAddressLabel}
                                </Typography>
                            </Box>
                        </Stack>

                        {/* Metadata */}
                        <Grid container spacing={2} sx={{ mt: 1.5, mb: 2.5, fontSize: "0.84rem" }}>
                            <Grid size={{ xs: 6 }}>
                                <Stack spacing={0.8}>
                                    <Stack direction="row" alignItems="center" spacing={1}>
                                        <Box sx={{ width: 95, fontWeight: 500 }}>Kelas</Box>
                                        <Box>:</Box>
                                        <Box sx={{ flex: 1, border: "1px solid #000", px: 1.2, py: 0.35, fontWeight: 700 }}>
                                            {activeClassInfo?.name || "-"}
                                        </Box>
                                    </Stack>
                                    <Stack direction="row" alignItems="center" spacing={1}>
                                        <Box sx={{ width: 95, fontWeight: 500 }}>Wali Kelas</Box>
                                        <Box>:</Box>
                                        <Box sx={{ flex: 1, border: "1px solid #000", px: 1.2, py: 0.35 }}>
                                            {activeClassInfo?.guardianName || "-"}
                                        </Box>
                                    </Stack>
                                </Stack>
                            </Grid>

                            <Grid size={{ xs: 6 }}>
                                <Stack spacing={0.8}>
                                    <Stack direction="row" alignItems="center" spacing={1}>
                                        <Box sx={{ width: 130, fontWeight: 500 }}>Semester</Box>
                                        <Box>:</Box>
                                        <Box sx={{ flex: 1, border: "1px solid #000", px: 1.2, py: 0.35 }}>
                                            {semester}
                                        </Box>
                                    </Stack>
                                    <Stack direction="row" alignItems="center" spacing={1}>
                                        <Box sx={{ width: 130, fontWeight: 500 }}>Tahun Pelajaran</Box>
                                        <Box>:</Box>
                                        <Box sx={{ flex: 1, border: "1px solid #000", px: 1.2, py: 0.35 }}>
                                            {periodeLabel}
                                        </Box>
                                    </Stack>
                                </Stack>
                            </Grid>
                        </Grid>

                        {/* 2-Column Day Tables */}
                        <Stack spacing={2.5}>
                            {DAY_PAIRS.map(([leftDay, rightDay]) => {
                                const leftRows = daySlots[leftDay];
                                const rightRows = daySlots[rightDay];
                                const minRows = Math.max(6, leftRows.length, rightRows.length);

                                const renderDayTable = (dayName: DayName, list: typeof leftRows) => {
                                    const padded = [...list];
                                    while (padded.length < minRows) {
                                        padded.push({ jp: String(padded.length + 1), mapel: "", guru: "" });
                                    }
                                    return (
                                        <Box
                                            component="table"
                                            sx={{
                                                width: "100%",
                                                borderCollapse: "collapse",
                                                border: "1px solid #000",
                                                fontSize: "0.78rem",
                                            }}
                                        >
                                            <thead>
                                                <tr>
                                                    <th
                                                        colSpan={3}
                                                        style={{
                                                            backgroundColor: DAY_HEADER_COLORS[dayName],
                                                            border: "1px solid #000",
                                                            padding: "5px 8px",
                                                            textAlign: "center",
                                                            fontWeight: 800,
                                                            letterSpacing: "0.5px",
                                                        }}
                                                    >
                                                        {dayName.toUpperCase()}
                                                    </th>
                                                </tr>
                                                <tr style={{ backgroundColor: "#F2F2F2" }}>
                                                    <th style={{ border: "1px solid #000", padding: "4px", width: 58, textAlign: "center" }}>
                                                        Jam Ke
                                                    </th>
                                                    <th style={{ border: "1px solid #000", padding: "4px 6px", width: 155, textAlign: "center" }}>
                                                        Mata Pelajaran
                                                    </th>
                                                    <th style={{ border: "1px solid #000", padding: "4px 6px", textAlign: "center" }}>
                                                        Guru Bidang Studi
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {padded.map((slot, idx) => (
                                                    <tr
                                                        key={idx}
                                                        style={{
                                                            backgroundColor: idx % 2 === 1 ? "#F8FAFC" : "#FFFFFF",
                                                        }}
                                                    >
                                                        <td style={{ border: "1px solid #000", padding: "3px 4px", textAlign: "center" }}>
                                                            {slot.jp}
                                                        </td>
                                                        <td style={{ border: "1px solid #000", padding: "3px 6px" }}>
                                                            {slot.mapel}
                                                        </td>
                                                        <td style={{ border: "1px solid #000", padding: "3px 6px" }}>
                                                            {slot.guru}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Box>
                                    );
                                };

                                return (
                                    <Grid container spacing={2.5} key={leftDay}>
                                        <Grid size={{ xs: 6 }}>{renderDayTable(leftDay, leftRows)}</Grid>
                                        <Grid size={{ xs: 6 }}>{renderDayTable(rightDay, rightRows)}</Grid>
                                    </Grid>
                                );
                            })}
                        </Stack>

                        {/* Footer Signature (Tanpa Cap / Tanda Tangan) */}
                        <Grid container spacing={2} sx={{ mt: 4, fontSize: "0.85rem" }}>
                            <Grid size={{ xs: 6 }} sx={{ pl: 8 }}>
                                <Typography sx={{ fontSize: "inherit" }}>Mengetahui,</Typography>
                                <Typography sx={{ fontSize: "inherit" }}>Kepala Sekolah</Typography>
                                <Box sx={{ height: 56 }} />
                                <Typography sx={{ fontSize: "inherit" }}>_______________________</Typography>
                            </Grid>
                            <Grid size={{ xs: 6 }} sx={{ pl: 8 }}>
                                <Typography sx={{ fontSize: "inherit" }}>Palembang, {monthYearLabel}</Typography>
                                <Typography sx={{ fontSize: "inherit" }}>Wali Kelas</Typography>
                                <Box sx={{ height: 56 }} />
                                <Typography sx={{ fontSize: "inherit", fontWeight: 600 }}>
                                    {activeClassInfo?.guardianName || "-"}
                                </Typography>
                            </Grid>
                        </Grid>
                    </Box>
                </Paper>
            )}
        </Box>
    );
};

export default JadwalWaliKelasPage;
