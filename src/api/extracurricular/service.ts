import { API } from "../index";
import type { FetchCallback } from "@common/types";
import type {
    ExtracurricularCreateRequest,
    ExtracurricularParticipantModel,
    ExtracurricularPredikat,
    ExtracurricularResponseModel,
    ExtracurricularTpModel,
    ExtracurricularUpdateRequest,
    MyExtracurricularModel,
} from "./model";

export default class ExtracurricularService {
    basePath = "/extracurriculars";
    service = new API();

    async getAll(
        callback: FetchCallback<ExtracurricularResponseModel[]>,
        params?: Record<string, any>
    ) {
        try {
            const res = await this.service.GET<ExtracurricularResponseModel[]>(
                `${this.basePath}/`,
                params
            );
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(Array.isArray(res.data) ? res.data : []);
            } else {
                callback.onError({ message: res.message || "Gagal memuat data ekstrakurikuler" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal memuat data ekstrakurikuler" });
        }
        callback.onFullfilled?.();
    }

    async getMyExtracurriculars(callback: FetchCallback<MyExtracurricularModel[]>) {
        try {
            const res = await this.service.GET<MyExtracurricularModel[]>(`${this.basePath}/my`);
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(Array.isArray(res.data) ? res.data : []);
            } else {
                callback.onError({ message: res.message || "Gagal memuat ekstrakurikuler saya" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal memuat ekstrakurikuler saya" });
        }
        callback.onFullfilled?.();
    }

    async create(
        payload: ExtracurricularCreateRequest,
        callback: FetchCallback<ExtracurricularResponseModel>
    ) {
        try {
            const res = await this.service.POST<ExtracurricularResponseModel>(
                `${this.basePath}/`,
                payload
            );
            if (res.status === "SUCCESS" || res.status_code === 201 || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal menambah ekstrakurikuler" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal menambah ekstrakurikuler" });
        }
        callback.onFullfilled?.();
    }

    async update(
        id: string,
        payload: ExtracurricularUpdateRequest,
        callback: FetchCallback<ExtracurricularResponseModel>
    ) {
        try {
            const res = await this.service.PUT<ExtracurricularResponseModel>(
                `${this.basePath}/${id}`,
                payload
            );
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal memperbarui ekstrakurikuler" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal memperbarui ekstrakurikuler" });
        }
        callback.onFullfilled?.();
    }

    async remove(id: string, callback: FetchCallback<any>) {
        try {
            const res = await this.service.DELETE<any>(`${this.basePath}/${id}`);
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal menghapus ekstrakurikuler" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal menghapus ekstrakurikuler" });
        }
        callback.onFullfilled?.();
    }

    async registerSelf(id: string, callback: FetchCallback<ExtracurricularResponseModel>) {
        try {
            const res = await this.service.POST<ExtracurricularResponseModel>(
                `${this.basePath}/${id}/register`,
                {}
            );
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal mendaftar ekstrakurikuler" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal mendaftar ekstrakurikuler" });
        }
        callback.onFullfilled?.();
    }

    async getParticipants(
        id: string,
        callback: FetchCallback<ExtracurricularParticipantModel[]>
    ) {
        try {
            const res = await this.service.GET<ExtracurricularParticipantModel[]>(
                `${this.basePath}/${id}/participants`
            );
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(Array.isArray(res.data) ? res.data : []);
            } else {
                callback.onError({ message: res.message || "Gagal memuat peserta" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal memuat peserta" });
        }
        callback.onFullfilled?.();
    }

    async addParticipants(
        id: string,
        studentIds: string[],
        callback: FetchCallback<{ added: number }>
    ) {
        try {
            const res = await this.service.POST<{ added: number }>(
                `${this.basePath}/${id}/participants`,
                { student_ids: studentIds }
            );
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal menambahkan peserta" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal menambahkan peserta" });
        }
        callback.onFullfilled?.();
    }

    async removeParticipant(
        id: string,
        participantId: string,
        callback: FetchCallback<any>
    ) {
        try {
            const res = await this.service.DELETE<any>(
                `${this.basePath}/${id}/participants/${participantId}`
            );
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal mengeluarkan peserta" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal mengeluarkan peserta" });
        }
        callback.onFullfilled?.();
    }

    async getTps(id: string, callback: FetchCallback<ExtracurricularTpModel[]>) {
        try {
            const res = await this.service.GET<ExtracurricularTpModel[]>(
                `${this.basePath}/${id}/tps`
            );
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(Array.isArray(res.data) ? res.data : []);
            } else {
                callback.onError({ message: res.message || "Gagal memuat tujuan pembelajaran" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal memuat tujuan pembelajaran" });
        }
        callback.onFullfilled?.();
    }

    async createTp(
        id: string,
        deskripsi_tp: string,
        callback: FetchCallback<ExtracurricularTpModel>
    ) {
        try {
            const res = await this.service.POST<ExtracurricularTpModel>(
                `${this.basePath}/${id}/tps`,
                { deskripsi_tp }
            );
            if (res.status === "SUCCESS" || res.status_code === 201 || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal menambah tujuan pembelajaran" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal menambah tujuan pembelajaran" });
        }
        callback.onFullfilled?.();
    }

    async updateTp(
        id: string,
        tpId: string,
        deskripsi_tp: string,
        callback: FetchCallback<ExtracurricularTpModel>
    ) {
        try {
            const res = await this.service.PUT<ExtracurricularTpModel>(
                `${this.basePath}/${id}/tps/${tpId}`,
                { deskripsi_tp }
            );
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal memperbarui tujuan pembelajaran" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal memperbarui tujuan pembelajaran" });
        }
        callback.onFullfilled?.();
    }

    async deleteTp(id: string, tpId: string, callback: FetchCallback<any>) {
        try {
            const res = await this.service.DELETE<any>(`${this.basePath}/${id}/tps/${tpId}`);
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal menghapus tujuan pembelajaran" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal menghapus tujuan pembelajaran" });
        }
        callback.onFullfilled?.();
    }

    async saveBulkGrades(
        id: string,
        grades: Array<{
            id_participant: string;
            id_tp: string;
            predikat: ExtracurricularPredikat;
        }>,
        callback: FetchCallback<{ saved: number }>
    ) {
        try {
            const res = await this.service.POST<{ saved: number }>(
                `${this.basePath}/${id}/grades/bulk`,
                { grades }
            );
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal menyimpan nilai" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal menyimpan nilai" });
        }
        callback.onFullfilled?.();
    }

    async getAttendanceMeetings(id: string) {
        const res = await this.service.GET<any>(`${this.basePath}/${id}/attendance/meetings`);
        return res.data;
    }

    async getAttendanceSheet(id: string, meetingDate: string) {
        const res = await this.service.GET<any>(`${this.basePath}/${id}/attendance/sheet`, {
            meeting_date: meetingDate,
        });
        return res.data;
    }

    async saveAttendanceBatch(
        id: string,
        payload: {
            meeting_date: string;
            meeting_number: number;
            day?: string;
            time_range?: string;
            agenda?: string;
            attendances: Array<{ id_student: string; status: string; notes?: string }>;
        }
    ) {
        const res = await this.service.POST<any>(`${this.basePath}/${id}/attendance/batch`, payload);
        return res.data;
    }

    async updateAttendanceSessionStatus(
        id: string,
        payload: {
            meeting_date: string;
            meeting_number: number;
            is_open: boolean;
            close_at?: string | null;
        }
    ) {
        const res = await this.service.PUT<any>(`${this.basePath}/${id}/attendance/session-status`, payload);
        return res.data;
    }

    async getMyAttendance() {
        const res = await this.service.GET<any>(`${this.basePath}/my-attendance`);
        if (res.data && Array.isArray(res.data.matrix)) {
            return res.data;
        }
        return {
            matrix: [],
            records: Array.isArray(res.data) ? res.data : [],
        };
    }

    async exportBukuKemajuan(id: string) {
        return await this.service.DOWNLOADBLOB(`${this.basePath}/${id}/attendance/export-buku-kemajuan`);
    }

    async exportKehadiranPdf(id: string) {
        return await this.service.DOWNLOADBLOB(`${this.basePath}/${id}/attendance/export-kehadiran`);
    }

    async exportGradesExcel(id: string) {
        return await this.service.DOWNLOADBLOB(`${this.basePath}/${id}/grades/export-excel`);
    }

    async scanAttendance(
        id: string,
        payload: {
            meeting_date: string;
            meeting_number: number;
            day?: string;
            time_range?: string;
            barcode: string;
            face_image_base64?: string;
            latitude?: number;
            longitude?: number;
            use_face_verification?: boolean;
            use_geolocation?: boolean;
        }
    ) {
        const res = await this.service.POST<any>(`${this.basePath}/${id}/attendance/scan`, payload);
        return res.data;
    }
}
