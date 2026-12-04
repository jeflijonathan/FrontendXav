import { create } from "zustand";
import type {
  LearningObjectiveModel,
  TeachingContextModel,
  GradeSheetModel,
} from "@api/learningObjective/model";

export type FilterType = {
  page: number;
  limit: number;
  sort: string;
  order_by: string;
  status: string;
  id_school_information: string;
  id_mapel: string;
  id_class: string;
  category: string;
};

export type SearchType = {
  value: string;
};

export type PaginationType = {
  total_data: number;
  total_pages: number;
  page: number;
  limit: number;
};

export type DashboardAcademicScoreStateType = {
  data: LearningObjectiveModel[];
  teachingContext: TeachingContextModel | null;
  gradeSheet: GradeSheetModel | null;
  updateDetails: LearningObjectiveModel | null;
  customLingkupMateriByKey: Record<string, string[]>;
  selectedLingkupMateri: string;
  detailError: {
    create: { field?: string; message: string }[];
    update: { field?: string; message: string }[];
  };
  isLoading: boolean;
  isCreateLoading: boolean;
  isUpdateLoading: boolean;
  isGradeLoading: boolean;
  isSavingGrades: boolean;
  filters: FilterType;
  search: SearchType;
  pagination: PaginationType;
};

type StoreType = {
  state: DashboardAcademicScoreStateType;
  setState: (
    fn: (p: DashboardAcademicScoreStateType) => DashboardAcademicScoreStateType
  ) => void;
};

export const useDashboardAcademicScoreStore = create<StoreType>((set) => ({
  state: {
    data: [],
    teachingContext: null,
    gradeSheet: null,
    updateDetails: null,
    customLingkupMateriByKey: {},
    selectedLingkupMateri: "",
    detailError: {
      create: [],
      update: [],
    },
    isLoading: false,
    isCreateLoading: false,
    isUpdateLoading: false,
    isGradeLoading: false,
    isSavingGrades: false,
    filters: {
      page: 1,
      limit: 10,
      sort: "sort_order",
      order_by: "asc",
      status: "",
      id_school_information: "",
      id_mapel: "",
      id_class: "",
      category: "",
    },
    search: { value: "" },
    pagination: { total_data: 0, total_pages: 1, page: 1, limit: 10 },
  },
  setState: (fn) => set((prev) => ({ state: fn(prev.state) })),
}));

export default useDashboardAcademicScoreStore;
