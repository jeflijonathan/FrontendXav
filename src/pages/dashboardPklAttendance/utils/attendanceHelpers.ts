import type { InternshipAttendanceRowModel } from "@api/internshipSupervisor/model";

export const STATUS_OPTIONS = [
    { value: "", label: "- (Belum Diisi)" },
    { value: "HADIR", label: "Kerja (Hadir)" },
    { value: "LIBUR", label: "Libur / Liburan" },
    { value: "SAKIT", label: "Sakit" },
    { value: "IZIN", label: "Izin" },
    { value: "ALPA", label: "Alpa" },
];

export function getNowHHMM(): string {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
}

export function getTodayIso(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function isPastDate(dateStr?: string | null): boolean {
    if (!dateStr) return false;
    return dateStr < getTodayIso();
}

export function isNonWorkingStatus(status?: string | null): boolean {
    return status === "LIBUR" || status === "SAKIT" || status === "IZIN" || status === "ALPA";
}

export function filterRecordedRows(
    rows: InternshipAttendanceRowModel[] | undefined | null
): InternshipAttendanceRowModel[] {
    return (rows || []).filter((r) =>
        Boolean(
            r.jam_datang ||
                r.jam_pulang ||
                r.status ||
                r.ket_tidak_hadir ||
                r.paraf_signature ||
                r.is_confirmed
        )
    );
}

export function applyRowFieldChange(
    rows: InternshipAttendanceRowModel[],
    dateStr: string,
    field: "jam_datang" | "jam_pulang" | "status" | "ket_tidak_hadir",
    value: string
): InternshipAttendanceRowModel[] {
    return rows.map((r) => {
        if (r.date !== dateStr) return r;
        if (field === "status" && isNonWorkingStatus(value)) {
            return {
                ...r,
                status: value,
                jam_datang: "",
                jam_pulang: "",
            };
        }
        return { ...r, [field]: value };
    });
}

export function validateAddAttendanceInput(params: {
    date: string;
    status: string;
    jamDatang: string;
    jamPulang: string;
    ket?: string;
    suratIzin?: string;
    isStudent?: boolean;
    isCheckoutStep?: boolean;
}): string | null {
    if (!params.date) {
        return "Tanggal kehadiran wajib diisi.";
    }
    if (params.isStudent && isPastDate(params.date)) {
        return "Tanggal sudah lewat. Penginputan kehadiran untuk tanggal yang sudah lewat hanya dapat dilakukan oleh Pembimbing PKL atau Pembimbing IDUKA.";
    }
    if (params.status === "LIBUR" && !params.ket?.trim()) {
        return "Keterangan alasan libur wajib diisi.";
    }
    if (params.status === "IZIN" && !params.suratIzin) {
        return "Surat izin wajib diupload untuk status Izin.";
    }
    if (params.status === "HADIR" && !params.isStudent) {
        if (params.isCheckoutStep) {
            if (!params.jamPulang) {
                return "Jam Pulang wajib diisi untuk Absen Pulang.";
            }
        } else if (!params.jamDatang) {
            return "Untuk status Kerja (Hadir), minimal Jam Datang wajib diisi.";
        }
    }
    return null;
}

export function getEmptyRegistrationsMessage(currentRole: string): string {
    if (currentRole === "siswa" || currentRole === "student") {
        return "Anda belum terdaftar pada kegiatan PKL. Hubungi Kurikulum / Guru Pembimbing untuk pendaftaran.";
    }
    if (currentRole === "pembimbing_iduka" || currentRole === "pembimbing_pkl") {
        return "Belum ada siswa yang didaftarkan ke tempat PKL Anda. Silakan minta Admin / Kurikulum / Guru Pembimbing mendaftarkan peserta melalui menu PKL → Registrasi.";
    }
    return "Belum ada data registrasi peserta PKL. Silakan daftarkan peserta terlebih dahulu melalui menu PKL → Registrasi.";
}
