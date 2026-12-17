import type { InternshipAttendanceRowModel } from "@api/internshipSupervisor/model";

export const STATUS_OPTIONS = [
    { value: "", label: "- (Belum Diisi)" },
    { value: "HADIR", label: "Kerja (Hadir)" },
    { value: "LIBUR", label: "Libur" },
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
                ket_tidak_hadir: value === "LIBUR" ? "" : r.ket_tidak_hadir,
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
}): string | null {
    if (!params.date) {
        return "Tanggal kehadiran wajib diisi.";
    }
    if (params.status === "HADIR" && (!params.jamDatang || !params.jamPulang)) {
        return "Untuk status Kerja (Hadir), Jam Datang dan Jam Pulang wajib diisi.";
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
