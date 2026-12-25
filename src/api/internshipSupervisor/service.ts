import { API } from "../index";
import type { FetchCallback } from "@common/types";
import type {
    ConfirmInternshipAttendanceRequest,
    CreateInternshipRegistrationRequest,
    CreateInternshipSupervisorRequest,
    CreateLogbookEntryRequest,
    InternshipAttendanceSheetResponse,
    InternshipGradeResponse,
    InternshipLogbookListResponse,
    InternshipMajorTpResponse,
    InternshipRegistrationModel,
    InternshipScheduleResponse,
    InternshipSupervisorModel,
    LogbookAttendanceCheckRequest,
    SaveFooterSignatureRequest,
    SaveInternshipAttendanceRequest,
    SaveInternshipGradesRequest,
    SaveInternshipMajorTpRequest,
    SaveInternshipScheduleRequest,
    UpdateInternshipRegistrationRequest,
    UpdateInternshipSupervisorRequest,
    UpdateWorkplaceLocationRequest,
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

    async getRegistrations(params?: {
        id_school_information?: string;
        search?: string;
    }): Promise<InternshipRegistrationModel[]> {
        const query: Record<string, string> = {};
        if (params?.id_school_information) query.id_school_information = params.id_school_information;
        if (params?.search) query.search = params.search;
        const res = await this.service.GET<InternshipRegistrationModel[]>(
            `${this.basePath}/registrations`,
            query
        );
        return Array.isArray(res?.data) ? res.data : [];
    }

    async createRegistration(
        payload: CreateInternshipRegistrationRequest
    ): Promise<InternshipRegistrationModel> {
        const res = await this.service.POST<InternshipRegistrationModel>(
            `${this.basePath}/registrations`,
            payload
        );
        return res.data;
    }

    async updateRegistration(
        id: string,
        payload: UpdateInternshipRegistrationRequest
    ): Promise<InternshipRegistrationModel> {
        const res = await this.service.PUT<InternshipRegistrationModel>(
            `${this.basePath}/registrations/${id}`,
            payload
        );
        return res.data;
    }

    async deleteRegistration(id: string): Promise<void> {
        await this.service.DELETE(`${this.basePath}/registrations/${id}`);
    }

    async getMyProfile(): Promise<InternshipSupervisorModel> {
        const res = await this.service.GET<InternshipSupervisorModel>(`${this.basePath}/me`);
        return res.data;
    }

    async updateMyProfile(
        payload: UpdateInternshipSupervisorRequest
    ): Promise<InternshipSupervisorModel> {
        const res = await this.service.PUT<InternshipSupervisorModel>(
            `${this.basePath}/me`,
            payload
        );
        return res.data;
    }

    async getSchedules(id_internship_supervisor: string): Promise<InternshipScheduleResponse> {
        const res = await this.service.GET<InternshipScheduleResponse>(
            `${this.basePath}/schedules`,
            { id_internship_supervisor }
        );
        return res.data;
    }

    async getMySchedule(): Promise<InternshipScheduleResponse> {
        const res = await this.service.GET<InternshipScheduleResponse>(
            `${this.basePath}/schedules/my`
        );
        return res.data;
    }

    async saveSchedules(
        payload: SaveInternshipScheduleRequest
    ): Promise<InternshipScheduleResponse> {
        const res = await this.service.PUT<InternshipScheduleResponse>(
            `${this.basePath}/schedules`,
            payload
        );
        return res.data;
    }

    async getAccessibleRegistrations(): Promise<InternshipRegistrationModel[]> {
        const res = await this.service.GET<InternshipRegistrationModel[]>(
            `${this.basePath}/attendances/registrations`
        );
        return Array.isArray(res?.data) ? res.data : [];
    }

    async getAttendanceSheet(
        id_registration: string
    ): Promise<InternshipAttendanceSheetResponse> {
        const res = await this.service.GET<InternshipAttendanceSheetResponse>(
            `${this.basePath}/attendances`,
            { id_registration }
        );
        return res.data;
    }

    async saveAttendance(
        payload: SaveInternshipAttendanceRequest
    ): Promise<InternshipAttendanceSheetResponse> {
        const res = await this.service.POST<InternshipAttendanceSheetResponse>(
            `${this.basePath}/attendances`,
            payload
        );
        return res.data;
    }

    async confirmAttendance(
        payload: ConfirmInternshipAttendanceRequest
    ): Promise<InternshipAttendanceSheetResponse> {
        const res = await this.service.POST<InternshipAttendanceSheetResponse>(
            `${this.basePath}/attendances/confirm`,
            payload
        );
        return res.data;
    }

    async saveFooterSignature(
        payload: SaveFooterSignatureRequest
    ): Promise<InternshipAttendanceSheetResponse> {
        const res = await this.service.POST<InternshipAttendanceSheetResponse>(
            `${this.basePath}/attendances/footer-signature`,
            payload
        );
        return res.data;
    }

    async exportAttendanceDocx(id_registration: string): Promise<void> {
        await this.service.DOWNLOADBLOB(
            `${this.basePath}/attendances/export-pdf`,
            { id_registration },
            undefined,
            "Presensi_PKL.pdf"
        );
    }

    async updateWorkplaceLocation(
        payload: UpdateWorkplaceLocationRequest
    ): Promise<InternshipSupervisorModel> {
        const res = await this.service.PUT<InternshipSupervisorModel>(
            `${this.basePath}/workplace-location`,
            payload
        );
        return res.data;
    }

    async getLogbooks(id_registration: string): Promise<InternshipLogbookListResponse> {
        const res = await this.service.GET<InternshipLogbookListResponse>(
            `${this.basePath}/logbooks`,
            { id_registration }
        );
        return res.data;
    }

    async exportLogbookPdf(id_registration: string): Promise<void> {
        await this.service.DOWNLOADBLOB(
            `${this.basePath}/logbooks/export-pdf`,
            { id_registration },
            undefined,
            "Jurnal_Kegiatan_PKL.pdf"
        );
    }

    async createLogbookEntry(
        payload: CreateLogbookEntryRequest
    ): Promise<InternshipLogbookListResponse> {
        const res = await this.service.POST<InternshipLogbookListResponse>(
            `${this.basePath}/logbooks`,
            payload
        );
        return res.data;
    }

    async updateLogbookDescription(
        logbookId: string,
        activity_description: string
    ): Promise<InternshipLogbookListResponse> {
        const res = await this.service.PATCH<InternshipLogbookListResponse>(
            `${this.basePath}/logbooks/${logbookId}/description`,
            { activity_description }
        );
        return res.data;
    }

    async checkLogbookAttendance(
        payload: LogbookAttendanceCheckRequest
    ): Promise<InternshipLogbookListResponse> {
        const res = await this.service.POST<InternshipLogbookListResponse>(
            `${this.basePath}/logbooks/check-attendance`,
            payload
        );
        return res.data;
    }

    async getGrades(id_registration: string): Promise<InternshipGradeResponse> {
        const res = await this.service.GET<InternshipGradeResponse>(
            `${this.basePath}/grades`,
            { id_registration }
        );
        return res.data;
    }

    async saveGrades(
        payload: SaveInternshipGradesRequest
    ): Promise<InternshipGradeResponse> {
        const res = await this.service.POST<InternshipGradeResponse>(
            `${this.basePath}/grades`,
            payload
        );
        return res.data;
    }

    async exportGradesDocx(id_registration: string): Promise<void> {
        await this.service.DOWNLOADBLOB(
            `${this.basePath}/grades/export-docx`,
            { id_registration },
            undefined,
            "Daftar_Nilai_PKL.docx"
        );
    }

    async exportRaporPklDocx(id_registration: string): Promise<void> {
        await this.service.DOWNLOADBLOB(
            `${this.basePath}/grades/export-rapor-docx`,
            { id_registration },
            undefined,
            "Rapor_PKL.docx"
        );
    }

    async getMajorTp(id_major: string): Promise<InternshipMajorTpResponse> {
        const res = await this.service.GET<InternshipMajorTpResponse>(
            `${this.basePath}/major-tp`,
            { id_major }
        );
        return res.data;
    }

    async saveMajorTp(
        payload: SaveInternshipMajorTpRequest
    ): Promise<InternshipMajorTpResponse> {
        const res = await this.service.POST<InternshipMajorTpResponse>(
            `${this.basePath}/major-tp`,
            payload
        );
        return res.data;
    }
}
