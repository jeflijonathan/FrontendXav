import type { DataWithPagination, FetchCallback, FilterParams } from "@common/types";
import type {
  LearningObjectiveModel,
  CreateLearningObjectiveRequest,
  UpdateLearningObjectiveRequest,
  TeachingContextModel,
  GradeSheetModel,
  BatchScoreSaveRequest,
} from "./model";
import { API } from "../index";

export default class LearningObjectiveService {
  basePath = "/tujuan-pembelajaran/";
  service = new API();

  async getAll(
    callback: FetchCallback<DataWithPagination<LearningObjectiveModel[]>>,
    params?: FilterParams
  ) {
    try {
      const res = await this.service.GET<DataWithPagination<LearningObjectiveModel[]>>(
        this.basePath,
        params?.params
      );
      if (res.status === "SUCCESS") {
        callback.onSuccess({ data: res.data.data, pagination: res.data.pagination });
      } else {
        callback.onError({ message: res.message, detail: res.details });
      }
    } catch (err: any) {
      const message = err?.message || "Gagal memuat Tujuan Pembelajaran";
      callback.onError({ message, detail: err?.response?.data?.detail || message });
    }
    if (callback.onFullfilled) callback.onFullfilled();
  }

  async getById(id: string, callback: FetchCallback<LearningObjectiveModel>) {
    try {
      const res = await this.service.GET<LearningObjectiveModel>(`${this.basePath}${id}`);
      if (res.status === "SUCCESS") {
        callback.onSuccess(res.data);
      } else {
        callback.onError({ message: res.message, detail: res.details });
      }
    } catch (err: any) {
      callback.onError({ message: err?.message || "Gagal memuat detail TP" });
    }
    if (callback.onFullfilled) callback.onFullfilled();
  }

  async create(
    data: CreateLearningObjectiveRequest,
    callback: FetchCallback<LearningObjectiveModel>
  ) {
    try {
      const res = await this.service.POST<LearningObjectiveModel>(this.basePath, data);
      if (res.status === "SUCCESS") {
        callback.onSuccess(res.data);
      } else {
        callback.onError({ message: res.message, detail: res.details });
      }
    } catch (err: any) {
      callback.onError({
        message: err?.message || "Gagal membuat Tujuan Pembelajaran",
        detail: err?.response?.data?.detail,
      });
    }
    if (callback.onFullfilled) callback.onFullfilled();
  }

  async update(
    id: string,
    data: UpdateLearningObjectiveRequest,
    callback: FetchCallback<LearningObjectiveModel>
  ) {
    try {
      const res = await this.service.PUT<LearningObjectiveModel>(`${this.basePath}${id}`, data);
      if (res.status === "SUCCESS") {
        callback.onSuccess(res.data);
      } else {
        callback.onError({ message: res.message, detail: res.details });
      }
    } catch (err: any) {
      callback.onError({
        message: err?.message || "Gagal memperbarui Tujuan Pembelajaran",
        detail: err?.response?.data?.detail,
      });
    }
    if (callback.onFullfilled) callback.onFullfilled();
  }

  async delete(id: string, callback: FetchCallback<any>) {
    try {
      const res = await this.service.DELETE(`${this.basePath}${id}`);
      if (res.status === "SUCCESS") {
        callback.onSuccess(res.data);
      } else {
        callback.onError({ message: res.message, detail: res.details });
      }
    } catch (err: any) {
      callback.onError({ message: err?.message || "Gagal menghapus Tujuan Pembelajaran" });
    }
    if (callback.onFullfilled) callback.onFullfilled();
  }

  async getTeachingContext(
    callback: FetchCallback<TeachingContextModel>,
    id_school_information?: string
  ) {
    try {
      const query = id_school_information
        ? `?id_school_information=${id_school_information}`
        : "";
      const res = await this.service.GET<TeachingContextModel>(
        `${this.basePath}teaching-context${query}`
      );
      if (res.status === "SUCCESS") {
        callback.onSuccess(res.data);
      } else {
        callback.onError({ message: res.message, detail: res.details });
      }
    } catch (err: any) {
      callback.onError({ message: err?.message || "Gagal memuat konteks mengajar" });
    }
    if (callback.onFullfilled) callback.onFullfilled();
  }

