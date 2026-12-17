export interface LivenessChallengeOption {
    key: string;
    instruction: string;
}

export const LIVENESS_CHALLENGES: LivenessChallengeOption[] = [
    { key: "TOLEH_KIRI", instruction: "Tolehkan wajah sedikit ke KIRI lalu ambil foto ke-2" },
    { key: "TOLEH_KANAN", instruction: "Tolehkan wajah sedikit ke KANAN lalu ambil foto ke-2" },
    { key: "SENYUM", instruction: "Kedipkan mata atau tersenyum lalu ambil foto ke-2" },
];

export function haversineMeters(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {
    const R = 6371000;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getTodayIso(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export function formatLogbookTime(iso?: string | null): string {
    if (!iso) return "-";
    try {
        return new Date(iso).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
        });
    } catch {
        return iso;
    }
}

export function formatLogbookDate(iso: string): string {
    try {
        return new Date(iso).toLocaleDateString("id-ID", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    } catch {
        return iso;
    }
}

export function validateLocationInput(
    latInput: string,
    lngInput: string,
    radiusInput: string
): { error?: string; lat?: number; lng?: number; radius?: number } {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    const radius = parseInt(radiusInput, 10);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
        return { error: "Latitude dan Longitude harus berupa angka yang valid." };
    }
    if (Number.isNaN(radius) || radius < 10 || radius > 5000) {
        return { error: "Radius toleransi harus antara 10 hingga 5000 meter." };
    }
    return { lat, lng, radius };
}

export function getEmptyLogbookRegMessage(isStudent: boolean): string {
    return isStudent
        ? "Anda belum terdaftar pada kegiatan PKL. Hubungi Kurikulum / Guru Pembimbing untuk pendaftaran."
        : "Belum ada data registrasi peserta PKL yang tersedia untuk akun Anda.";
}
