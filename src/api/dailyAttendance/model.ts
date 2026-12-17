export type DailyAttendanceStatus = 'HADIR' | 'SAKIT' | 'IZIN' | 'ALPA';

export interface DailyClassItem {
    id_class: string;
    name: string;
}

export interface DailyAbsentStudentItem {
    id_student: string;
    name: string;
    status: 'SAKIT' | 'IZIN' | 'ALPA';
    notes: string;
}

export interface DailyMeetingItem {
    pertemuan_ke: number;
    date: string;
    day: string;
    semester: string;
    is_recorded: boolean;
    recorded_count: number;
    total_students: number;
    hadir_count: number;
    sakit_count: number;
    izin_count: number;
    alpa_count: number;
    is_nihil: boolean;
    absent_students: DailyAbsentStudentItem[];
    last_updated_by?: string | null;
}

export interface DailyMeetingsResponse {
    has_calendar: boolean;
    periode: string;
    is_piket_or_staff: boolean;
    is_pengurus_kelas: boolean;
    classes: DailyClassItem[];
    selected_class_id?: string | null;
    meetings: DailyMeetingItem[];
}

export interface DailyConfirmedLeaveInfo {
    id_leave_letter: string;
    letter_type_name: string;
    attendance_status: 'IZIN' | 'SAKIT' | string;
    start_date: string;
    end_date: string;
    proof_file_url?: string | null;
    verified_by_name?: string | null;
}

export interface DailyStudentSheetItem {
    id_student: string;
    nis: string;
    nisn?: string | null;
    name: string;
    gender?: string | null;
    profile_url?: string | null;
    status: DailyAttendanceStatus;
    notes?: string;
    attendance_id?: string | null;
    leave_letter?: DailyConfirmedLeaveInfo | null;
}

export interface DailySheetResponse {
    is_holiday: boolean;
    holiday_reason?: string | null;
    date: string;
    day: string;
    is_recorded?: boolean;
    recorded_by_name?: string | null;
    updated_by_name?: string | null;
    students: DailyStudentSheetItem[];
    recap: {
        HADIR: number;
        SAKIT: number;
        IZIN: number;
        ALPA: number;
        TOTAL: number;
    };
}

export interface BatchSaveDailyAttendancePayload {
    id_school_information: string;
    id_class: string;
    date: string;
    day: string;
    semester?: string;
    attendances: Array<{
        id_student: string;
        status: DailyAttendanceStatus;
        notes?: string;
    }>;
}

export interface DailyLedgerRow {
    no: number;
    id_student: string;
    nis: string;
    name: string;
    gender: string;
    days: Record<string, DailyAttendanceStatus | null>;
    sakit: number;
    izin: number;
    alpa: number;
    total_absent: number;
    ket: string;
}

export interface DailyMonthlyLedgerResponse {
    year: number;
    month: number;
    days_in_month: number;
    effective_days: number[];
    rows: DailyLedgerRow[];
}

export interface DailyOverallRecapMonth {
    key: string; // YYYY-MM
    year: number;
    month: number;
    label: string;
    effective_days: number;
}

export interface DailyOverallRecapMeeting {
    pertemuan_ke: number;
    date: string;
    month_key: string;
    date_label: string;
}

export interface DailyOverallRecapDayEntry {
    status: DailyAttendanceStatus;
    notes?: string;
}

export interface DailyOverallRecapRow {
    no: number;
    id_student: string;
    nis: string;
    name: string;
    gender: string;
    days: Record<string, DailyOverallRecapDayEntry>;
    hadir: number;
    sakit: number;
    izin: number;
    alpa: number;
    total_absent: number;
    total_recorded: number;
    attendance_pct: number | null;
}

export interface DailyOverallRecapResponse {
    semester: string;
    months: DailyOverallRecapMonth[];
    meetings: DailyOverallRecapMeeting[];
    total_effective_days: number;
    rows: DailyOverallRecapRow[];
}

