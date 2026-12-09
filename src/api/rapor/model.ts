export interface RaporStudentSimple {
    id: string;
    nis: string;
    nisn?: string | null;
    nama: string;
}

export interface RaporClassOption {
    id_class: string;
    name: string;
    kelas?: string | null;
    wali_kelas_name: string;
    wali_kelas_id: string;
    students: RaporStudentSimple[];
}

export interface RaporSubjectRow {
    id_subject: string;
    nama_mapel: string;
    kategori: string;
    nilai_uts: number | null;
    nilai_uas: number | null;
    sumatif_akhir: number | null;
    nilai_akhir: number | null;
    rata_rata_kelas: number | null;
    di_bawah_rata_rata: boolean;
    kelebihan: string;
    kekurangan: string;
}

export interface RaporExtraRow {
    nama_ekstra: string;
    keterangan: string;
}

export interface RaporAttendanceSummary {
    hadir: number;
    sakit: number;
    izin: number;
    alpa: number;
    total_hari: number;
    persentase_kehadiran: number;
}

export interface RaporDecisionInfo {
    rekomendasi: string;
    absen_kurang: boolean;
    mapel_bawah_rata_rata: number;
    mapel_kurang: boolean;
    alasan: string[];
    keputusan_manual?: string | null;
    catatan_wali_kelas?: string | null;
    google_drive_url?: string | null;
    drive_notes?: string | null;
    updated_by?: string | null;
    updated_at?: string | null;
}

export interface RaporSubjectGroup {
    letter: string;
    title: string;
    category_name: string;
    subjects: RaporSubjectRow[];
}

export interface StudentRaporResponse {
    school_name: string;
    school_address: string;
    periode: string;
    semester: "ganjil" | "genap";
    class_name: string;
    fase: string;
    wali_kelas_name: string;
    student: RaporStudentSimple;
    subject_groups: RaporSubjectGroup[];
    extracurriculars: RaporExtraRow[];
    attendance: RaporAttendanceSummary;
    decision: RaporDecisionInfo;
}

export interface RaporDecisionSaveRequest {
    id_school_information: string;
    id_class?: string | null;
    id_student: string;
    semester: "ganjil" | "genap";
    keputusan_manual?: string | null;
    catatan_wali_kelas?: string | null;
    google_drive_url?: string | null;
    drive_notes?: string | null;
}
