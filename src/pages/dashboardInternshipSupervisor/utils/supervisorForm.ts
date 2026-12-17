import type {
    CreateInternshipSupervisorRequest,
    InternshipSupervisorModel,
    UpdateInternshipSupervisorRequest,
} from "@api/internshipSupervisor/model";

export interface SupervisorFormState {
    nama_iduka: string;
    pembimbing_iduka: string;
    bidang_usaha: string;
    alamat: string;
    nomor_telepon: string;
    nama_pimpinan: string;
    id_guru: string;
    username: string;
    email: string;
    password: string;
    latitude: string;
    longitude: string;
    radius_meters: string;
    status: boolean;
}

export const EMPTY_SUPERVISOR_FORM: SupervisorFormState = {
    nama_iduka: "",
    pembimbing_iduka: "",
    bidang_usaha: "",
    alamat: "",
    nomor_telepon: "",
    nama_pimpinan: "",
    id_guru: "",
    username: "",
    email: "",
    password: "",
    latitude: "",
    longitude: "",
    radius_meters: "100",
    status: true,
};

export const mapSupervisorToFormState = (item: InternshipSupervisorModel): SupervisorFormState => ({
    nama_iduka: item.nama_iduka || "",
    pembimbing_iduka: item.pembimbing_iduka || item.nama_pembimbing_1 || "",
    bidang_usaha: item.bidang_usaha || "",
    alamat: item.alamat || "",
    nomor_telepon: item.nomor_telepon || "",
    nama_pimpinan: item.nama_pimpinan || "",
    id_guru: item.id_guru || "",
    username: item.username || "",
    email: item.email || "",
    password: "",
    latitude: item.latitude != null ? String(item.latitude) : "",
    longitude: item.longitude != null ? String(item.longitude) : "",
    radius_meters: item.radius_meters != null ? String(item.radius_meters) : "100",
    status: Boolean(item.status),
});

export const validateSupervisorForm = (form: SupervisorFormState, isEdit: boolean): string | null => {
    if (
        !form.nama_iduka.trim() ||
        !form.bidang_usaha.trim() ||
        !form.alamat.trim() ||
        !form.nomor_telepon.trim() ||
        !form.nama_pimpinan.trim() ||
        !form.username.trim()
    ) {
        return "Mohon lengkapi seluruh field wajib yang bertanda *.";
    }
    if (!isEdit && form.password.trim().length < 6) {
        return "Password wajib diisi minimal 6 karakter.";
    }
    if (isEdit && form.password.trim() && form.password.trim().length < 6) {
        return "Password baru minimal 6 karakter.";
    }
    return null;
};

export const buildCreateSupervisorPayload = (
    form: SupervisorFormState
): CreateInternshipSupervisorRequest => ({
    nama_iduka: form.nama_iduka.trim(),
    bidang_usaha: form.bidang_usaha.trim(),
    alamat: form.alamat.trim(),
    nomor_telepon: form.nomor_telepon.trim(),
    nama_pimpinan: form.nama_pimpinan.trim(),
    id_guru: form.id_guru.trim() || undefined,
    username: form.username.trim(),
    email: form.email.trim() || undefined,
    password: form.password.trim(),
    latitude: form.latitude.trim() ? parseFloat(form.latitude) : undefined,
    longitude: form.longitude.trim() ? parseFloat(form.longitude) : undefined,
    radius_meters: form.radius_meters.trim() ? parseInt(form.radius_meters, 10) : 100,
    status: form.status,
});

export const buildUpdateSupervisorPayload = (
    form: SupervisorFormState
): UpdateInternshipSupervisorRequest => ({
    nama_iduka: form.nama_iduka.trim(),
    bidang_usaha: form.bidang_usaha.trim(),
    alamat: form.alamat.trim(),
    nomor_telepon: form.nomor_telepon.trim(),
    nama_pimpinan: form.nama_pimpinan.trim(),
    id_guru: form.id_guru.trim() || "",
    username: form.username.trim(),
    email: form.email.trim(),
    password: form.password.trim() || undefined,
    latitude: form.latitude.trim() ? parseFloat(form.latitude) : undefined,
    longitude: form.longitude.trim() ? parseFloat(form.longitude) : undefined,
    radius_meters: form.radius_meters.trim() ? parseInt(form.radius_meters, 10) : 100,
    status: form.status,
});
