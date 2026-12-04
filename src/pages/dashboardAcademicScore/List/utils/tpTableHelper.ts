import type { FilterParams } from "@common/types";
import type { DashboardAcademicScoreStateType } from "../../store";

export const filterTPMapper = (
  state: Partial<DashboardAcademicScoreStateType>
): FilterParams => {
  return {
    params: {
      sort: state.filters?.sort,
      order_by: state.filters?.order_by,
      status: state.filters?.status,
      id_school_information: state.filters?.id_school_information || undefined,
      id_mapel: state.filters?.id_mapel || undefined,
      id_class: state.filters?.id_class || undefined,
      category: state.filters?.category || undefined,
      page: state.pagination?.page ?? state.filters?.page,
      limit: state.pagination?.limit ?? state.filters?.limit,
      value: state.search?.value,
    },
  };
};

export const CATEGORY_LABELS: Record<
  string,
  { label: string; shortLabel: string; color: "primary" | "secondary" | "warning" | "info" }
> = {
  FORMATIF: { label: "Formatif", shortLabel: "Formatif", color: "primary" },
  SUMATIF_LM: { label: "Sumatif Lingkup Materi", shortLabel: "Sumatif LM", color: "info" },
  SUMATIF_AS: { label: "Sumatif Akhir Semester", shortLabel: "Sumatif AS", color: "warning" },
};

export const getCategoryMeta = (category?: string) =>
  CATEGORY_LABELS[(category || "FORMATIF").toUpperCase()] || CATEGORY_LABELS.FORMATIF;
