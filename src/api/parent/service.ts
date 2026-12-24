import type { DataWithPagination, FetchCallback } from "@common/types";
import { API } from "../index";
import type {
    CreateParentAccountRequestModel,
    ParentAccountResponseModel,
    ParentMeProfileModel,
    UpdateMyParentProfileRequest,
    UpdateParentAccountRequestModel,
} from "./model";

export interface ParentFilterParams {
    page?: number;
    limit?: number;
    value?: string;
}

class ParentService {
    private basePath = "/parents/";
    private service = new API();

    public async getAll(
        callback: FetchCallback<DataWithPagination<ParentAccountResponseModel[]>>,
        params?: ParentFilterParams
    ) {
        const res = await this.service.GET<DataWithPagination<ParentAccountResponseModel[]>>(
            this.basePath,
            params
        );
        if (res.status === "SUCCESS") {
            callback.onSuccess({
                data: res.data.data,
                pagination: res.data.pagination,
            });
        } else {
            callback.onError({
                message: res.message || "Gagal memuat data akun orang tua",
                detail: [],
            });
        }
        if (callback.onFullfilled) callback.onFullfilled();
    }

    public async getMyProfile(): Promise<ParentMeProfileModel> {
        const res = await this.service.GET<ParentMeProfileModel>(`${this.basePath}me`);
        return res.data;
    }

    public async updateMyProfile(
        payload: UpdateMyParentProfileRequest
    ): Promise<ParentMeProfileModel> {
        const res = await this.service.PUT<ParentMeProfileModel>(`${this.basePath}me`, payload);
        return res.data;
    }

    public async getById(id: string, callback: FetchCallback<ParentAccountResponseModel>) {
        const res = await this.service.GET<ParentAccountResponseModel>(`${this.basePath}${id}`);
        if (res.status === "SUCCESS") {
            callback.onSuccess(res.data);
        } else {
            callback.onError({
                message: res.message || "Gagal memuat detail akun orang tua",
                detail: [],
            });
        }
        if (callback.onFullfilled) callback.onFullfilled();
    }

    public async getMyProfile(): Promise<ParentMeProfileModel> {
        const res = await this.service.GET<ParentMeProfileModel>(`${this.basePath}me`);
        return res.data;
    }

    public async updateMyProfile(
        payload: UpdateMyParentProfileRequest
    ): Promise<ParentMeProfileModel> {
        const res = await this.service.PUT<ParentMeProfileModel>(`${this.basePath}me`, payload);
        return res.data;
    }

    public async create(
        data: CreateParentAccountRequestModel,
        callback: FetchCallback<ParentAccountResponseModel>
    ) {
        const res = await this.service.POST<ParentAccountResponseModel>(this.basePath, data);
        if (res.status === "SUCCESS") {
            callback.onSuccess(res.data);
        } else {
            callback.onError({
                message: res.message || "Gagal membuat akun orang tua",
                detail: [],
            });
        }
        if (callback.onFullfilled) callback.onFullfilled();
    }

    public async getMyProfile(): Promise<ParentMeProfileModel> {
        const res = await this.service.GET<ParentMeProfileModel>(`${this.basePath}me`);
        return res.data;
    }

    public async updateMyProfile(
        payload: UpdateMyParentProfileRequest
    ): Promise<ParentMeProfileModel> {
        const res = await this.service.PUT<ParentMeProfileModel>(`${this.basePath}me`, payload);
        return res.data;
    }

    public async update(
        id: string,
        data: UpdateParentAccountRequestModel,
        callback: FetchCallback<ParentAccountResponseModel>
    ) {
        const res = await this.service.PUT<ParentAccountResponseModel>(`${this.basePath}${id}`, data);
        if (res.status === "SUCCESS") {
            callback.onSuccess(res.data);
        } else {
            callback.onError({
                message: res.message || "Gagal memperbarui akun orang tua",
                detail: [],
            });
        }
        if (callback.onFullfilled) callback.onFullfilled();
    }

    public async getMyProfile(): Promise<ParentMeProfileModel> {
        const res = await this.service.GET<ParentMeProfileModel>(`${this.basePath}me`);
        return res.data;
    }

    public async updateMyProfile(
        payload: UpdateMyParentProfileRequest
    ): Promise<ParentMeProfileModel> {
        const res = await this.service.PUT<ParentMeProfileModel>(`${this.basePath}me`, payload);
        return res.data;
    }

    public async delete(id: string, callback: FetchCallback<any>) {
        const res = await this.service.DELETE(`${this.basePath}${id}`);
        if (res.status === "SUCCESS") {
            callback.onSuccess(res.data);
        } else {
            callback.onError({
                message: res.message || "Gagal menghapus akun orang tua",
                detail: [],
            });
        }
        if (callback.onFullfilled) callback.onFullfilled();
    }

    public async getMyProfile(): Promise<ParentMeProfileModel> {
        const res = await this.service.GET<ParentMeProfileModel>(`${this.basePath}me`);
        return res.data;
    }

    public async updateMyProfile(
        payload: UpdateMyParentProfileRequest
    ): Promise<ParentMeProfileModel> {
        const res = await this.service.PUT<ParentMeProfileModel>(`${this.basePath}me`, payload);
        return res.data;
    }
}

export default ParentService;