  async getGradeSheet(
    callback: FetchCallback<GradeSheetModel>,
    params: { id_school_information: string; id_class: string; id_mapel: string }
  ) {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await this.service.GET<GradeSheetModel>(
        `${this.basePath}grades/sheet?${query}`
      );
      if (res.status === "SUCCESS") {
        callback.onSuccess(res.data);
      } else {
        callback.onError({ message: res.message, detail: res.details });
      }
    } catch (err: any) {
      callback.onError({ message: err?.message || "Gagal memuat lembar nilai" });
    }
    if (callback.onFullfilled) callback.onFullfilled();
  }

  async saveBatchScores(data: BatchScoreSaveRequest, callback: FetchCallback<any>) {
    try {
      const res = await this.service.POST<any>(`${this.basePath}grades/batch`, data);
      if (res.status === "SUCCESS") {
        callback.onSuccess(res.data);
      } else {
        callback.onError({ message: res.message, detail: res.details });
      }
    } catch (err: any) {
      callback.onError({
        message: err?.message || "Gagal menyimpan nilai",
        detail: err?.response?.data?.detail,
      });
    }
    if (callback.onFullfilled) callback.onFullfilled();
  }

  async reorder(ordered_ids: string[], callback: FetchCallback<any>) {
    try {
      const res = await this.service.POST<any>(`${this.basePath}reorder`, { ordered_ids });
      if (res.status === "SUCCESS") {
        callback.onSuccess(res.data);
      } else {
        callback.onError({ message: res.message, detail: res.details });
      }
    } catch (err: any) {
      callback.onError({
        message: err?.message || "Gagal mengubah urutan TP",
        detail: err?.response?.data?.detail,
      });
    }
    if (callback.onFullfilled) callback.onFullfilled();
  }

  async moveSubObjective(
    subId: string,
    target_tp_id: string,
    callback: FetchCallback<any>,
    target_parent_sub_id: string | null = null
  ) {
    try {
      const res = await this.service.POST<any>(`${this.basePath}sub/${subId}/move`, {
        target_tp_id,
        target_parent_sub_id,
      });
      if (res.status === "SUCCESS") {
        callback.onSuccess(res.data);
      } else {
        callback.onError({ message: res.message, detail: res.details });
      }
    } catch (err: any) {
      callback.onError({
        message: err?.message || "Gagal memindahkan Sub-TP",
        detail: err?.response?.data?.detail,
      });
    }
    if (callback.onFullfilled) callback.onFullfilled();
  }

  async renameLingkupMateri(
    data: {
      id_school_information: string;
      id_mapel: string;
      id_class?: string;
      old_name: string;
      new_name: string;
    },
    callback: FetchCallback<any>
  ) {
    try {
      const res = await this.service.POST<any>(`${this.basePath}lingkup-materi/rename`, data);
      if (res.status === "SUCCESS") {
        callback.onSuccess(res.data);
      } else {
        callback.onError({ message: res.message, detail: res.details });
      }
    } catch (err: any) {
      callback.onError({
        message: err?.message || "Gagal mengubah nama Lingkup Materi",
        detail: err?.response?.data?.detail,
      });
    }
    if (callback.onFullfilled) callback.onFullfilled();
  }

  async downloadExamTemplate(params: {
    id_school_information: string;
    id_class: string;
    id_mapel: string;
    exam_type: "uts" | "uas";
  }) {
    const fallback = `Template_Nilai_${params.exam_type.toUpperCase()}.xlsx`;
    await this.service.DOWNLOADBLOB(
      `${this.basePath}grades/template-exam`,
      params,
      undefined,
      fallback
    );
  }

  async importExamScores(payload: {
    file: File;
    id_school_information: string;
    id_class: string;
    id_mapel: string;
    exam_type: "uts" | "uas";
  }) {
    const formData = new FormData();
    formData.append("file", payload.file);
    formData.append("id_school_information", payload.id_school_information);
    formData.append("id_class", payload.id_class);
    formData.append("id_mapel", payload.id_mapel);
    formData.append("exam_type", payload.exam_type);
    const res = await this.service.POSTFORMDATA<any>(
      `${this.basePath}grades/import-exam`,
      formData
    );
    return res.data;
  }
}
