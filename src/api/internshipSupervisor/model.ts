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
    pembimbing_iduka: string;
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
