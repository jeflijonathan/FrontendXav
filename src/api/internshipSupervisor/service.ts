import { API } from "../index";
import type { FetchCallback } from "@common/types";
import type {
    CreateInternshipSupervisorRequest,
    InternshipSupervisorModel,
    UpdateInternshipSupervisorRequest,
} from "./model";

export default class InternshipSupervisorService {
    basePath = "/internship-supervisors";
    service = new API();

    async getAll(
        callback: FetchCallback<{ data: InternshipSupervisorModel[]; pagination: any }>,
        params?: { page?: number; limit?: number; value?: string }
    ) {
        try {
            const res = await this.service.GET<any>(`${this.basePath}/`, params);
            if (res.status === "SUCCESS" || res.status_code === 200) {
                const payload = res.data || {};
                callback.onSuccess({
                    data: Array.isArray(payload.data) ? payload.data : [],
                    pagination: payload.pagination || {},
                });
            } else {
                callback.onError({ message: res.message || "Gagal memuat data pembimbing PKL" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal memuat data pembimbing PKL" });
        }
        callback.onFullfilled?.();
    }

    async create(
        data: CreateInternshipSupervisorRequest,
        callback: FetchCallback<InternshipSupervisorModel>
    ) {
        try {
            const res = await this.service.POST<InternshipSupervisorModel>(`${this.basePath}/`, data);
            if (res.status === "SUCCESS" || res.status_code === 201 || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal membuat akun pembimbing PKL" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal membuat akun pembimbing PKL" });
        }
        callback.onFullfilled?.();
    }

    async update(
        id: string,
        data: UpdateInternshipSupervisorRequest,
        callback: FetchCallback<InternshipSupervisorModel>
    ) {
        try {
            const res = await this.service.PUT<InternshipSupervisorModel>(`${this.basePath}/${id}`, data);
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal memperbarui data pembimbing PKL" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal memperbarui data pembimbing PKL" });
        }
        callback.onFullfilled?.();
    }

    async delete(id: string, callback: FetchCallback<any>) {
        try {
            const res = await this.service.DELETE<any>(`${this.basePath}/${id}`);
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal menghapus data pembimbing PKL" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal menghapus data pembimbing PKL" });
        }
        callback.onFullfilled?.();
    }
}
