export type ExtracurricularSemester = "ganjil" | "genap";
export type ExtracurricularStatus = "aktif" | "nonaktif";
export type ExtracurricularPredikat = "amat_baik" | "baik" | "cukup_baik";

export interface ExtracurricularCoachModel {
    id_employee: string;
    name: string;
    niy?: string | null;
}

export interface ExtracurricularResponseModel {
    id_extracurricular: string;
    nama_ekstra: string;
    id_category_extra: string;
    category_extra_name: string;
    id_school_information: string;
    periode: string;
    semester: ExtracurricularSemester;
    kuota: number | null;
    jumlah_peserta: number;
    sisa_kuota: number | null;
    deskripsi?: string | null;
    status: ExtracurricularStatus;
    jadwal: string;
    coaches: ExtracurricularCoachModel[];
    is_registered?: boolean;
    my_status?: "aktif" | "keluar" | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface ExtracurricularCreateRequest {
    nama_ekstra: string;
    id_category_extra: string;
    id_school_information: string;
    semester: ExtracurricularSemester;
    kuota?: number | null;
    deskripsi?: string | null;
    status: ExtracurricularStatus;
    coach_ids: string[];
}

export interface ExtracurricularUpdateRequest {
    nama_ekstra?: string;
    id_category_extra?: string;
    id_school_information?: string;
    semester?: ExtracurricularSemester;
    kuota?: number | null;
    clear_kuota?: boolean;
    deskripsi?: string | null;
    status?: ExtracurricularStatus;
    coach_ids?: string[];
}

export interface ExtracurricularGradeDetail {
    id_grade?: string;
    id_tp: string;
    deskripsi_tp: string;
    predikat: ExtracurricularPredikat;
    deskripsi: string;
}

export interface ExtracurricularParticipantModel {
    id_participant: string;
    id_student: string;
    nis: string;
    nama_siswa: string;
    kelas: string;
    didaftarkan_oleh: "siswa" | "guru" | "waka_kurikulum";
    status: "aktif" | "keluar";
    tanggal_daftar?: string | null;
    tanggal_keluar?: string | null;
    grade?: ExtracurricularGradeDetail | null;
}

export interface ExtracurricularTpModel {
    id_tp: string;
    id_extracurricular: string;
    deskripsi_tp: string;
    created_at?: string | null;
}

export interface MyExtracurricularModel {
    id_participant: string;
    id_extracurricular: string;
    nama_ekstra: string;
    category_extra_name: string;
    periode: string;
    semester: ExtracurricularSemester;
    jadwal: string;
    coaches: string[];
    status_peserta: "aktif" | "keluar";
    tanggal_daftar?: string | null;
    grade?: {
        predikat: ExtracurricularPredikat;
        predikat_label: string;
        deskripsi: string;
        deskripsi_tp?: string | null;
    } | null;
}

export interface ExtraAttendanceMeetingItem {
    pertemuan_ke: number;
    date: string;
    day: string;
    time_range: string;
    jp: string;
    semester: string;
    is_recorded: boolean;
    recorded_count: number;
    hadir_count: number;
    total_participants: number;
    is_open?: boolean;
    raw_is_open?: boolean;
    close_at?: string | null;
    closed_reason?: string | null;
    agenda?: string | null;
}

export interface ExtraAttendanceMeetingsResponse {
    id_extracurricular: string;
    nama_ekstra: string;
    category_name: string;
    semester: string;
    has_schedule_slots: boolean;
    schedule_slots: Array<{ day: string; time_range: string; jp: string }>;
    total_participants: number;
    meetings: ExtraAttendanceMeetingItem[];
}

export interface ExtraAttendanceStudentItem {
    no: number;
    id_participant: string;
    id_student: string;
    nis: string;
    nisn: string;
    name: string;
    class_name: string;
    profile_url?: string | null;
    status: "HADIR" | "SAKIT" | "IZIN" | "ALPA" | "BELUM_DICATAT";
    notes: string;
    verification_method?: string | null;
}

export interface ExtraAttendanceSheetResponse {
    id_extracurricular: string;
    meeting_date: string;
    total_participants: number;
    is_open?: boolean;
    raw_is_open?: boolean;
    close_at?: string | null;
    closed_reason?: string | null;
    agenda?: string | null;
    students: ExtraAttendanceStudentItem[];
}

export interface MyExtraAttendanceItem {
    id_attendance: string;
    id_extracurricular: string;
    nama_ekstra: string;
    periode: string;
    semester: string;
    meeting_number: number;
    meeting_date: string;
    day: string;
    time_range: string;
    status: "HADIR" | "SAKIT" | "IZIN" | "ALPA";
    notes: string;
    verification_method: string;
    agenda: string;
}

export interface MyExtraAttendanceMeetingCell {
    pertemuan_ke: number;
    date: string;
    day: string;
    time_range: string;
    status: "HADIR" | "SAKIT" | "IZIN" | "ALPA" | null;
    agenda: string;
    notes: string;
    verification_method?: string | null;
    is_open: boolean;
}

export interface MyExtraAttendanceMatrixItem {
    id_extracurricular: string;
    nama_ekstra: string;
    coaches: string;
    jp: string;
    total_meetings: number;
    recorded_count: number;
    hadir_count: number;
    tidak_hadir_count: number;
    attendance_percentage: number;
    meetings: MyExtraAttendanceMeetingCell[];
}

export interface MyExtraAttendanceResponse {
    matrix: MyExtraAttendanceMatrixItem[];
    records: MyExtraAttendanceItem[];
}
