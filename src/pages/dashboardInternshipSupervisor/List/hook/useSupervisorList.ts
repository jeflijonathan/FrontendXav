import { useCallback, useEffect, useMemo } from "react";
import InternshipSupervisorService from "@api/internshipSupervisor/service";
import type { InternshipSupervisorModel } from "@api/internshipSupervisor/model";
import type { TableHeaderType } from "@components/Table/TableBody";
import { snackbar } from "@utils/snackbar";
import useDashboardSupervisorStore from "../../store";

export const SUPERVISOR_HEADERS: TableHeaderType[] = [
    { id: "nama_iduka", label: "Nama IDUKA" },
    { id: "username", label: "Username / Email" },
    { id: "nomor_telepon", label: "Kontak & Alamat" },
    { id: "nama_pimpinan", label: "Pimpinan & Pembimbing" },
    { id: "status", label: "Status" },
];

const useSupervisorList = () => {
    const service = useMemo(() => new InternshipSupervisorService(), []);
    const { state, setState } = useDashboardSupervisorStore();

    const fetchSupervisorList = useCallback(
        async (targetPage = state.filters.page, keyword = state.search.value) => {
            setState((prev) => ({ ...prev, isLoading: true }));
            await service.getAll(
                {
                    onSuccess: (res) => {
                        setState((prev) => ({
                            ...prev,
                            data: res.data || [],
                            pagination: {
                                total_data: Number(res.pagination?.total_data || (res.data || []).length),
                                total_pages: Math.max(1, Number(res.pagination?.total_pages || 1)),
                                page: targetPage,
                                limit: prev.filters.limit,
                            },
                            isLoading: false,
                        }));
                    },
                    onError: (err) => {
                        snackbar.error(err.message || "Gagal memuat data pembimbing PKL");
                        setState((prev) => ({ ...prev, isLoading: false }));
                    },
                },
                { page: targetPage, limit: state.filters.limit, value: keyword || undefined }
            );
        },
        [service, setState, state.filters.limit, state.filters.page, state.search.value]
    );

    useEffect(() => {
        fetchSupervisorList(state.filters.page, state.search.value);
    }, [state.filters.page, state.search.value]);

    const sortedItems = useMemo<InternshipSupervisorModel[]>(() => {
        const copy = [...state.data];
        if (state.filters.sortDir === "asc") {
            copy.reverse();
        }
        return copy;
    }, [state.data, state.filters.sortDir]);

    const handleSearch = (value: string) => {
        setState((prev) => ({
            ...prev,
            search: { value },
            filters: { ...prev.filters, page: 1 },
            pagination: { ...prev.pagination, page: 1 },
        }));
    };

    const handleChangePage = (page: number) => {
        setState((prev) => ({
            ...prev,
            filters: { ...prev.filters, page },
            pagination: { ...prev.pagination, page },
        }));
    };

    const handleSortDirChange = (sortDir: "asc" | "desc") => {
        setState((prev) => ({
            ...prev,
            filters: { ...prev.filters, sortDir },
        }));
    };

    return {
        tableData: sortedItems,
        isLoading: state.isLoading,
        searchValue: state.search.value,
        sortDir: state.filters.sortDir,
        pagination: state.pagination,
        supervisorHeaders: SUPERVISOR_HEADERS,
        fetchSupervisorList,
        handleSearch,
        handleChangePage,
        handleSortDirChange,
    };
};

export default useSupervisorList;
