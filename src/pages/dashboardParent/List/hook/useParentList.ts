import useDashboardParentStore from "../../store";
import ParentService, { type ParentFilterParams } from "@api/parent/service";
import { useSnackbar } from "notistack";
import type { TableHeaderType } from "@components/Table/TableBody";
import type { ParentAccountResponseModel } from "@api/parent/model";

type ReturnHook = {
    tableData: ParentAccountResponseModel[];
    parentHeaders: TableHeaderType[];
    fetchParentList: (filterParams?: ParentFilterParams) => Promise<void>;
    handleChangePage: (page: number) => void;
    handleSearch: (value: string) => void;
};

const useParentList = (): ReturnHook => {
    const { enqueueSnackbar } = useSnackbar();
    const { state, setState } = useDashboardParentStore();
    const service = new ParentService();

    const fetchParentList = async (filterParams?: ParentFilterParams) => {
        setState((prev) => ({ ...prev, isLoading: true }));
        const params: ParentFilterParams = filterParams || {
            page: state.filters.page,
            limit: state.filters.limit,
            value: state.search.value || undefined,
        };
        await service.getAll(
            {
                onSuccess: (res: any) => {
                    setState((prev) => ({
                        ...prev,
                        data: res.data || [],
                        pagination: res.pagination || {
                            total_data: (res.data || []).length,
                            total_pages: 1,
                            page: params.page || 1,
                            limit: params.limit || 10,
                        },
                        isLoading: false,
                    }));
                },
                onError: (err: any) => {
                    enqueueSnackbar(err?.message || "Gagal memuat data akun orang tua", { variant: "error" });
                    setState((prev) => ({ ...prev, isLoading: false }));
                },
            },
            params
        );
    };

    const handleChangePage = (page: number) => {
        setState((prev) => ({
            ...prev,
            filters: { ...prev.filters, page },
            pagination: { ...prev.pagination, page },
        }));
    };

    const handleSearch = (value: string) => {
        setState((prev) => ({
            ...prev,
            search: { value },
            filters: { ...prev.filters, page: 1 },
            pagination: { ...prev.pagination, page: 1 },
        }));
    };

    const parentHeaders: TableHeaderType[] = [
        { label: "Nama Orang Tua", width: "200px" },
        { label: "Username", width: "140px" },
        { label: "No. HP / Email", width: "180px" },
        { label: "Pekerjaan", width: "140px" },
        { label: "Siswa Terkait", width: "280px" },
        { label: "Dibuat", width: "120px" },
    ];

    return {
        tableData: state.data,
        parentHeaders,
        fetchParentList,
        handleChangePage,
        handleSearch,
    };
};

export default useParentList;
