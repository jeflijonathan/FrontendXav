import type { DataWithPagination, FetchCallback, FilterParams } from "@common/types/index"
import { API } from ".."
import type { AnnouncementCreateModel, AnnouncementResponseModel } from "./model"

class AnnouncementService {
    baseAPI = new API()
    basePath = "/announcement"

    async fetchAnnouncementRequest(callback: FetchCallback<DataWithPagination<AnnouncementResponseModel>>, params: FilterParams) {
        try {
            const res = await this.baseAPI.GET(this.basePath, params)

            if (res.status == "SUCCESS") {
                callback.onSuccess({ data: res.data.data, pagination: res.data.pagination });
            } else {
                callback.onError({ message: res.message });
            }
        } catch (error: any) {
            callback.onError && callback.onError({ message: error?.message || "Gagal memuat daftar pengumuman" });
        } finally {
            callback.onFullfilled && callback.onFullfilled();
        }
    }

    async fetchAnnouncementByIdRequest(id: string, callback: FetchCallback<AnnouncementResponseModel>) {
        try {
            const res = await this.baseAPI.GET(`${this.basePath}/${id}`)

            if (res.status == "SUCCESS") {
                callback.onSuccess(res.data)
            } else {
                callback.onError({ message: res.message })
            }
        } catch (error: any) {
            callback.onError && callback.onError({ message: error?.message || "Gagal memuat rincian pengumuman" });
        } finally {
            callback.onFullfilled && callback.onFullfilled();
        }
    }

    async createAnnouncementRequest(payload: AnnouncementCreateModel, callback: FetchCallback<AnnouncementResponseModel>) {
        const res = await this.baseAPI.POST(this.basePath, payload)
        if (res.status == "SUCCESS") {
            callback.onSuccess(res.data)
        } else {
            callback.onError({ message: res.message, detail: res.details })
        }
        callback.onFullfilled && callback.onFullfilled();
    }

    async updateAnnouncementRequest(id: string, payload: Partial<AnnouncementCreateModel>, callback: FetchCallback<AnnouncementResponseModel>) {
        const res = await this.baseAPI.PATCH(`${this.basePath}/${id}`, payload)
        if (res.status == "SUCCESS") {
            callback.onSuccess(res.data)
        } else {
            callback.onError({ message: res.message, detail: res.details })
        }
        callback.onFullfilled && callback.onFullfilled();
    }

    async deleteAnnouncementRequest(id: string, callback: FetchCallback<AnnouncementResponseModel>) {
        const res = await this.baseAPI.DELETE(`${this.basePath}/${id}`)
        if (res.status == "SUCCESS") {
            callback.onSuccess(res.data)
        } else {
            callback.onError({ message: res.message, detail: res.details })
        }
        callback.onFullfilled && callback.onFullfilled();
    }

    async getReadNotificationKeys(): Promise<string[]> {
        try {
            const res = await this.baseAPI.GET<{ read_keys: string[] }>(
                `${this.basePath}/notifications/read`
            );
            return Array.isArray(res?.data?.read_keys) ? res.data.read_keys : [];
        } catch {
            return [];
        }
    }

    async markNotificationsAsRead(notificationKeys: string[]): Promise<string[]> {
        try {
            if (!notificationKeys.length) return [];
            const res = await this.baseAPI.POST<{ read_keys: string[] }>(
                `${this.basePath}/notifications/read`,
                { notification_keys: notificationKeys }
            );
            return Array.isArray(res?.data?.read_keys) ? res.data.read_keys : notificationKeys;
        } catch {
            return [];
        }
    }
}
export default AnnouncementService
