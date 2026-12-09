import { useCallback, useEffect, useState } from "react";
import ExtracurricularService from "@api/extracurricular/service";
import type {
    ExtracurricularResponseModel,
    ExtracurricularSemester,
} from "@api/extracurricular/model";
import SchoolInformationService from "@api/schoolInformation/service";
import type { SchoolInformationResponseModel } from "@api/schoolInformation/model";
import { useExtracurricularStore } from "../store";
import { snackbar } from "@utils/snackbar";

const extraService = new ExtracurricularService();
const schoolInfoService = new SchoolInformationService();

export const useExtracurricularList = (options?: { forRegistration?: boolean }) => {
    const {
        selectedSchoolInfoId,
        setSelectedSchoolInfoId,
        selectedSemester,
        setSelectedSemester,
    } = useExtracurricularStore();

    const [schoolInformations, setSchoolInformations] = useState<SchoolInformationResponseModel[]>([]);
    const [items, setItems] = useState<ExtracurricularResponseModel[]>([]);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [search, setSearch] = useState("");

    useEffect(() => {
        schoolInfoService.getAll(
            {
                onSuccess: (res) => {
                    const list = res.data || [];
                    setSchoolInformations(list);
                    if (list.length > 0 && !selectedSchoolInfoId) {
                        const active = list.find((i) => i.status) || list[0];
                        setSelectedSchoolInfoId(active.id_school_information);
                    }
                },
                onError: () => {},
            },
            { params: { limit: 20 } }
        );
    }, [selectedSchoolInfoId, setSelectedSchoolInfoId]);

    const fetchList = useCallback(() => {
        setLoading(true);
        setErrorMessage(null);
        extraService.getAll(
            {
                onSuccess: (data) => {
                    setItems(data);
                    setErrorMessage(null);
                },
                onError: (err) => {
                    setItems([]);
                    setErrorMessage(err.message || "Data ekstrakurikuler tidak ditemukan.");
                },
                onFullfilled: () => setLoading(false),
            },
            {
                id_school_information: selectedSchoolInfoId || undefined,
                semester: (selectedSemester as ExtracurricularSemester) || undefined,
                search: search.trim() || undefined,
                for_registration: options?.forRegistration ? true : undefined,
            }
        );
    }, [selectedSchoolInfoId, selectedSemester, search, options?.forRegistration]);

    useEffect(() => {
        if (selectedSchoolInfoId) {
            fetchList();
        }
    }, [selectedSchoolInfoId, selectedSemester, fetchList]);

    return {
        schoolInformations,
        selectedSchoolInfoId,
        setSelectedSchoolInfoId,
        selectedSemester,
        setSelectedSemester,
        search,
        setSearch,
        items,
        loading,
        errorMessage,
        refetch: fetchList,
    };
};