export interface KesiswaanDashboardMonthlyItem {
    key: string;
    label: string;
    short_label: string;
    hadir: number;
    izin: number;
    sakit: number;
    alpa: number;
    jumlah_absen: number;
}

export interface KesiswaanDashboardStudentItem {
    no: number;
    id_student: string;
    nis: string;
    nisn: string;
    name: string;
    class_name: string;
    gender: string;
    hadir: number;
    izin: number;
    sakit: number;
    alpa: number;
    total_absent: number;
    attendance_pct: number | null;
}

export interface KesiswaanDashboardResponse {
    periode: string;
    semester: string;
    is_wali_kelas_only: boolean;
    can_view_all_classes: boolean;
    classes: DailyClassItem[];
    selected_class_id: string;
    summary: {
        total_students: number;
        total_hadir: number;
        total_izin: number;
        total_sakit: number;
        total_alpa: number;
        total_absent: number;
        attendance_pct: number | null;
    };
    monthly_recap: KesiswaanDashboardMonthlyItem[];
    student_recap: KesiswaanDashboardStudentItem[];
}

export type LeaveLetterStatus = 'Menunggu' | 'Dikonfirmasi' | 'Ditolak' | 'Dibatalkan';

export interface LetterTypeItem {
    id_letter_type: string;
    name: string;
    attendance_status: 'IZIN' | 'SAKIT' | 'HADIR';
    is_active: boolean;
    created_by_name?: string | null;
}

export interface LeaveFormStudentOption {
    id_student: string;
    nis: string;
    name: string;
}

export interface LeaveFormClassOption {
    id_class: string;
    name: string;
    students: LeaveFormStudentOption[];
}

export interface LeaveFormContextResponse {
    today: string;
    is_siswa: boolean;
    is_pengurus_kelas: boolean;
    is_guru_piket: boolean;
    is_wali_kelas: boolean;
    is_guru_mapel: boolean;
    can_submit: boolean;
    can_verify: boolean;
    can_manage_types: boolean;
    detected_student?: LeaveFormStudentOption | null;
    detected_class?: { id_class: string; name: string } | null;
    classes: LeaveFormClassOption[];
}

export interface LeaveLetterItem {
    id_leave_letter: string;
    id_school_information: string;
    id_class: string;
    class_name: string;
    id_student: string;
    student_nis: string;
    student_name: string;
    id_letter_type: string;
    letter_type_name: string;
    attendance_status: 'IZIN' | 'SAKIT' | string;
    submission_date: string;
    start_date: string;
    end_date: string;
    reason: string;
    proof_file_id?: string | null;
    proof_file_url?: string | null;
    status: LeaveLetterStatus;
    rejection_reason?: string | null;
    submitted_by?: string | null;
    submitted_by_name?: string | null;
    submitted_by_role?: string | null;
    verified_by?: string | null;
    verified_by_name?: string | null;
    verified_at?: string | null;
    is_active_today: boolean;
}

export interface CreateLeaveLetterPayload {
    id_school_information: string;
    id_class?: string;
    id_student?: string;
    id_letter_type: string;
    start_date: string;
    end_date: string;
    reason: string;
    proof_file_id?: string;
    proof_file_url?: string;
}

export interface PublicAttendanceCheckResponse {
    student: {
        name: string;
        nisn: string;
        nik_masked?: string | null;
        class_name: string;
        school_name: string;
        periode: string;
    };
    summary: {
        hadir: number;
        izin: number;
        sakit: number;
        alpa: number;
        total_absent: number;
        total_recorded: number;
        attendance_pct: number | null;
    };
    evaluation: {
        status_category: "GOOD" | "WARNING" | "CRITICAL" | "NO_DATA";
        status_label: string;
        threshold_pct: number;
        is_below_threshold: boolean;
        recommendation_title: string;
        recommendation_message: string;
        action_items: string[];
    };
    recent_records: Array<{
        date: string;
        day: string;
        status: string;
        notes: string;
    }>;
}

