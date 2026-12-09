import { create } from "zustand";
import type { ExtracurricularSemester } from "@api/extracurricular/model";

interface ExtracurricularStoreState {
    selectedSchoolInfoId: string;
    selectedSemester: ExtracurricularSemester | "";
    selectedExtracurricularId: string;
    setSelectedSchoolInfoId: (id: string) => void;
    setSelectedSemester: (sem: ExtracurricularSemester | "") => void;
    setSelectedExtracurricularId: (id: string) => void;
}

export const useExtracurricularStore = create<ExtracurricularStoreState>((set) => ({
    selectedSchoolInfoId: "",
    selectedSemester: "",
    selectedExtracurricularId: "",
    setSelectedSchoolInfoId: (selectedSchoolInfoId) => set({ selectedSchoolInfoId }),
    setSelectedSemester: (selectedSemester) => set({ selectedSemester }),
    setSelectedExtracurricularId: (selectedExtracurricularId) => set({ selectedExtracurricularId }),
}));
