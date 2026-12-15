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