export type CounselingFollowUpStatus =
    | "Perlu Penanganan"
    | "Dalam Konseling"
    | "Pemanggilan Orang Tua"
    | "Selesai";

export interface CounselingFollowUpModel {
    id: string;
    id_student: string;
    id_school_information: string;
    attendance_pct?: number | null;
    problem_note: string;
    action_plan: string;
    follow_up_status: CounselingFollowUpStatus | string;
    counselor_id?: string | null;
    counselor_name?: string;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface CounselingAttendanceSourceSummary {
    hadir: number;
    sakit: number;
    izin: number;
    alpa: number;
    total_recorded: number;
    attendance_pct: number | null;
}

export interface CounselingGuruSubjectItem extends CounselingAttendanceSourceSummary {
    subject_name: string;
    teacher_name: string;
}

export interface CounselingLeaveLetterItem {
    id: string;
    id_student: string;
    student_name: string;
    nis: string;
    class_name: string;
    letter_type_name: string;
    attendance_status: string;
    start_date: string;
    end_date: string;
    reason: string;
    status: string;
    rejection_reason: string;
    proof_file_url: string;
    submitted_by_name: string;
    verified_by_name: string;
    created_at?: string | null;
}

export interface CounselingStudentItem {
    no: number;
    id_student: string;
    nis: string;
    name: string;
    class_name: string;
    hadir: number;
    izin: number;
    sakit: number;
    alpa: number;
    total_absent: number;
    total_recorded: number;
    attendance_pct: number | null;
    effective_min_pct?: number;
    buku_induk_summary?: CounselingAttendanceSourceSummary;
    guru_summary?: CounselingAttendanceSourceSummary;
    guru_subjects?: CounselingGuruSubjectItem[];
    latest_status: string;
    latest_problem_note: string;
    latest_action_plan: string;
    latest_updated_at?: string | null;
    follow_ups: CounselingFollowUpModel[];
    leave_letters?: CounselingLeaveLetterItem[];
}

export interface CounselingSubjectRecordItem {
    id_student: string;
    nis: string;
    name: string;
    class_name: string;
    subject_name: string;
    teacher_name: string;
    hadir: number;
    sakit: number;
    izin: number;
    alpa: number;
    total_recorded: number;
    attendance_pct: number | null;
    latest_status: string;
    latest_problem_note: string;
    latest_action_plan: string;
    follow_ups: CounselingFollowUpModel[];
    leave_letters?: CounselingLeaveLetterItem[];
    student_ref: CounselingStudentItem;
}

export interface CounselingDashboardResponse {
    periode: string;
    semester: string;
    classes: { id_class: string; name: string }[];
    selected_class_id: string;
    total_monitored: number;
    status_counts: Record<string, number>;
    students: CounselingStudentItem[];
    buku_induk_students?: CounselingStudentItem[];
    subject_records?: CounselingSubjectRecordItem[];
    leave_letters?: CounselingLeaveLetterItem[];
}

export interface CreateCounselingFollowUpPayload {
    id_student: string;
    id_school_information: string;
    attendance_pct?: number | null;
    problem_note: string;
    action_plan: string;
    follow_up_status: string;
}

export interface UpdateCounselingFollowUpPayload {
    problem_note?: string;
    action_plan?: string;
    follow_up_status?: string;
}

export interface UpdateLeaveLetterPayload {
    id_letter_type?: string;
    start_date?: string;
    end_date?: string;
    reason?: string;
    status?: LeaveLetterStatus;
    rejection_reason?: string;
    proof_file_id?: string;
    proof_file_url?: string;
}

export interface PublicAttendanceCheckResponse {
    student: {
        name: string;
        nisn: string;
        nik_masked?: string | null;
        class_name: string;
        school_name: string;
        periode: string;
    };
    summary: {
        hadir: number;
        izin: number;
        sakit: number;
        alpa: number;
        total_absent: number;
        total_recorded: number;
        attendance_pct: number | null;
    };
    evaluation: {
        status_category: "GOOD" | "WARNING" | "CRITICAL" | "NO_DATA";
        status_label: string;
        threshold_pct: number;
        is_below_threshold: boolean;
        recommendation_title: string;
        recommendation_message: string;
        action_items: string[];
    };
    recent_records: Array<{
        date: string;
        day: string;
        status: string;
        notes: string;
    }>;
}

export type CounselingFollowUpStatus =
    | "Perlu Penanganan"
    | "Dalam Konseling"
    | "Pemanggilan Orang Tua"
    | "Selesai";

export interface CounselingFollowUpModel {
    id: string;
    id_student: string;
    id_school_information: string;
    attendance_pct?: number | null;
    problem_note: string;
    action_plan: string;
    follow_up_status: CounselingFollowUpStatus | string;
    counselor_id?: string | null;
    counselor_name?: string;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface CounselingAttendanceSourceSummary {
    hadir: number;
    sakit: number;
    izin: number;
    alpa: number;
    total_recorded: number;
    attendance_pct: number | null;
}

export interface CounselingGuruSubjectItem extends CounselingAttendanceSourceSummary {
    subject_name: string;
    teacher_name: string;
}

export interface CounselingLeaveLetterItem {
    id: string;
    id_student: string;
    student_name: string;
    nis: string;
    class_name: string;
    letter_type_name: string;
    attendance_status: string;
    start_date: string;
    end_date: string;
    reason: string;
    status: string;
    rejection_reason: string;
    proof_file_url: string;
    submitted_by_name: string;
    verified_by_name: string;
    created_at?: string | null;
}

export interface CounselingStudentItem {
    no: number;
    id_student: string;
    nis: string;
    name: string;
    class_name: string;
    hadir: number;
    izin: number;
    sakit: number;
    alpa: number;
    total_absent: number;
    total_recorded: number;
    attendance_pct: number | null;
    effective_min_pct?: number;
    buku_induk_summary?: CounselingAttendanceSourceSummary;
    guru_summary?: CounselingAttendanceSourceSummary;
    guru_subjects?: CounselingGuruSubjectItem[];
    latest_status: string;
    latest_problem_note: string;
    latest_action_plan: string;
    latest_updated_at?: string | null;
    follow_ups: CounselingFollowUpModel[];
    leave_letters?: CounselingLeaveLetterItem[];
}

export interface CounselingSubjectRecordItem {
    id_student: string;
    nis: string;
    name: string;
    class_name: string;
    subject_name: string;
    teacher_name: string;
    hadir: number;
    sakit: number;
    izin: number;
    alpa: number;
    total_recorded: number;
    attendance_pct: number | null;
    latest_status: string;
    latest_problem_note: string;
    latest_action_plan: string;
    follow_ups: CounselingFollowUpModel[];
    leave_letters?: CounselingLeaveLetterItem[];
    student_ref: CounselingStudentItem;
}

export interface CounselingDashboardResponse {
    periode: string;
    semester: string;
    classes: { id_class: string; name: string }[];
    selected_class_id: string;
    total_monitored: number;
    status_counts: Record<string, number>;
    students: CounselingStudentItem[];
    buku_induk_students?: CounselingStudentItem[];
    subject_records?: CounselingSubjectRecordItem[];
    leave_letters?: CounselingLeaveLetterItem[];
}

export interface CreateCounselingFollowUpPayload {
    id_student: string;
    id_school_information: string;
    attendance_pct?: number | null;
    problem_note: string;
    action_plan: string;
    follow_up_status: string;
}

export interface UpdateCounselingFollowUpPayload {
    problem_note?: string;
    action_plan?: string;
    follow_up_status?: string;
}
