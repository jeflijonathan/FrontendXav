import axios from "axios";
import { getCookie } from "@utils/cookie";
import { API } from "../index";
import type {
    BatchSaveDailyAttendancePayload,
    CounselingDashboardResponse,
    CounselingFollowUpModel,
    CreateCounselingFollowUpPayload,
    CreateLeaveLetterPayload,
    DailyMeetingsResponse,
    DailyMonthlyLedgerResponse,
    DailyOverallRecapResponse,
    DailySheetResponse,
    KesiswaanDashboardResponse,
    LeaveFormContextResponse,
    LeaveLetterItem,
    LetterTypeItem,
    PublicAttendanceCheckResponse,
    UpdateCounselingFollowUpPayload,
    UpdateLeaveLetterPayload,
} from "./model";

export class DailyAttendanceService {
    basePath = "/daily-attendance";
    service = new API();

    async getMeetings(
        idSchoolInformation: string,
        idClass?: string
    ): Promise<DailyMeetingsResponse> {
        const params: Record<string, string> = { id_school_information: idSchoolInformation };
        if (idClass) params.id_class = idClass;
        const res = await this.service.GET<DailyMeetingsResponse>(
            `${this.basePath}/meetings`,
            params
        );
        return res.data;
    }

    async getDailySheet(
        idSchoolInformation: string,
        idClass: string,
        date: string
    ): Promise<DailySheetResponse> {
        const res = await this.service.GET<DailySheetResponse>(
            `${this.basePath}/sheet`,
            {
                id_school_information: idSchoolInformation,
                id_class: idClass,
                date,
            }
        );
        return res.data;
    }

    async saveBatch(
        payload: BatchSaveDailyAttendancePayload
    ): Promise<{ saved_count: number; date: string; updated_by_name: string }> {
        const res = await this.service.POST<{
            saved_count: number;
            date: string;
            updated_by_name: string;
        }>(`${this.basePath}/batch`, payload);
        return res.data;
    }

    async getMonthlyLedger(
        idSchoolInformation: string,
        idClass: string,
        year: number,
        month: number
    ): Promise<DailyMonthlyLedgerResponse> {
        const res = await this.service.GET<DailyMonthlyLedgerResponse>(
            `${this.basePath}/monthly-ledger`,
            {
                id_school_information: idSchoolInformation,
                id_class: idClass,
                year: String(year),
                month: String(month),
            }
        );
        return res.data;
    }

    async getOverallRecap(
        idSchoolInformation: string,
        idClass: string,
        semester: "ALL" | "GANJIL" | "GENAP" = "ALL"
    ): Promise<DailyOverallRecapResponse> {
        const res = await this.service.GET<DailyOverallRecapResponse>(
            `${this.basePath}/overall-recap`,
            {
                id_school_information: idSchoolInformation,
                id_class: idClass,
                semester,
            }
        );
        return res.data;
    }

    async getKesiswaanDashboard(
        idSchoolInformation: string,
        idClass?: string,
        semester: "ALL" | "GANJIL" | "GENAP" = "ALL"
    ): Promise<KesiswaanDashboardResponse> {
        const params: Record<string, string> = {
            id_school_information: idSchoolInformation,
            semester,
        };
        if (idClass) params.id_class = idClass;
        const res = await this.service.GET<KesiswaanDashboardResponse>(
            `${this.basePath}/kesiswaan-dashboard`,
            params
        );
        return res.data;
    }

    async exportKesiswaanDashboardExcel(
        idSchoolInformation: string,
        idClass?: string,
        semester: "ALL" | "GANJIL" | "GENAP" = "ALL"
    ): Promise<Blob> {
        const params: Record<string, string> = {
            id_school_information: idSchoolInformation,
            semester,
        };
        if (idClass) params.id_class = idClass;
        const token = getCookie("access_token") || getCookie("accessToken");
        const res = await axios.get(
            `${import.meta.env.VITE_BACKEND_URL}/api${this.basePath}/kesiswaan-dashboard/export-excel`,
            {
                params,
                responseType: "blob",
                withCredentials: true,
                headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            }
        );
        return res.data;
    }

    async getLetterTypes(includeInactive = false): Promise<LetterTypeItem[]> {
        const res = await this.service.GET<LetterTypeItem[]>(
            `${this.basePath}/letter-types`,
            { include_inactive: includeInactive ? "true" : "false" }
        );
        return res.data;
    }

    async createLetterType(payload: { name: string; attendance_status: "IZIN" | "SAKIT" | "HADIR" }): Promise<LetterTypeItem> {
        const res = await this.service.POST<LetterTypeItem>(
            `${this.basePath}/letter-types`,
            payload
        );
        return res.data;
    }

    async toggleLetterType(idLetterType: string, isActive: boolean): Promise<LetterTypeItem> {
        const res = await this.service.PATCH<LetterTypeItem>(
            `${this.basePath}/letter-types/${idLetterType}/toggle`,
            { is_active: isActive }
        );
        return res.data;
    }

    async updateLetterType(
        idLetterType: string,
        payload: { name?: string; attendance_status?: "IZIN" | "SAKIT" | "HADIR"; is_active?: boolean }
    ): Promise<LetterTypeItem> {
        const res = await this.service.PATCH<LetterTypeItem>(
            `${this.basePath}/letter-types/${idLetterType}`,
            payload
        );
        return res.data;
    }

