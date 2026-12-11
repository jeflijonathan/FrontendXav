import { create } from "zustand";
import type { ParentAccountResponseModel } from "@api/parent/model";

export type ParentFilterType = {
    page: number;
    limit: number;
};

export type ParentSearchType = {
    value: string;
};

export type ParentPaginationType = {
    total_data: number;
    total_pages: number;
    page: number;
    limit: number;
};

export type DashboardParentStoreStateType = {
    data: ParentAccountResponseModel[];
    isLoading: boolean;
    filters: ParentFilterType;
    search: ParentSearchType;
    pagination: ParentPaginationType;
};

type StoreType = {
    state: DashboardParentStoreStateType;
    setState: (fn: (p: DashboardParentStoreStateType) => DashboardParentStoreStateType) => void;
};

export const useDashboardParentStore = create<StoreType>((set) => ({
    state: {
        data: [],
        isLoading: false,
        filters: { page: 1, limit: 10 },
        search: { value: "" },
        pagination: { total_data: 0, total_pages: 1, page: 1, limit: 10 },
    },
    setState: (fn) => set((prev) => ({ state: fn(prev.state) })),
}));

export default useDashboardParentStore;
