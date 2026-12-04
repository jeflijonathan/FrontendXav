import useDashboardAcademicScoreStore from "../../store";
import LearningObjectiveService from "@api/learningObjective/service";
import { snackbar } from "@utils/snackbar";
import type { FilterParams, SortOptionType } from "@common/types";
import type { TableHeaderType } from "@components/Table/TableBody";
import type { LearningObjectiveModel } from "@api/learningObjective/model";

type ReturnHook = {
  statusData: Record<number, { label: string; color: "success" | "error" }>;
  tableData: LearningObjectiveModel[];
  tpHeaders: TableHeaderType[];
  sortOptions: SortOptionType[];
  fetchTPList: (filterParams?: FilterParams) => Promise<void>;
  fetchTeachingContext: (id_school_information?: string) => Promise<void>;
};

const useTPList = (): ReturnHook => {
  const { state, setState } = useDashboardAcademicScoreStore();
  const service = new LearningObjectiveService();

  const fetchTPList = async (filterParams?: FilterParams) => {
    setState((prev) => ({ ...prev, isLoading: true }));
    return await service.getAll(
      {
        onSuccess: (res) => {
          setState((prev) => ({
            ...prev,
            data: res.data || [],
            pagination: res.pagination,
            isLoading: false,
          }));
        },
        onError: (err) => {
          snackbar.error(err.message || "Gagal memuat daftar Tujuan Pembelajaran");
          setState((prev) => ({ ...prev, isLoading: false }));
        },
      },
      filterParams
    );
  };

  const fetchTeachingContext = async (id_school_information?: string) => {
    return await service.getTeachingContext(
      {
        onSuccess: (ctx) => {
          setState((prev) => {
            const nextPeriod =
              ctx.active_school_information_id || prev.filters.id_school_information || "";
            const links = ctx.subject_class_links || [];
            const hasValidPair = links.some(
              (l) =>
                l.id_class === prev.filters.id_class &&
                (l.id_subject || l.id_mapel) === prev.filters.id_mapel
            );
            const defaultLink = links[0];
            const nextMapel = hasValidPair
              ? prev.filters.id_mapel
              : defaultLink?.id_subject || defaultLink?.id_mapel || ctx.subjects?.[0]?.id_subject || "";
            const nextClass = hasValidPair
              ? prev.filters.id_class
              : defaultLink?.id_class || ctx.classes?.[0]?.id_class || "";

            return {
              ...prev,
              teachingContext: ctx,
              filters: {
                ...prev.filters,
                id_school_information: nextPeriod,
                id_mapel: nextMapel,
                id_class: nextClass,
              },
            };
          });
        },
        onError: (err) => {
          snackbar.error(err.message || "Gagal memuat konteks mengajar guru");
        },
      },
      id_school_information
    );
  };

  const tpHeaders: TableHeaderType[] = [
    { label: "Tujuan Pembelajaran (TP)", width: "260px" },
    { label: "Kategori", width: "150px" },
    { label: "Lingkup Materi", width: "160px" },
    { label: "Mata Pelajaran", width: "180px" },
    { label: "Kelas", width: "120px" },
    { label: "Sub Penilaian", width: "190px" },
    { label: "Status", width: "100px" },
  ];

  const sortOptions: SortOptionType[] = [
    { label: "Terbaru", value: "created_at" },
    { label: "Nama TP", value: "name" },
    { label: "Kategori", value: "category" },
  ];

  const statusData: Record<number, { label: string; color: "success" | "error" }> = {
    1: { label: "Aktif", color: "success" },
    0: { label: "Non Aktif", color: "error" },
  };

  return {
    statusData,
    tableData: state.data,
    tpHeaders,
    sortOptions,
    fetchTPList,
    fetchTeachingContext,
  };
};

export default useTPList;
