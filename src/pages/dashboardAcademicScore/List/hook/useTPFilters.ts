import { filterTPMapper } from "../utils/tpTableHelper";
import useDashboardAcademicScoreStore, { type FilterType } from "../../store";
import useTPList from "./useTPList";

const useTPFilters = () => {
  const { setState, state } = useDashboardAcademicScoreStore();
  const { fetchTPList } = useTPList();

  const handleChangePage = async (page: number) => {
    const newFilters: FilterType = { ...state.filters, page };
    setState((prev) => ({
      ...prev,
      pagination: { ...prev.pagination, page },
      filters: newFilters,
    }));
    return await fetchTPList(
      filterTPMapper({ ...state, filters: newFilters, pagination: { ...state.pagination, page } })
    );
  };

  const handleSearch = (value: string) => {
    setState((prev) => ({
      ...prev,
      search: { value },
      filters: { ...prev.filters, page: 1 },
      pagination: { ...prev.pagination, page: 1 },
    }));
  };

  const handleSort = async (sort: string) => {
    const newFilters: FilterType = { ...state.filters, sort };
    setState((prev) => ({ ...prev, filters: newFilters }));
    return await fetchTPList(filterTPMapper({ ...state, filters: newFilters }));
  };

  const handleOrder = async (order_by: "asc" | "desc") => {
    const newFilters: FilterType = { ...state.filters, order_by };
    setState((prev) => ({ ...prev, filters: newFilters }));
    return await fetchTPList(filterTPMapper({ ...state, filters: newFilters }));
  };

  const handleFilterField = (
    key: "id_school_information" | "id_mapel" | "id_class" | "category",
    value: string
  ) => {
    setState((prev) => ({
      ...prev,
      filters: { ...prev.filters, [key]: value, page: 1 },
      pagination: { ...prev.pagination, page: 1 },
    }));
  };

  return { handleChangePage, handleSearch, handleSort, handleOrder, handleFilterField };
};

export default useTPFilters;
