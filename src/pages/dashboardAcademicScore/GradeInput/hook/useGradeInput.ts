import { useEffect, useState } from "react";
import LearningObjectiveService from "@api/learningObjective/service";
import useDashboardAcademicScoreStore from "../../store";
import { snackbar } from "@utils/snackbar";
import {
  buildScoreMap,
  makeScoreKey,
  makeSemesterKey,
  parseScoreValue,
  type LedgerColumn,
} from "../utils/gradeInputHelper";
import type { SemesterScoreModel, StudentScoreEntry } from "@api/learningObjective/model";

const useGradeInput = () => {
  const { state, setState } = useDashboardAcademicScoreStore();
  const service = new LearningObjectiveService();

  const [selectedSchoolInfo, setSelectedSchoolInfo] = useState<string>("");
  const [selectedMapel, setSelectedMapel] = useState<string>("");
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [scoreDrafts, setScoreDrafts] = useState<Record<string, string>>({});
  const [dirtyKeys, setDirtyKeys] = useState<Set<string>>(new Set());

  const ctx = state.teachingContext;

  useEffect(() => {
    if (!ctx) return;
    const links = ctx.subject_class_links || [];
    const defaultLink = links[0];
    if (!selectedSchoolInfo && ctx.active_school_information_id) {
      setSelectedSchoolInfo(ctx.active_school_information_id);
    }
    if (!selectedMapel && (defaultLink?.id_subject || ctx.subjects?.length)) {
      setSelectedMapel(defaultLink?.id_subject || ctx.subjects[0].id_subject);
    }
    if (!selectedClass && (defaultLink?.id_class || ctx.classes?.length)) {
      setSelectedClass(defaultLink?.id_class || ctx.classes[0].id_class);
    }
  }, [ctx]);

  // Sinkronkan pilihan aktif ke store filters agar semua tab konsisten
  useEffect(() => {
    if (!selectedSchoolInfo && !selectedMapel && !selectedClass) return;
    setState((prev) => ({
      ...prev,
      filters: {
        ...prev.filters,
        id_school_information: selectedSchoolInfo || prev.filters.id_school_information,
        id_mapel: selectedMapel || prev.filters.id_mapel,
        id_class: selectedClass || prev.filters.id_class,
      },
    }));
  }, [selectedSchoolInfo, selectedMapel, selectedClass]);

  const handleChangePeriod = async (schoolInfoId: string) => {
    setSelectedSchoolInfo(schoolInfoId);
    setSelectedMapel("");
    setSelectedClass("");
    setState((prev) => ({
      ...prev,
      filters: { ...prev.filters, id_school_information: schoolInfoId },
    }));
    await service.getTeachingContext(
      {
        onSuccess: (nextCtx) => {
          setState((prev) => ({
            ...prev,
            teachingContext: nextCtx,
            filters: {
              ...prev.filters,
              id_school_information: nextCtx.active_school_information_id || "",
            },
          }));
          if (nextCtx.subjects?.length) setSelectedMapel(nextCtx.subjects[0].id_subject);
          if (nextCtx.classes?.length) setSelectedClass(nextCtx.classes[0].id_class);
        },
        onError: (err) => {
          snackbar.error(err.message || "Gagal memuat jadwal periode");
        },
      },
      schoolInfoId
    );
  };

  const fetchGradeSheet = async (
    schoolId = selectedSchoolInfo,
    classId = selectedClass,
    mapelId = selectedMapel
  ) => {
    if (!schoolId || !classId || !mapelId) return;
    setState((prev) => ({ ...prev, isGradeLoading: true }));
    await service.getGradeSheet(
      {
        onSuccess: (sheet) => {
          setState((prev) => ({ ...prev, gradeSheet: sheet, isGradeLoading: false }));
          setScoreDrafts(buildScoreMap(sheet.scores || [], sheet.semester_scores || []));
          setDirtyKeys(new Set());
        },
        onError: (err) => {
          snackbar.error(err.message || "Gagal memuat lembar nilai");
          setState((prev) => ({ ...prev, isGradeLoading: false }));
        },
      },
      {
        id_school_information: schoolId,
        id_class: classId,
        id_mapel: mapelId,
      }
    );
  };

  useEffect(() => {
    if (selectedSchoolInfo && selectedClass && selectedMapel) {
      fetchGradeSheet(selectedSchoolInfo, selectedClass, selectedMapel);
    }
  }, [selectedSchoolInfo, selectedClass, selectedMapel]);

  const isValidScoreInput = (value: string) => {
    if (value === "") return true;
    if (!/^\d{0,3}(\.\d{0,2})?$/.test(value)) return false;
    return Number(value) <= 100;
  };

  const handleScoreChange = (
    id_student: string,
    id_tp: string,
    id_sub_tp: string | null,
    value: string
  ) => {
    if (!isValidScoreInput(value)) return;
    const key = makeScoreKey(id_student, id_tp, id_sub_tp);
    setScoreDrafts((prev) => ({ ...prev, [key]: value }));
    setDirtyKeys((prev) => new Set(prev).add(key));
  };

  const handleSemesterChange = (
    id_student: string,
    term: "ganjil" | "genap" | "uts" | "uas",
    value: string
  ) => {
    if (!isValidScoreInput(value)) return;
    const key = makeSemesterKey(id_student, term);
    setScoreDrafts((prev) => ({ ...prev, [key]: value }));
    setDirtyKeys((prev) => new Set(prev).add(key));
  };

  const handleFillStandardScore = (
    id_student: string,
    columns: LedgerColumn[],
    standardValue = "85"
  ) => {
    setScoreDrafts((prev) => {
      const next = { ...prev };
      for (const col of columns) {
        const key = makeScoreKey(id_student, col.id_tp, col.id_sub_tp);
        if (!next[key] || next[key].trim() === "") {
          next[key] = standardValue;
        }
      }
      return next;
    });
    setDirtyKeys((prev) => {
      const next = new Set(prev);
      for (const col of columns) {
        const key = makeScoreKey(id_student, col.id_tp, col.id_sub_tp);
        if (!scoreDrafts[key] || scoreDrafts[key].trim() === "") {
          next.add(key);
        }
      }
      return next;
    });
  };

  const handleSaveAll = async (columns: LedgerColumn[]) => {
    if (!selectedSchoolInfo || !selectedClass || !selectedMapel || !state.gradeSheet) return;
    const students = state.gradeSheet.students || [];
    const entries: StudentScoreEntry[] = [];
    const semesterEntries: SemesterScoreModel[] = [];

    for (const st of students) {
      for (const col of columns) {
        const key = makeScoreKey(st.id, col.id_tp, col.id_sub_tp);
        if (!dirtyKeys.has(key)) continue;
        entries.push({
          id_tp: col.id_tp,
          id_sub_tp: col.id_sub_tp,
          id_student: st.id,
          id_class: selectedClass,
          score: parseScoreValue(scoreDrafts[key] ?? ""),
        });
      }

      const ganjilKey = makeSemesterKey(st.id, "ganjil");
      const genapKey = makeSemesterKey(st.id, "genap");
      const utsKey = makeSemesterKey(st.id, "uts");
      const uasKey = makeSemesterKey(st.id, "uas");
      if (
        dirtyKeys.has(ganjilKey) ||
        dirtyKeys.has(genapKey) ||
        dirtyKeys.has(utsKey) ||
        dirtyKeys.has(uasKey)
      ) {
        semesterEntries.push({
          id_student: st.id,
          semester_ganjil: parseScoreValue(scoreDrafts[ganjilKey] ?? ""),
          semester_genap: parseScoreValue(scoreDrafts[genapKey] ?? ""),
          nilai_uts: parseScoreValue(scoreDrafts[utsKey] ?? ""),
          nilai_uas: parseScoreValue(scoreDrafts[uasKey] ?? ""),
        });
      }
    }

    if (entries.length === 0 && semesterEntries.length === 0) {
      snackbar.info("Tidak ada perubahan nilai untuk disimpan");
      return;
    }

    setState((prev) => ({ ...prev, isSavingGrades: true }));
    await service.saveBatchScores(
      {
        id_school_information: selectedSchoolInfo,
        id_mapel: selectedMapel,
        scores: entries,
        semester_scores: semesterEntries,
      },
      {
        onSuccess: () => {
          snackbar.success("Nilai siswa berhasil disimpan");
          setState((prev) => ({ ...prev, isSavingGrades: false }));
          setDirtyKeys(new Set());
          fetchGradeSheet(selectedSchoolInfo, selectedClass, selectedMapel);
        },
        onError: (err) => {
          snackbar.error(err.message || "Gagal menyimpan nilai siswa");
          setState((prev) => ({ ...prev, isSavingGrades: false }));
        },
      }
    );
  };

  return {
    selectedSchoolInfo,
    handleChangePeriod,
    selectedMapel,
    setSelectedMapel,
    selectedClass,
    setSelectedClass,
    scoreDrafts,
    dirtyCount: dirtyKeys.size,
    gradeSheet: state.gradeSheet,
    isGradeLoading: state.isGradeLoading,
    isSavingGrades: state.isSavingGrades,
    teachingContext: ctx,
    handleScoreChange,
    handleSemesterChange,
    handleFillStandardScore,
    handleSaveAll,
    fetchGradeSheet,
  };
};

export default useGradeInput;
