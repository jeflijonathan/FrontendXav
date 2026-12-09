import { useCallback, useEffect, useState } from "react";
import RaporService from "@api/rapor/service";
import type {
    RaporClassOption,
    RaporDecisionSaveRequest,
    StudentRaporResponse,
} from "@api/rapor/model";
import SchoolInformationService from "@api/schoolInformation/service";
import type { SchoolInformationResponseModel } from "@api/schoolInformation/model";
import { snackbar } from "@utils/snackbar";

const raporService = new RaporService();
const schoolInfoService = new SchoolInformationService();

export const useRaporData = () => {
    const [schoolInformations, setSchoolInformations] = useState<SchoolInformationResponseModel[]>([]);
    const [selectedSchoolInfoId, setSelectedSchoolInfoId] = useState("");
    const [classes, setClasses] = useState<RaporClassOption[]>([]);
    const [selectedClassId, setSelectedClassId] = useState("");
    const [selectedStudentId, setSelectedStudentId] = useState("");
    const [semester, setSemester] = useState<"ganjil" | "genap">("ganjil");

    const [report, setReport] = useState<StudentRaporResponse | null>(null);
    const [loadingReport, setLoadingReport] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    }, [selectedSchoolInfoId]);

    useEffect(() => {
        if (!selectedSchoolInfoId) return;
        raporService.getClasses(selectedSchoolInfoId, {
            onSuccess: (data) => {
                setClasses(data);
                if (data.length > 0) {
                    const firstCls = data[0];
                    setSelectedClassId((prev) =>
                        data.some((c) => c.id_class === prev) ? prev : firstCls.id_class
                    );
                } else {
                    setSelectedClassId("");
                    setSelectedStudentId("");
                }
            },
            onError: () => setClasses([]),
        });
    }, [selectedSchoolInfoId]);

    const activeClass = classes.find((c) => c.id_class === selectedClassId) || null;
    const students = activeClass?.students || [];

    useEffect(() => {
        if (students.length > 0) {
            setSelectedStudentId((prev) =>
                students.some((s) => s.id === prev) ? prev : students[0].id
            );
        } else {
            setSelectedStudentId("");
            setReport(null);
        }
    }, [students]);

    const fetchReport = useCallback(() => {
        if (
            !selectedSchoolInfoId ||
            !selectedClassId ||
            !selectedStudentId ||
            !students.some((s) => s.id === selectedStudentId)
        ) {
            setReport(null);
            return;
        }
        setLoadingReport(true);
        setErrorMessage(null);
        raporService.getStudentReport(
            {
                id_school_information: selectedSchoolInfoId,
                id_class: selectedClassId,
                id_student: selectedStudentId,
                semester,
            },
            {
                onSuccess: (data) => setReport(data),
                onError: (err) => {
                    setReport(null);
                    setErrorMessage(err.message || "Gagal memuat rapor siswa.");
                },
                onFullfilled: () => setLoadingReport(false),
            }
        );
    }, [selectedSchoolInfoId, selectedClassId, selectedStudentId, semester, students]);

    useEffect(() => {
        fetchReport();
    }, [fetchReport]);

    const saveDecision = async (payload: Omit<RaporDecisionSaveRequest, "id_school_information" | "id_class" | "id_student" | "semester">) => {
        if (!selectedSchoolInfoId || !selectedStudentId) return false;
        let ok = false;
        await raporService.saveDecision(
            {
                id_school_information: selectedSchoolInfoId,
                id_class: selectedClassId || null,
                id_student: selectedStudentId,
                semester,
                ...payload,
            },
            {
                onSuccess: () => {
                    ok = true;
                    snackbar.success("Keputusan kelulusan & berkas rapor berhasil disimpan!");
                    fetchReport();
                },
                onError: (err) => snackbar.error(err.message || "Gagal menyimpan keputusan rapor"),
            }
        );
        return ok;
    };

    return {
        schoolInformations,
        selectedSchoolInfoId,
        setSelectedSchoolInfoId,
        classes,
        selectedClassId,
        setSelectedClassId,
        students,
        selectedStudentId,
        setSelectedStudentId,
        semester,
        setSemester,
        report,
        loadingReport,
        errorMessage,
        saveDecision,
    };
};
