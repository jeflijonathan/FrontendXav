export interface InternshipSupervisorModel {
    id: string;
    username: string;
    email?: string | null;
    nama_iduka: string;
    pembimbing_iduka?: string | null;
    bidang_usaha: string;
    alamat: string;
    nomor_telepon: string;
    nama_pimpinan: string;
    id_guru?: string | null;
    guru_pembimbing_name?: string | null;
    nama_pembimbing_1?: string | null;
    nama_pembimbing_2?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    radius_meters?: number | null;
    status: boolean;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface CreateInternshipSupervisorRequest {
    username: string;
    email?: string;
    password: string;
    nama_iduka: string;
    pembimbing_iduka?: string;
    bidang_usaha: string;
    alamat: string;
    nomor_telepon: string;
    nama_pimpinan: string;
    id_guru?: string;
    nama_pembimbing_1?: string;
    nama_pembimbing_2?: string;
    latitude?: number;
    longitude?: number;
    radius_meters?: number;
    status: boolean;
}

export interface UpdateInternshipSupervisorRequest {
    username?: string;
    email?: string;
    password?: string;
    nama_iduka?: string;
    pembimbing_iduka?: string;
    bidang_usaha?: string;
    alamat?: string;
    nomor_telepon?: string;
    nama_pimpinan?: string;
    id_guru?: string | null;
    nama_pembimbing_1?: string;
    nama_pembimbing_2?: string;
    latitude?: number;
    longitude?: number;
    radius_meters?: number;
    status?: boolean;
}

export interface InternshipRegistrationModel {
    id: string;
    id_student: string;
    id_internship_supervisor: string;
    id_school_information: string;
    periode: string;
    start_date: string;
    end_date: string;
    pembimbing_iduka?: string | null;
    id_guru?: string | null;
    guru_pembimbing_name?: string | null;
    status: string;
    notes?: string;
    student?: {
        id: string;
        nis: string;
        nisn: string;
        nik?: string | null;
        name: string;
        gender?: string | null;
        birth_place?: string | null;
        birth_date?: string | null;
        blood_type?: string | null;
        phone_number?: string | null;
        address?: string | null;
        class_name: string;
    } | null;
    supervisor?: {
        id: string;
        nama_iduka: string;
        pembimbing_iduka?: string | null;
        bidang_usaha: string;
        alamat: string;
        nomor_telepon: string;
        nama_pimpinan: string;
        guru_pembimbing_name?: string | null;
    } | null;
    created_at?: string | null;
}

export interface CreateInternshipRegistrationRequest {
    id_student: string;
    id_internship_supervisor: string;
    id_school_information: string;
    start_date: string;
    end_date: string;
    pembimbing_iduka?: string;
    id_guru?: string;
    status?: string;
    notes?: string;
}

export interface UpdateInternshipRegistrationRequest {
    id_internship_supervisor?: string;
    start_date?: string;
    end_date?: string;
    pembimbing_iduka?: string;
    id_guru?: string | null;
    status?: string;
    notes?: string;
}

export interface InternshipScheduleDayModel {
    id?: string | null;
    day_of_week: string;
    day_order: number;
    is_holiday: boolean;
    jam_masuk: string;
    jam_istirahat: string;
    jam_pulang: string;
}

export interface InternshipScheduleResponse {
    id_internship_supervisor: string;
    nama_iduka: string;
    pembimbing_iduka?: string | null;
    bidang_usaha?: string | null;
    alamat?: string | null;
    days: InternshipScheduleDayModel[];
}

export interface SaveInternshipScheduleRequest {
    id_internship_supervisor: string;
    days: {
        day_of_week: string;
        is_holiday: boolean;
        jam_masuk?: string;
        jam_istirahat?: string;
        jam_pulang?: string;
    }[];
}

export interface InternshipAttendanceRowModel {
    hari_ke: number;
    date: string;
    day_name: string;
    date_label: string;
    scheduled_masuk: string;
    scheduled_pulang: string;
    jam_datang: string;
    jam_pulang: string;
    status: string;
    ket_tidak_hadir: string;
    surat_izin?: string;
    surat_izin_filename?: string;
    paraf_signature: string;
    is_confirmed: boolean;
    confirmed_by: string;
}

export interface InternshipAttendanceSheetResponse {
    id_registration: string;
    id_internship_supervisor?: string;
    nama_peserta: string;
    nis: string;
    kelas: string;
    tempat_pkl: string;
    nama_pembimbing_iduka: string;
    nama_guru_pembimbing: string;
    start_date: string;
    end_date: string;
    today_date?: string;
    today_day_name?: string;
    today_is_holiday?: boolean;
    today_scheduled_masuk?: string;
    today_scheduled_pulang?: string;
    workplace_latitude?: number | null;
    workplace_longitude?: number | null;
    radius_meters?: number;
    footer_paraf_signature: string;
    rows: InternshipAttendanceRowModel[];
}

export interface SaveInternshipAttendanceRequest {
    id_registration: string;
    attendance_date: string;
    jam_datang?: string;
    jam_pulang?: string;
    status: string;
    ket_tidak_hadir?: string;
    surat_izin?: string;
    surat_izin_filename?: string;
    latitude?: number;
    longitude?: number;
    face_image_base64?: string;
    liveness_image_base64?: string;
    liveness_challenge?: string;
}

export interface ConfirmInternshipAttendanceRequest {
    id_registration: string;
    attendance_date: string;
    paraf_signature: string;
    is_confirmed?: boolean;
}

export interface SaveFooterSignatureRequest {
    id_registration: string;
    footer_paraf_signature: string;
}

export type LogbookStatus = "Kerja" | "Libur";

export interface InternshipLogbookEntryModel {
    id: string;
    id_registration: string;
    entry_date: string;
    attendance_status: LogbookStatus;
    activity_description: string;
    checkin_at?: string | null;
    checkin_lat?: number | null;
    checkin_lng?: number | null;
    checkin_distance_m?: number | null;
    checkin_photo?: string;
    checkin_face_score?: number | null;
    checkout_at?: string | null;
    checkout_lat?: number | null;
    checkout_lng?: number | null;
    checkout_distance_m?: number | null;
    checkout_photo?: string;
    checkout_face_score?: number | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface InternshipLogbookAttendanceDateModel {
    date: string;
    jam_datang: string;
    jam_pulang: string;
    status: string;
}

export interface InternshipLogbookListResponse {
    id_registration: string;
    id_internship_supervisor: string;
    nama_peserta: string;
    kelas: string;
    tempat_pkl: string;
    workplace_latitude?: number | null;
    workplace_longitude?: number | null;
    radius_meters: number;
    attendance_dates?: InternshipLogbookAttendanceDateModel[];
    entries: InternshipLogbookEntryModel[];
}

export interface UpdateWorkplaceLocationRequest {
    id_internship_supervisor: string;
    latitude: number;
    longitude: number;
    radius_meters: number;
}

export interface CreateLogbookEntryRequest {
    id_registration: string;
    entry_date: string;
    attendance_status: LogbookStatus;
    activity_description?: string;
}

export interface LogbookAttendanceCheckRequest {
    id_registration: string;
    entry_date: string;
    action: "checkin" | "checkout";
    latitude: number;
    longitude: number;
    face_image_base64: string;
    liveness_image_base64: string;
    liveness_challenge?: string;
    activity_description?: string;
}

export interface InternshipGradeSubItemModel {
    id: string;
    code: string;
    title: string;
    ketercapaian?: string;
    score?: number | null;
    sub_items?: InternshipGradeSubItemModel[];
}

export interface InternshipGradeTpItemModel {
    id: string;
    code: string;
    title: string;
    ketercapaian?: string;
    score?: number | null;
    description?: string;
    sub_items: InternshipGradeSubItemModel[];
}

export interface InternshipGradeResponse {
    id_registration: string;
    nama_peserta: string;
    nis: string;
    nisn?: string | null;
    kelas: string;
    major_name?: string;
    periode: string;
    start_date?: string;
    end_date?: string;
    tempat_pkl: string;
    nama_pembimbing_iduka: string;
    nama_guru_pembimbing: string;
    kepala_sekolah?: {
        name: string;
        niy?: string;
    };
    project_title?: string;
    notes?: string;
    items: InternshipGradeTpItemModel[];
    final_score?: number | null;
    attendance_summary: {
        sakit: number;
        izin: number;
        alpa: number;
    };
    updated_by?: string;
}

export interface SaveInternshipGradesRequest {
    id_registration: string;
    project_title?: string;
    notes?: string;
    items: InternshipGradeTpItemModel[];
}

export interface InternshipMajorTpResponse {
    id_major: string;
    major_name: string;
    items: InternshipGradeTpItemModel[];
    updated_by?: string;
}

export interface SaveInternshipMajorTpRequest {
    id_major: string;
    items: InternshipGradeTpItemModel[];
}
