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
import { useSchedulePermissions } from "./utils/permissions";
import { snackbar } from "@utils/snackbar";
import axios from "axios";
import { getCookie } from "@utils/cookie";
import logoSMK from "../../assets/logoSMK.png";
import { VerifiedDriveUploadCard } from "./components/VerifiedDriveUploadCard";
import type { DayName } from "./types";

const DAY_PAIRS: Array<[DayName, DayName]> = [
    ["Senin", "Kamis"],
    ["Selasa", "Jumat"],
    ["Rabu", "Sabtu"],
];

const INDONESIAN_MONTHS = [
    "", "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const JadwalGuruMengajarPage: React.FC = () => {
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
    const { canEditSchedule } = useSchedulePermissions();

    const [selectedTeacherCode, setSelectedTeacherCode] = useState<number | "">("");
    const [semester, setSemester] = useState<string>("1 (Ganjil)");
    const [isDownloading, setIsDownloading] = useState(false);

    useEffect(() => {
        loadScheduleFromDatabase();
    }, [loadScheduleFromDatabase]);

    const sortedTeachers = useMemo(() => {
        const map = new Map<number, typeof teachers[number]>();
        teachers.forEach((t) => {
            if (t.code != null && !map.has(t.code)) {
                map.set(t.code, t);
            }
        });
        return Array.from(map.values()).sort((a, b) => a.code - b.code);
    }, [teachers]);

    const isTeacherOnly = useMemo(() => {
        const r = (activeRole || "").toLowerCase().trim();
        return (r === "guru" || r === "teacher") && !canEditSchedule;
    }, [activeRole, canEditSchedule]);

    // Auto-select teacher when logged in as guru, or default to first teacher
    useEffect(() => {
        if (sortedTeachers.length === 0) return;
        if (isTeacherOnly) {
            const fullName = (user?.full_name || "").toLowerCase().trim();
            const matched = sortedTeachers.find(
                (t) =>
                    (t.name || "").toLowerCase().includes(fullName) ||
                    fullName.includes((t.name || "").toLowerCase())
            );
            if (matched) {
                setSelectedTeacherCode(matched.code);
                return;
            }
        }
        if (
            selectedTeacherCode === "" ||
            !sortedTeachers.some((t) => t.code === selectedTeacherCode)
        ) {
            setSelectedTeacherCode(sortedTeachers[0].code);
        }
    }, [sortedTeachers, isTeacherOnly, user?.full_name, selectedTeacherCode]);

    const activeTeacher = useMemo(
        () => sortedTeachers.find((t) => t.code === selectedTeacherCode) || null,
        [sortedTeachers, selectedTeacherCode]
    );

    const activeSchoolInfo = useMemo(
        () => schoolInformations.find((i) => i.id_school_information === selectedSchoolInfoId) || null,
        [schoolInformations, selectedSchoolInfoId]
    );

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

    // Hitung slot mengajar per hari untuk guru terpilih
    const { daySlots, dayCounts, totalJjm, activeDays } = useMemo(() => {
        const slots: Record<DayName, Array<{ jp: string; mapel: string; kelas: string }>> = {
            Senin: [],
            Selasa: [],
            Rabu: [],
            Kamis: [],
            Jumat: [],
            Sabtu: [],
        };
        const counts: Record<DayName, number> = {
            Senin: 0,
            Selasa: 0,
            Rabu: 0,
            Kamis: 0,
            Jumat: 0,
            Sabtu: 0,
        };
        if (selectedTeacherCode === "") {
            return { daySlots: slots, dayCounts: counts, totalJjm: 0, activeDays: 0 };
        }
        activeRows.forEach((r) => {
            if (r.specialActivity) return;
            const d = r.day as DayName;
            if (!slots[d]) return;
            const jpStr = String(r.jp ?? "-");
            let foundMapel = "";
            let foundKelas = "";
            Object.entries(r.classCells || {}).forEach(([cname, cell]) => {
                if (cell && Number(cell.teacherCode) === Number(selectedTeacherCode)) {
                    foundMapel = cell.subjectName || activeTeacher?.subjectName || "-";
                    foundKelas = cname;
                }
            });
            if (foundKelas) {
                counts[d] += 1;
            }
            slots[d].push({ jp: jpStr, mapel: foundMapel, kelas: foundKelas });
        });
        const jjm = Object.values(counts).reduce((a, b) => a + b, 0);
        const daysCnt = Object.values(counts).filter((v) => v > 0).length;
        return { daySlots: slots, dayCounts: counts, totalJjm: jjm, activeDays: daysCnt };
    }, [activeRows, selectedTeacherCode, activeTeacher]);

    const handleDownloadPdf = async () => {
        if (!selectedSchoolInfoId || selectedTeacherCode === "") {
            snackbar.error("Pilih Tahun Ajaran dan Guru terlebih dahulu.");
            return;
        }
        setIsDownloading(true);
        try {
            const backendUrl = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
            const token = getCookie("access_token") || getCookie("accessToken");
            const res = await axios.get(
                `${backendUrl}/api/matrix-schedules/${selectedSchoolInfoId}/export-teacher-pdf`,
                {
                    params: { teacher_code: selectedTeacherCode, semester },
                    responseType: "blob",
                    withCredentials: true,
                    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
                }
            );
            const safeName = (activeTeacher?.name || "Guru").replace(/[/\s]+/g, "_");
            const safePeriode = (activeSchoolInfo?.periode || "2026-2027").replace(/[/\s]+/g, "-");
            const blobUrl = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = blobUrl;
            link.download = `Jadwal_Mengajar_${safeName}_${safePeriode}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(blobUrl);
            snackbar.success("Jadwal mengajar guru berhasil diunduh.");
        } catch (err: any) {
            snackbar.error(err?.response?.data?.message || "Gagal mengunduh jadwal mengajar guru.");
        } finally {
            setIsDownloading(false);
        }
    };

    const now = new Date();
    const monthYearLabel = `${INDONESIAN_MONTHS[now.getMonth() + 1]} ${now.getFullYear()}`;
    const periodeText = (activeSchoolInfo?.periode || "2026/2027")
        .replace(/\b(ganjil|genap)\b/gi, "")
        .replace(/\s+/g, " ")
        .trim() || "2026/2027";
    const schoolName = activeSchoolInfo?.name_school || "SMK XAVERIUS PALEMBANG";

    return (
        <Box sx={{ p: { xs: 2, sm: 3 }, minHeight: "100vh" }}>
            <DashboardHeader
                title="Jadwal Guru Mengajar"
                description="Pratinjau & unduh Jadwal Pelajaran Pegangan Guru Lengkap sesuai periode yang dipilih."
            />

            {/* Toolbar Filter & Download */}
            <Paper variant="outlined" sx={{ p: 2, mb: 2.5, borderRadius: 2.5 }}>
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
                        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 185 }, flex: { xs: "1 1 100%", sm: "0 1 auto" } }}>
                            <InputLabel>Tahun Ajaran</InputLabel>
                            <Select
                                value={selectedSchoolInfoId || ""}
                                label="Tahun Ajaran"
                                onChange={(e) => setSchoolInformationId(e.target.value)}
                            >
                                {schoolInformations.map((si) => (
                                    <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                        {si.periode} {si.status ? "(Aktif)" : ""}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 220 }, flex: { xs: "1 1 100%", sm: "0 1 auto" } }} disabled={isTeacherOnly}>
                            <InputLabel>Nama Guru</InputLabel>
                            <Select
                                value={selectedTeacherCode}
                                label="Nama Guru"
                                onChange={(e) => setSelectedTeacherCode(Number(e.target.value))}
                            >
                                {sortedTeachers.map((t) => (
                                    <MenuItem key={t.code} value={t.code}>
                                        #{t.code} — {t.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 145 }, flex: { xs: "1 1 100%", sm: "0 1 auto" } }}>
                            <InputLabel>Semester</InputLabel>
                            <Select
                                value={semester}
                                label="Semester"
                                onChange={(e) => setSemester(e.target.value)}
                            >
                                <MenuItem value="1 (Ganjil)">1 (Ganjil)</MenuItem>
                                <MenuItem value="2 (Genap)">2 (Genap)</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    <Button
                        variant="contained"
                        disableElevation
                        disabled={isDownloading || isLoadingDatabase || selectedTeacherCode === ""}
                        startIcon={isDownloading ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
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

            {selectedTeacherCode !== "" && (
                <VerifiedDriveUploadCard
                    title="Pengumpulan Berkas Disahkan (Jadwal Guru Mengajar)"
                    subtitle={`Unggah link Google Drive berkas jadwal mengajar ${activeTeacher?.name || ""} yang telah disahkan (Semester ${semester}).`}
                    savedUrl={approvalData?.teacherSchedules?.[`${selectedTeacherCode}__${semester}`]?.googleDriveUrl || ""}
                    savedNotes={approvalData?.teacherSchedules?.[`${selectedTeacherCode}__${semester}`]?.notes || ""}
                    updatedAt={approvalData?.teacherSchedules?.[`${selectedTeacherCode}__${semester}`]?.updatedAt}
                    updatedBy={approvalData?.teacherSchedules?.[`${selectedTeacherCode}__${semester}`]?.updatedBy}
                    onSave={(url, notes) =>
                        saveDocumentDriveLink(
                            "teacherSchedules",
                            `${selectedTeacherCode}__${semester}`,
                            url,
                            notes,
                            user?.full_name || activeTeacher?.name
                        )
                    }
                />
            )}

            {rows.length === 0 ? (
                <Alert severity="info">
                    Belum ada data jadwal pelajaran yang tersimpan untuk periode ini.
                </Alert>
            ) : (
                /* Tampilan Dokumen Resmi (Sama Persis Seperti Template Gambar) */
                <Paper
                    variant="outlined"
                    sx={{
                        p: { xs: 2, md: 4 },
                        bgcolor: "#ffffff",
                        color: "#000000",
                        fontFamily: '"Times New Roman", Times, serif',
                        '& .MuiTypography-root': { fontFamily: '"Times New Roman", Times, serif' },
                        borderRadius: 2,
                        maxWidth: 1120,
                        mx: "auto",
                        overflowX: "auto",
                    }}
                >
                    {/* Header Surat */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2.5,
                            pb: 1.5,
                            mb: 2,
                            borderBottom: "2px solid #000",
                        }}
                    >
                        <img
                            src={logoSMK}
                            alt="Logo SMK"
                            style={{ width: 68, height: 68, objectFit: "contain" }}
                        />
                        <Box>
                            <Typography sx={{ fontWeight: 900, fontSize: "17px", lineHeight: 1.25 }}>
                                JADWAL PELAJARAN PEGANGAN GURU LENGKAP
                            </Typography>
                            <Typography sx={{ fontWeight: 900, fontSize: "16px", lineHeight: 1.25 }}>
                                {schoolName.toUpperCase()}
                            </Typography>
                            <Typography sx={{ fontWeight: 800, fontSize: "13px", lineHeight: 1.3 }}>
                                SEMESTER {semester.toUpperCase()} TAHUN PELAJARAN {periodeText}
                            </Typography>
                            <Typography sx={{ fontSize: "11.5px", color: "#333" }}>
                                Alamat : Jalan Betawi Raya No 1707 Sematang Borang Palembang
                            </Typography>
                        </Box>
                    </Box>

                    {/* Metadata Guru & Ringkasan Jam */}
                    <Grid container spacing={2} sx={{ mb: 2, fontSize: "14.5px" }}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Stack spacing={1}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <Box sx={{ width: 95, fontWeight: 400 }}>Nama Guru :</Box>
                                    <Box sx={{ flex: 1, border: "1px solid #000", px: 1, py: 0.4, fontWeight: 400 }}>
                                        {activeTeacher?.name || "-"}
                                    </Box>
                                </Box>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <Box sx={{ width: 95, fontWeight: 600 }}>J J M &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;:</Box>
                                        <Box sx={{ width: 90, border: "1px solid #000", px: 1, py: 0.3, textAlign: "center", fontWeight: 700 }}>
                                            {totalJjm} Jam
                                        </Box>
                                    </Box>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <Box sx={{ fontWeight: 600 }}>Hari :</Box>
                                        <Box sx={{ width: 80, border: "1px solid #000", px: 1, py: 0.3, textAlign: "center", fontWeight: 700 }}>
                                            {activeDays} Hari
                                        </Box>
                                    </Box>
                                </Box>
                            </Stack>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            <Stack spacing={1}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <Box sx={{ width: 130, fontWeight: 600 }}>Semester &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;:</Box>
                                    <Box sx={{ flex: 1, border: "1px solid #000", px: 1, py: 0.4 }}>
                                        {semester}
                                    </Box>
                                </Box>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <Box sx={{ width: 130, fontWeight: 600 }}>Tahun Pelajaran :</Box>
                                    <Box sx={{ flex: 1, border: "1px solid #000", px: 1, py: 0.4 }}>
                                        {periodeText}
                                    </Box>
                                </Box>
                            </Stack>
                        </Grid>
                    </Grid>

                    {/* Ringkasan Jam per Hari */}
                    <Grid container spacing={2} sx={{ mb: 2.5, fontSize: "12.5px" }}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Stack spacing={0.5} sx={{ pl: { md: 10 } }}>
                                {(["Senin", "Selasa", "Rabu"] as DayName[]).map((d) => (
                                    <Box key={d} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <Box sx={{ width: 65 }}>{d}</Box>
                                        <Box sx={{ width: 85, border: "1px solid #000", textAlign: "center", py: 0.2 }}>
                                            {dayCounts[d]} Jam
                                        </Box>
                                    </Box>
                                ))}
                            </Stack>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Stack spacing={0.5} sx={{ pl: { md: 10 } }}>
                                {(["Kamis", "Jumat", "Sabtu"] as DayName[]).map((d) => (
                                    <Box key={d} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <Box sx={{ width: 65 }}>{d}</Box>
                                        <Box sx={{ width: 85, border: "1px solid #000", textAlign: "center", py: 0.2 }}>
                                            {dayCounts[d]} Jam
                                        </Box>
                                    </Box>
                                ))}
                            </Stack>
                        </Grid>
                    </Grid>

                    {/* Grid 2 Kolom Hari (Senin-Rabu | Kamis-Sabtu) */}
                    <Stack spacing={2}>
                        {DAY_PAIRS.map(([leftDay, rightDay]) => {
                            const leftRows = daySlots[leftDay];
                            const rightRows = daySlots[rightDay];
                            const minRows = Math.max(6, leftRows.length, rightRows.length);

                            const renderDayTable = (dayName: DayName, list: typeof leftRows) => {
                                const padded = [...list];
                                while (padded.length < minRows) {
                                    padded.push({ jp: String(padded.length + 1), mapel: "", kelas: "" });
                                }
                                return (
                                    <table
                                        style={{
                                            width: "100%",
                                            borderCollapse: "collapse",
                                            fontSize: "12px",
                                        }}
                                    >
                                        <tbody>
                                            <tr>
                                                <td
                                                    rowSpan={padded.length + 1}
                                                    style={{
                                                        width: 34,
                                                        border: "1px solid #000",
                                                        backgroundColor: "#dce6f1",
                                                        textAlign: "center",
                                                        verticalAlign: "middle",
                                                        fontWeight: 800,
                                                        writingMode: "vertical-rl",
                                                        transform: "rotate(180deg)",
                                                        letterSpacing: 2,
                                                        padding: "4px 2px",
                                                    }}
                                                >
                                                    {dayName.toUpperCase()}
                                                </td>
                                                <th style={{ width: 38, border: "1px solid #000", backgroundColor: "#f2f2f2", padding: "4px" }}>
                                                    Jam
                                                </th>
                                                <th style={{ border: "1px solid #000", backgroundColor: "#f2f2f2", padding: "4px" }}>
                                                    Mata Pelajaran
                                                </th>
                                                <th style={{ width: 92, border: "1px solid #000", backgroundColor: "#f2f2f2", padding: "4px" }}>
                                                    Kelas
                                                </th>
                                            </tr>
                                            {padded.map((item, i) => (
                                                <tr
                                                    key={`${dayName}-${i}`}
                                                    style={{
                                                        backgroundColor: i % 2 === 1 ? "#e8eff7" : "#ffffff",
                                                    }}
                                                >
                                                    <td style={{ border: "1px solid #000", textAlign: "center", padding: "3px 4px" }}>
                                                        {item.jp}
                                                    </td>
                                                    <td style={{ border: "1px solid #000", padding: "3px 6px" }}>
                                                        {item.mapel}
                                                    </td>
                                                    <td style={{ border: "1px solid #000", textAlign: "center", padding: "3px 4px" }}>
                                                        {item.kelas}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                );
                            };

                            return (
                                <Grid container spacing={2} key={`${leftDay}-${rightDay}`}>
                                    <Grid size={{ xs: 12, md: 6 }}>{renderDayTable(leftDay, leftRows)}</Grid>
                                    <Grid size={{ xs: 12, md: 6 }}>{renderDayTable(rightDay, rightRows)}</Grid>
                                </Grid>
                            );
                        })}
                    </Stack>

                    {/* Blok Tanda Tangan Kosong */}
                    <Grid container spacing={2} sx={{ mt: 4, fontSize: "13px" }}>
                        <Grid size={{ xs: 6 }} sx={{ textAlign: "center" }}>
                            <Typography sx={{ fontSize: "13px" }}>Mengetahui,</Typography>
                            <Typography sx={{ fontSize: "13px", mb: 7 }}>Kepala Sekolah</Typography>
                            <Typography sx={{ fontSize: "13px", fontWeight: 700 }}>
                                __________________________
                            </Typography>
                        </Grid>
                        <Grid size={{ xs: 6 }} sx={{ textAlign: "center" }}>
                            <Typography sx={{ fontSize: "13px" }}>Palembang, {monthYearLabel}</Typography>
                            <Typography sx={{ fontSize: "13px", mb: 7 }}>Guru Mata Pelajaran</Typography>
                            <Typography sx={{ fontSize: "13px", fontWeight: 700 }}>
                                {activeTeacher?.name || "-"}
                            </Typography>
                        </Grid>
                    </Grid>
                </Paper>
            )}
        </Box>
    );
};

export default JadwalGuruMengajarPage;
