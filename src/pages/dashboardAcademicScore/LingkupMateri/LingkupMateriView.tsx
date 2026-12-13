import { useState } from "react";
import {
  Add,
  ArrowForward,
  Assessment,
  Check,
  Close,
  DeleteOutlined,
  Edit,
  ExpandLess,
  ExpandMore,
  InfoOutlined,
  VerifiedUser,
} from "@mui/icons-material";
import useGradeInput from "../GradeInput/hook/useGradeInput";
import ScheduleClassCards from "../components/ScheduleClassCards";
import {
  buildFormatifMatrix,
  calculateClassLMSummary,
} from "../GradeInput/utils/gradeInputHelper";
import useDashboardAcademicScoreStore from "../store";
import LearningObjectiveService from "@api/learningObjective/service";
import { snackbar } from "@utils/snackbar";

interface LingkupMateriViewProps {
  onOpenCreateTP: () => void;
  onManageTPForLM?: (lmName: string) => void;
  onGoToGrades?: () => void;
}

const LingkupMateriView = ({
  onOpenCreateTP,
  onManageTPForLM,
  onGoToGrades,
}: LingkupMateriViewProps) => {
  const {
    selectedSchoolInfo,
    handleChangePeriod,
    selectedMapel,
    setSelectedMapel,
    selectedClass,
    setSelectedClass,
    scoreDrafts,
    gradeSheet,
    isGradeLoading,
    teachingContext,
  } = useGradeInput();

  const { state, setState } = useDashboardAcademicScoreStore();
  const [expandedLM, setExpandedLM] = useState<Set<string>>(new Set());
  const [isAddingLM, setIsAddingLM] = useState(false);
  const [newLMName, setNewLMName] = useState("");
  const [editingLMCode, setEditingLMCode] = useState<string | null>(null);
  const [editingLMValue, setEditingLMValue] = useState("");

  const tps = gradeSheet?.tps || [];
  const students = gradeSheet?.students || [];
  const { lingkupGroups } = buildFormatifMatrix(tps);
  const dbSummaries = calculateClassLMSummary(students, lingkupGroups, scoreDrafts);

  // Gabungkan LM dari DB dengan LM baru yang dibuat khusus untuk (periode, kelas, mapel) ini
  const lmScopeKey = `${selectedSchoolInfo}__${selectedClass}__${selectedMapel}`;
  const scopedCustomLMs = state.customLingkupMateriByKey[lmScopeKey] || [];
  const existingNames = new Set(dbSummaries.map((l) => l.lingkupMateri.toLowerCase()));
  const extraSummaries = scopedCustomLMs
    .filter((name) => !existingNames.has(name.toLowerCase()))
    .map((name, idx) => ({
      code: `LM-${String(dbSummaries.length + idx + 1).padStart(2, "0")}`,
      lingkupMateri: name,
      tpCount: 0,
      tpNames: [] as string[],
      classAvg: null as number | null,
      filledStudents: 0,
      totalStudents: students.length,
    }));

  const lmSummaries = [...dbSummaries, ...extraSummaries];
  const periods = teachingContext?.school_informations || [];

  const filledLMs = lmSummaries.filter((l) => l.classAvg !== null);
  const overallAvg =
    filledLMs.length > 0
      ? Number(
        (
          filledLMs.reduce((acc, item) => acc + (item.classAvg || 0), 0) /
          filledLMs.length
        ).toFixed(1)
      )
      : null;

  const toggleLM = (code: string) => {
    setExpandedLM((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  const handleSaveNewLM = () => {
    const trimmed = newLMName.trim();
    if (!trimmed) {
      // Kosong -> tidak jadi diinput
      setIsAddingLM(false);
      setNewLMName("");
      return;
    }
    setState((prev) => {
      const currentList = prev.customLingkupMateriByKey[lmScopeKey] || [];
      const exists = currentList.some((x) => x.toLowerCase() === trimmed.toLowerCase());
      return {
        ...prev,
        customLingkupMateriByKey: {
          ...prev.customLingkupMateriByKey,
          [lmScopeKey]: exists ? currentList : [...currentList, trimmed],
        },
        selectedLingkupMateri: trimmed,
      };
    });
    setIsAddingLM(false);
    setNewLMName("");
  };

  const handleCommitRenameLM = (oldName: string, tpCount: number) => {
    const trimmed = editingLMValue.trim();
    setEditingLMCode(null);
    if (!trimmed || trimmed === oldName) return;

    setState((prev) => {
      const list = prev.customLingkupMateriByKey[lmScopeKey] || [];
      const updated = list.map((x) => (x === oldName ? trimmed : x));
      if (!updated.includes(trimmed) && tpCount === 0) updated.push(trimmed);
      return {
        ...prev,
        customLingkupMateriByKey: {
          ...prev.customLingkupMateriByKey,
          [lmScopeKey]: updated,
        },
        selectedLingkupMateri:
          prev.selectedLingkupMateri === oldName ? trimmed : prev.selectedLingkupMateri,
      };
    });

    if (tpCount > 0 && selectedSchoolInfo && selectedMapel) {
      const service = new LearningObjectiveService();
      service.renameLingkupMateri(
        {
          id_school_information: selectedSchoolInfo,
          id_mapel: selectedMapel,
          id_class: selectedClass || undefined,
          old_name: oldName,
          new_name: trimmed,
        },
        {
          onSuccess: () => {
            snackbar.success("Nama Lingkup Materi diperbarui");
            handleChangePeriod(selectedSchoolInfo);
          },
          onError: (err) => snackbar.error(err.message || "Gagal mengubah nama LM"),
        }
      );
    } else {
      snackbar.success("Nama Lingkup Materi diperbarui");
    }
  };

  const handleDeleteLM = (lmName: string, tpCount: number) => {
    if (tpCount > 0) {
      snackbar.warning("Hapus atau pindahkan TP di dalam Lingkup Materi ini terlebih dahulu");
      return;
    }
    setState((prev) => {
      const list = prev.customLingkupMateriByKey[lmScopeKey] || [];
      return {
        ...prev,
        customLingkupMateriByKey: {
          ...prev.customLingkupMateriByKey,
          [lmScopeKey]: list.filter((x) => x !== lmName),
        },
        selectedLingkupMateri:
          prev.selectedLingkupMateri === lmName ? "" : prev.selectedLingkupMateri,
      };
    });
    snackbar.success("Lingkup Materi dihapus");
  };

  return (
    <div className="space-y-4">
      {/* Top Pill Bar */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-xs">
            <span className="text-slate-400">Periode:</span>
            <select
              value={selectedSchoolInfo}
              onChange={(e) => handleChangePeriod(e.target.value)}
              disabled={periods.length === 0}
              className="bg-transparent font-bold text-slate-800 dark:text-zinc-100 focus:outline-none cursor-pointer"
            >
              {periods.map((si) => (
                <option key={si.id_school_information} value={si.id_school_information}>
                  {si.periode || si.name_school}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!selectedClass || !selectedMapel) {
              snackbar.warning("Harap memilih Kelas & Mata Pelajaran terlebih dahulu");
              return;
            }
            setIsAddingLM(true);
            setNewLMName("");
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <Add sx={{ fontSize: 17 }} />
          Tambah Lingkup Materi
        </button>
      </div>

      {/* Kartu Pilih Kelas sesuai jadwal yang disahkan */}
      <ScheduleClassCards
        teachingContext={teachingContext}
        selectedClass={selectedClass}
        selectedMapel={selectedMapel}
        onSelect={(idClass, idMapel) => {
          setSelectedClass(idClass);
          setSelectedMapel(idMapel);
          setState((prev) => ({ ...prev, selectedLingkupMateri: "" }));
        }}
      />

      {/* Inline Add Lingkup Materi Bar */}
      {isAddingLM && (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-2xl p-3.5 flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-bold text-blue-700 dark:text-blue-300">
            Nama Lingkup Materi Baru:
          </span>
          <input
            type="text"
            value={newLMName}
            onChange={(e) => setNewLMName(e.target.value)}
            onBlur={handleSaveNewLM}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveNewLM();
              if (e.key === "Escape") {
                setIsAddingLM(false);
                setNewLMName("");
              }
            }}
            placeholder="Contoh: Lingkup Materi 1 - Teks Naratif (kosong = batal)"
            autoFocus
            className="flex-1 min-w-[240px] px-3 py-1.5 rounded-xl border border-blue-300 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleSaveNewLM}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Check sx={{ fontSize: 15 }} />
            Tambah
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setIsAddingLM(false);
              setNewLMName("");
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 text-xs font-semibold cursor-pointer"
          >
            <Close sx={{ fontSize: 15 }} />
            Batal
          </button>
        </div>
      )}

      {/* Info Banner */}
      <div className="bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-blue-800 dark:text-blue-200">
          <InfoOutlined sx={{ fontSize: 16 }} />
          <span>
            Buat <b>Lingkup Materi</b> terlebih dahulu, lalu klik <b>Input TP</b> pada kartu LM
            untuk menyusun TP & Sub-TP.
          </span>
        </div>
        <span className="px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-blue-200 text-blue-600 text-[11px] font-semibold">
          Format Kurikulum Merdeka
        </span>
      </div>

      {isGradeLoading ? (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-400">
          Memuat rekap Lingkup Materi...
        </div>
      ) : (
        <>
          {/* 3 KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 shadow-2xs">
              <div className="text-xs text-slate-500">Lingkup Materi Aktif</div>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {lmSummaries.length}
                </span>
                <span className="text-xs text-slate-400">Modul Pembelajaran</span>
              </div>
              <div className="text-xs font-semibold text-blue-600 mt-1.5">
                • {tps.length} TP Terpetakan
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 shadow-2xs">
              <div className="text-xs text-slate-500">Rata-rata Nilai LM</div>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span className="text-3xl font-extrabold text-blue-600">
                  {overallAvg ?? "0.0"}
                </span>
                <span className="text-xs text-slate-400">/ 100 Skala</span>
              </div>
              <div
                className={`text-xs font-semibold mt-1.5 ${overallAvg !== null && overallAvg >= 75
                    ? "text-emerald-600"
                    : "text-slate-400"
                  }`}
              >
                •{" "}
                {overallAvg !== null && overallAvg >= 75
                  ? "Di atas standar kelulusan (75.0)"
                  : "Menunggu input nilai TP"}
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 shadow-2xs">
              <div className="text-xs text-slate-500">Kelengkapan Input Nilai</div>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {filledLMs.length} / {lmSummaries.length}
                </span>
                <span className="text-xs text-slate-400">Selesai diisi</span>
              </div>
              <div className="text-xs font-semibold text-amber-600 mt-1.5">
                •{" "}
                {lmSummaries.length - filledLMs.length === 0
                  ? "Semua modul terisi"
                  : `${lmSummaries.length - filledLMs.length} modul belum ada nilai`}
              </div>
            </div>
          </div>

          {/* Daftar Kartu Lingkup Materi */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Daftar Kartu Lingkup Materi
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-[11px] font-semibold">
                  Format Kurikulum Merdeka
                </span>
              </div>
            </div>

            {lmSummaries.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <div className="text-sm text-slate-400">
                  Belum ada Lingkup Materi pada mata pelajaran ini.
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddingLM(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <Add sx={{ fontSize: 16 }} />
                  Tambah Lingkup Materi Pertama
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {lmSummaries.map((lm) => {
                  const isOpen = expandedLM.has(lm.code);
                  return (
                    <div
                      key={lm.code}
                      className="rounded-xl border border-slate-200/80 dark:border-zinc-700 overflow-hidden"
                    >
                      <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-zinc-800/40">
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold ${lm.classAvg !== null
                                ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                                : "bg-blue-600 text-white"
                              }`}
                          >
                            {lm.code}
                          </span>
                          <div>
                            {editingLMCode === lm.code ? (
                              <input
                                type="text"
                                value={editingLMValue}
                                onChange={(e) => setEditingLMValue(e.target.value)}
                                onBlur={() => handleCommitRenameLM(lm.lingkupMateri, lm.tpCount)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter")
                                    handleCommitRenameLM(lm.lingkupMateri, lm.tpCount);
                                  if (e.key === "Escape") setEditingLMCode(null);
                                }}
                                autoFocus
                                className="px-2.5 py-1 rounded-lg border border-blue-300 bg-white dark:bg-zinc-900 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <span
                                  onClick={() => {
                                    setEditingLMCode(lm.code);
                                    setEditingLMValue(lm.lingkupMateri);
                                  }}
                                  title="Klik untuk ubah nama Lingkup Materi"
                                  className="text-sm font-bold text-slate-900 dark:text-white cursor-text hover:text-blue-600"
                                >
                                  {lm.lingkupMateri}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingLMCode(lm.code);
                                    setEditingLMValue(lm.lingkupMateri);
                                  }}
                                  title="Edit nama LM"
                                  className="p-0.5 text-slate-400 hover:text-blue-600 cursor-pointer"
                                >
                                  <Edit sx={{ fontSize: 14 }} />
                                </button>
                              </div>
                            )}
                            <div className="text-xs text-slate-400">
                              {lm.tpCount} TP Terhubung • {lm.filledStudents}/{lm.totalStudents}{" "}
                              siswa terisi
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <div className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 flex items-center gap-2">
                            <span className="text-xs text-slate-500">Total:</span>
                            <span className="text-sm font-extrabold text-blue-600">
                              {lm.classAvg ?? "0.0"}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-white dark:bg-zinc-900 border border-slate-200 text-[10px] text-slate-500 font-semibold">
                              Otomatis
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              if (!selectedClass || !selectedMapel) {
                                snackbar.warning(
                                  "Harap memilih Kelas & Mata Pelajaran terlebih dahulu"
                                );
                                return;
                              }
                              setState((prev) => ({
                                ...prev,
                                selectedLingkupMateri: lm.lingkupMateri,
                                filters: {
                                  ...prev.filters,
                                  id_school_information: selectedSchoolInfo || prev.filters.id_school_information,
                                  id_class: selectedClass,
                                  id_mapel: selectedMapel,
                                },
                              }));
                              onManageTPForLM
                                ? onManageTPForLM(lm.lingkupMateri)
                                : onOpenCreateTP();
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold cursor-pointer"
                          >
                            Input TP
                            <ArrowForward sx={{ fontSize: 14 }} />
                          </button>

                          {lm.tpCount === 0 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteLM(lm.lingkupMateri, lm.tpCount)}
                              title="Hapus Lingkup Materi"
                              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                            >
                              <DeleteOutlined sx={{ fontSize: 16 }} />
                            </button>
                          )}

                          {lm.tpNames.length > 0 && (
                            <button
                              type="button"
                              onClick={() => toggleLM(lm.code)}
                              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 cursor-pointer"
                            >
                              {isOpen ? (
                                <ExpandLess sx={{ fontSize: 18 }} />
                              ) : (
                                <ExpandMore sx={{ fontSize: 18 }} />
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {isOpen && lm.tpNames.length > 0 && (
                        <div className="px-4 py-3 bg-slate-50/60 dark:bg-zinc-800/40 border-t border-slate-100 dark:border-zinc-700">
                          <div className="text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                            Daftar TP Terhubung:
                          </div>
                          <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 dark:text-zinc-300">
                            {lm.tpNames.map((name, i) => (
                              <li key={i}>{name}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sebaran Nilai & Panduan Asesmen LM */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Assessment sx={{ fontSize: 18 }} className="text-blue-600" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Sebaran Nilai Per Lingkup Materi
                    </h3>
                  </div>
                  <span className="text-xs text-slate-400">{students.length} Siswa</span>
                </div>

                <div className="space-y-3.5">
                  {lmSummaries.map((lm) => (
                    <div key={`bar-${lm.code}`} className="space-y-1.5">
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="font-semibold text-slate-700 dark:text-zinc-200">
                          {lm.code}: {lm.lingkupMateri}
                        </span>
                        <span className="font-bold text-blue-600">
                          {lm.classAvg !== null ? `${lm.classAvg} / 100` : "0.0 (Menunggu Nilai)"}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all"
                          style={{ width: `${lm.classAvg ?? 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {onGoToGrades && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedClass || !selectedMapel) {
                        snackbar.warning("Harap memilih Kelas & Mata Pelajaran terlebih dahulu");
                        return;
                      }
                      const fallbackLM = state.selectedLingkupMateri || lmSummaries[0]?.lingkupMateri || "";
                      if (!fallbackLM) {
                        snackbar.warning("Buat atau pilih Lingkup Materi terlebih dahulu");
                        return;
                      }
                      setState((prev) => ({
                        ...prev,
                        selectedLingkupMateri: fallbackLM,
                        filters: {
                          ...prev.filters,
                          id_school_information: selectedSchoolInfo || prev.filters.id_school_information,
                          id_class: selectedClass,
                          id_mapel: selectedMapel,
                        },
                      }));
                      onGoToGrades();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs transition-colors"
                  >
                    Input Nilai
                    <ArrowForward sx={{ fontSize: 16 }} />
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 space-y-3 shadow-2xs">
              <div className="flex items-center gap-2">
                <VerifiedUser sx={{ fontSize: 18 }} className="text-blue-600" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Panduan Asesmen LM
                </h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Nilai Lingkup Materi adalah integrasi asesmen formatif per bab untuk mengisi ledger
                akhir Kurikulum Merdeka.
              </p>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-zinc-300">
                <li>• Nilai di bawah 75.0 memerlukan tindak lanjut remedial.</li>
                <li>• Total nilai otomatis read-only berdasar rata-rata TP yang terisi.</li>
                <li>• TP Opsional yang dikosongkan tidak mengurangi pembagi nilai.</li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default LingkupMateriView;
