export interface LinkedStudentModel {
    id: string;
    nis: string;
    nisn?: string | null;
    first_name: string;
    last_name?: string | null;
}

export interface ParentAccountResponseModel {
    id: string;
    user_id: string;
    username: string;
    name: string;
    email?: string | null;
    phone_number?: string | null;
    nik?: string | null;
    occupation?: string | null;
    income?: string | null;
    students: LinkedStudentModel[];
    created_at?: string | null;
    updated_at?: string | null;
}

export interface CreateParentAccountRequestModel {
    username: string;
    password: string;
    name: string;
    email?: string;
    phone_number?: string;
    nik?: string;
    occupation?: string;
    income?: string;
    student_ids: string[];
}

export interface UpdateParentAccountRequestModel {
    username?: string;
    password?: string;
    name?: string;
    email?: string;
    phone_number?: string;
    nik?: string;
    occupation?: string;
    income?: string;
    student_ids?: string[];
}

export interface ParentChildSummaryModel {
    id: string;
    nis: string;
    nisn?: string | null;
    name: string;
    class_name: string;
    attendance_summary: {
        hadir: number;
        sakit: number;
        izin: number;
        alpa: number;
        total: number;
        percentage: number;
    };
}

export interface ParentMeProfileModel {
    id: string;
    user_id: string;
    username: string;
    name: string;
    email?: string | null;
    phone_number?: string | null;
    nik?: string | null;
    occupation?: string | null;
    income?: string | null;
    children: ParentChildSummaryModel[];
}

export interface UpdateMyParentProfileRequest {
    name?: string;
    email?: string;
    phone_number?: string;
    occupation?: string;
    income?: string;
    password?: string;
}
