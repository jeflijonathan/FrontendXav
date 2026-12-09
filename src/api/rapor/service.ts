import { API } from "../index";
import type { FetchCallback } from "@common/types";
import type {
    RaporClassOption,
    RaporDecisionSaveRequest,
    StudentRaporResponse,
} from "./model";

export default class RaporService {
    basePath = "/rapor";
    service = new API();

    async getClasses(
        idSchoolInformation: string,
        callback: FetchCallback<RaporClassOption[]>
    ) {
        try {
            const res = await this.service.GET<RaporClassOption[]>(`${this.basePath}/classes`, {
                id_school_information: idSchoolInformation,
            });
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(Array.isArray(res.data) ? res.data : []);
            } else {
                callback.onError({ message: res.message || "Gagal memuat kelas rapor" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal memuat kelas rapor" });
        }
        callback.onFullfilled?.();
    }

    async getStudentReport(
        params: {
            id_school_information: string;
            id_class: string;
            id_student: string;
            semester: "ganjil" | "genap";
        },
        callback: FetchCallback<StudentRaporResponse>
    ) {
        try {
            const res = await this.service.GET<StudentRaporResponse>(
                `${this.basePath}/student-report`,
                params
            );
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal memuat data rapor" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal memuat data rapor" });
        }
        callback.onFullfilled?.();
    }

    async saveDecision(
        payload: RaporDecisionSaveRequest,
        callback: FetchCallback<any>
    ) {
        try {
            const res = await this.service.POST<any>(`${this.basePath}/decision`, payload);
            if (res.status === "SUCCESS" || res.status_code === 200) {
                callback.onSuccess(res.data);
            } else {
                callback.onError({ message: res.message || "Gagal menyimpan keputusan rapor" });
            }
        } catch (err: any) {
            callback.onError({ message: err?.message || "Gagal menyimpan keputusan rapor" });
        }
        callback.onFullfilled?.();
    }
}
