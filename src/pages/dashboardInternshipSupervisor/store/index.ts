import { create } from "zustand";
import type { InternshipSupervisorModel } from "@api/internshipSupervisor/model";

export type SupervisorFilterType = {
    page: number;
    limit: number;
    sortDir: "asc" | "desc";
};

export type SupervisorSearchType = {
    value: string;
};

export type SupervisorPaginationType = {
    total_data: number;
    total_pages: number;
    page: number;
    limit: number;
};

export type DashboardSupervisorStoreStateType = {
    data: InternshipSupervisorModel[];
    isLoading: boolean;
    filters: SupervisorFilterType;
    search: SupervisorSearchType;
    pagination: SupervisorPaginationType;
};

type StoreType = {
    state: DashboardSupervisorStoreStateType;
    setState: (fn: (p: DashboardSupervisorStoreStateType) => DashboardSupervisorStoreStateType) => void;
};

export const useDashboardSupervisorStore = create<StoreType>((set) => ({
    state: {
        data: [],
        isLoading: false,
        filters: { page: 1, limit: 10, sortDir: "desc" },
        search: { value: "" },
        pagination: { total_data: 0, total_pages: 1, page: 1, limit: 10 },
    },
    setState: (fn) => set((prev) => ({ state: fn(prev.state) })),
}));

export default useDashboardSupervisorStore;