    async deleteLetterType(idLetterType: string): Promise<{ deleted: boolean; id_letter_type: string }> {
        const res = await this.service.DELETE<{ deleted: boolean; id_letter_type: string }>(
            `${this.basePath}/letter-types/${idLetterType}`
        );
        return res.data;
    }

    async getLeaveFormContext(idSchoolInformation: string): Promise<LeaveFormContextResponse> {
        const res = await this.service.GET<LeaveFormContextResponse>(
            `${this.basePath}/leave-letters/form-context`,
            { id_school_information: idSchoolInformation }
        );
        return res.data;
    }

    async getLeaveLetters(params: {
        id_school_information: string;
        id_class?: string;
        status?: string;
        date?: string;
    }): Promise<LeaveLetterItem[]> {
        const query: Record<string, string> = {
            id_school_information: params.id_school_information,
        };
        if (params.id_class) query.id_class = params.id_class;
        if (params.status) query.status = params.status;
        if (params.date) query.date = params.date;
        const res = await this.service.GET<LeaveLetterItem[]>(
            `${this.basePath}/leave-letters`,
            query
        );
        return res.data;
    }

    async createLeaveLetter(payload: CreateLeaveLetterPayload): Promise<LeaveLetterItem> {
        const res = await this.service.POST<LeaveLetterItem>(
            `${this.basePath}/leave-letters`,
            payload
        );
        return res.data;
    }

    async cancelLeaveLetter(idLeaveLetter: string): Promise<LeaveLetterItem> {
        const res = await this.service.POST<LeaveLetterItem>(
            `${this.basePath}/leave-letters/${idLeaveLetter}/cancel`,
            {}
        );
        return res.data;
    }

    async verifyLeaveLetter(
        idLeaveLetter: string,
        action: "Dikonfirmasi" | "Ditolak",
        rejectionReason?: string
    ): Promise<LeaveLetterItem> {
        const res = await this.service.POST<LeaveLetterItem>(
            `${this.basePath}/leave-letters/${idLeaveLetter}/verify`,
            { action, rejection_reason: rejectionReason }
        );
        return res.data;
    }

    async updateLeaveLetter(
        idLeaveLetter: string,
        payload: UpdateLeaveLetterPayload
    ): Promise<LeaveLetterItem> {
        const res = await this.service.PUT<LeaveLetterItem>(
            `${this.basePath}/leave-letters/${idLeaveLetter}`,
            payload
        );
        return res.data;
    }

    async publicCheckAttendance(query: string): Promise<PublicAttendanceCheckResponse> {
        const res = await this.service.GET<PublicAttendanceCheckResponse>(
            `${this.basePath}/public-check`,
            { query }
        );
        return res.data;
    }

    async getCounselingDashboard(
        idSchoolInformation: string,
        idClass?: string,
        semester: "ALL" | "GANJIL" | "GENAP" = "ALL"
    ): Promise<CounselingDashboardResponse> {
        const params: Record<string, string> = {
            id_school_information: idSchoolInformation,
            semester,
        };
        if (idClass) params.id_class = idClass;
        const res = await this.service.GET<CounselingDashboardResponse>(
            `${this.basePath}/counseling-dashboard`,
            params
        );
        return res.data;
    }

    async createCounselingFollowUp(
        payload: CreateCounselingFollowUpPayload
    ): Promise<CounselingFollowUpModel> {
        const res = await this.service.POST<CounselingFollowUpModel>(
            `${this.basePath}/counseling-follow-ups`,
            payload
        );
        return res.data;
    }

    async updateCounselingFollowUp(
        followUpId: string,
        payload: UpdateCounselingFollowUpPayload
    ): Promise<CounselingFollowUpModel> {
        const res = await this.service.PUT<CounselingFollowUpModel>(
            `${this.basePath}/counseling-follow-ups/${followUpId}`,
            payload
        );
        return res.data;
    }

    async exportMonthlyLedgerDocx(
        idSchoolInformation: string,
        idClass: string,
        year: number,
        month: number
    ): Promise<void> {
        await this.service.DOWNLOADBLOB(
            `${this.basePath}/export-monthly-docx`,
            {
                id_school_information: idSchoolInformation,
                id_class: idClass,
                year: String(year),
                month: String(month),
            },
            undefined,
            `Buku_Absensi_Murid_${year}_${month}.docx`
        );
    }

    async exportDailyCardsDocx(
        idSchoolInformation: string,
        idClass: string,
        semester: "ALL" | "GANJIL" | "GENAP" = "ALL",
        monthKey?: string
    ): Promise<void> {
        const params: Record<string, string> = {
            id_school_information: idSchoolInformation,
            id_class: idClass,
            semester,
        };
        if (monthKey) params.month_key = monthKey;
        await this.service.DOWNLOADBLOB(
            `${this.basePath}/export-daily-cards-docx`,
            params,
            undefined,
            "Daftar_Absensi_Harian.docx"
        );
    }
}

export const dailyAttendanceService = new DailyAttendanceService();
export default dailyAttendanceService;
