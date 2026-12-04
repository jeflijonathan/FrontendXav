import type { SortOptionType } from "@common/types";
import type { TableHeaderType } from "@components/Table/TableBody";
import type { LeaveLetterItem, LeaveLetterStatus } from "@api/dailyAttendance/model";

export const LEAVE_PAGE_SIZE = 10;

export const LEAVE_TABLE_HEADERS: TableHeaderType[] = [
    { label: "NIS", width: "100px" },
    { label: "Siswa", width: "180px" },
    { label: "Kelas", width: "110px" },
    { label: "Jenis Surat", width: "120px" },
    { label: "Tgl Pengajuan", width: "120px" },
    { label: "Rentang Tanggal Izin", width: "180px" },
    { label: "Alasan", width: "220px" },
    { label: "Status", width: "130px" },
];

export const LEAVE_SORT_OPTIONS: SortOptionType[] = [
    { label: "Tanggal Pengajuan", value: "submission_date" },
    { label: "Tanggal Mulai Izin", value: "start_date" },
    { label: "Nama Siswa", value: "student_name" },
    { label: "Status", value: "status" },
];

export const LEAVE_STATUS_CHIP_PROPS: Record<
    LeaveLetterStatus,
    { color: "warning" | "success" | "error" | "default" }
> = {
    Menunggu: { color: "warning" },
    Dikonfirmasi: { color: "success" },
    Ditolak: { color: "error" },
    Dibatalkan: { color: "default" },
};

export const resolveProofUrl = (rawUrl?: string | null): string | undefined => {
    if (!rawUrl || !rawUrl.trim()) return undefined;
    const trimmed = rawUrl.trim();
    if (
        trimmed.startsWith("http://") ||
        trimmed.startsWith("https://") ||
        trimmed.startsWith("blob:") ||
        trimmed.startsWith("data:")
    ) {
        return trimmed;
    }
    const backendUrl = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
    if (trimmed.startsWith("/api/")) {
        return `${backendUrl}${trimmed}`;
    }
    if (trimmed.startsWith("uploads/") || trimmed.startsWith("/uploads/")) {
        const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
        return `${backendUrl}${cleanPath}`;
    }
    return `${backendUrl}/api/upload/${trimmed}`;
};

export const filterAndSortLeaveLetters = (
    letters: LeaveLetterItem[],
    searchQuery: string,
    sortBy: string,
    sortDir: "asc" | "desc"
): LeaveLetterItem[] => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
        ? letters.filter((lv) => {
              const plainReason = (lv.reason || "").replace(/<[^>]+>/g, " ").toLowerCase();
              return (
                  lv.student_name.toLowerCase().includes(q) ||
                  lv.student_nis.toLowerCase().includes(q) ||
                  lv.class_name.toLowerCase().includes(q) ||
                  lv.letter_type_name.toLowerCase().includes(q) ||
                  plainReason.includes(q)
              );
          })
        : letters;

    return [...filtered].sort((a, b) => {
        const valA = String((a as any)[sortBy] || "");
        const valB = String((b as any)[sortBy] || "");
        const cmp = valA.localeCompare(valB);
        return sortDir === "asc" ? cmp : -cmp;
    });
};
