import { create } from "zustand";
import type {
    LeaveFormContextResponse,
    LeaveLetterItem,
    LetterTypeItem,
} from "@api/dailyAttendance/model";
import type { SchoolInformationResponseModel } from "@api/schoolinformation/model";

interface LeaveLetterState {
    schoolInfos: SchoolInformationResponseModel[];
    selectedSchoolInfoId: string;
    context: LeaveFormContextResponse | null;
    letterTypes: LetterTypeItem[];
    letters: LeaveLetterItem[];
    isLoading: boolean;
    filterClassId: string;
    filterStatus: string;
    filterDate: string;
    searchQuery: string;
    sortBy: string;
    sortDir: "asc" | "desc";
    page: number;
}

interface LeaveLetterStore {
    state: LeaveLetterState;
    setState: (
        updater:
            | Partial<LeaveLetterState>
            | ((prev: LeaveLetterState) => LeaveLetterState)
    ) => void;
}

const initialState: LeaveLetterState = {
    schoolInfos: [],
    selectedSchoolInfoId: "",
    context: null,
    letterTypes: [],
    letters: [],
    isLoading: false,
    filterClassId: "",
    filterStatus: "ALL",
    filterDate: "",
    searchQuery: "",
    sortBy: "submission_date",
    sortDir: "desc",
    page: 1,
};

const useDashboardLeaveLetterStore = create<LeaveLetterStore>((set) => ({
    state: initialState,
    setState: (updater) =>
        set((store) => ({
            state:
                typeof updater === "function"
                    ? updater(store.state)
                    : { ...store.state, ...updater },
        })),
}));

export default useDashboardLeaveLetterStore;
