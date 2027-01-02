import { useState } from "react";
import {
  Add,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  InfoOutlined,
  Layers,
  Person,
  Save,
  TableChart,
} from "@mui/icons-material";
import { Tooltip } from "@mui/material";
import useGradeInput from "./hook/useGradeInput";
import ScheduleClassCards from "../components/ScheduleClassCards";
import ImportExamScoreDialog from "./components/ImportExamScoreDialog";
import {
  buildFormatifMatrix,
  buildHierarchicalTPRows,
  calculateStudentFormatifStats,
  calculateStudentSummary,
  makeScoreKey,
  makeSemesterKey,
  parseScoreValue,
} from "./utils/gradeInputHelper";

interface GradeInputViewProps {
  onOpenCreateTP: () => void;
  onGoToLingkupMateri?: () => void;
}

const GradeInputView = ({ onOpenCreateTP, onGoToLingkupMateri }: GradeInputViewProps) => {
  const {
    selectedSchoolInfo,
    handleChangePeriod,
    selectedMapel,
    setSelectedMapel,
    selectedClass,
    setSelectedClass,
    scoreDrafts,
    dirtyCount,
    gradeSheet,
    isGradeLoading,
    isSavingGrades,
    teachingContext,
    handleScoreChange,
    handleSemesterChange,
    handleFillStandardScore,
    handleSaveAll,
    fetchGradeSheet,
  } = useGradeInput();

  const [viewMode, setViewMode] = useState<"student" | "matrix">("student");
  const [selectedStudentIdx, setSelectedStudentIdx] = useState(0);
  const [summaryMode, setSummaryMode] = useState<"avg" | "total">("avg");
  const [importExamType, setImportExamType] = useState<"uts" | "uas" | null>(null);

  const tps = gradeSheet?.tps || [];
  const students = gradeSheet?.students || [];
  const { lingkupGroups, flatColumns, totalFormatifCols } = buildFormatifMatrix(tps);
  const hierarchicalRows = buildHierarchicalTPRows(tps);
  const periods = teachingContext?.school_informations || [];

  const availableClasses = (() => {
    if (!teachingContext) return [];
    if (!selectedMapel) return teachingContext.classes || [];
    const linkedIds = new Set(
      (teachingContext.subject_class_links || [])
        .filter((l) => l.id_subject === selectedMapel)
        .map((l) => l.id_class)
    );
    if (linkedIds.size === 0) return teachingContext.classes || [];
    return (teachingContext.classes || []).filter((c) => linkedIds.has(c.id_class));
  })();

  const safeStudentIdx = Math.min(selectedStudentIdx, Math.max(0, students.length - 1));
  const currentStudent = students[safeStudentIdx] || null;
  const noSchedule = teachingContext && periods.length === 0;
  const hasSubColumns = flatColumns.some((c) => c.hasSub);

  const studentStats = currentStudent
    ? calculateStudentFormatifStats(currentStudent.id, flatColumns, scoreDrafts)
    : null;

  const progressPct =
    studentStats && studentStats.totalCount > 0
      ? Math.round((studentStats.filledCount / studentStats.totalCount) * 100)
      : 0;

  const getInitials = (name?: string) => {
    if (!name) return "S";
    const parts = name.trim().split(/\s+/);
    return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "S";
  };

  return (
    <div className="space-y-4">
      {/* Top Pill Context + Student Selector Card — sesuai Mockup 1 & 4 */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-4 sm:p-5 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Pill Periode */}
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

            {/* Pill Guru */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-xs">
              <span className="text-slate-400">Guru:</span>
              <span className="font-bold text-slate-800 dark:text-zinc-100">
                {teachingContext?.guru?.name || "-"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedClass && selectedMapel && (
              <>
                <button
                  type="button"
                  onClick={() => setImportExamType("uts")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold cursor-pointer"
                >
                  <CloudUpload sx={{ fontSize: 15 }} />
                  Import Nilai UTS
                </button>
                <button
                  type="button"
                  onClick={() => setImportExamType("uas")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/40 text-xs font-semibold cursor-pointer"
                >
                  <CloudUpload sx={{ fontSize: 15 }} />
                  Import Nilai UAS
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onOpenCreateTP}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-semibold cursor-pointer"
            >
              <Add sx={{ fontSize: 15 }} />
              Tambah TP
            </button>
          </div>
        </div>

        {/* Kartu Pilih Kelas sesuai jadwal yang disahkan */}
        <ScheduleClassCards
          teachingContext={teachingContext}
          selectedClass={selectedClass}
          selectedMapel={selectedMapel}
          onSelect={(idClass, idMapel) => {
            setSelectedClass(idClass);
            setSelectedMapel(idMapel);
            setSelectedStudentIdx(0);
          }}
        />

        {/* Student Selector Row */}
        {students.length > 0 && (
          <div className="pt-3.5 border-t border-slate-100 dark:border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-medium text-slate-500">Siswa:</span>
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-800">
                <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center text-xs font-bold">
                  {getInitials(currentStudent?.name)}
                </div>
                <select
                  value={safeStudentIdx}
                  onChange={(e) => {
                    setSelectedStudentIdx(Number(e.target.value));
                    setViewMode("student");
                  }}
                  className="bg-transparent text-sm font-bold text-slate-800 dark:text-white focus:outline-none cursor-pointer pr-2"
                >
                  {students.map((st, idx) => {
                    const sName =
                      st.name || `${st.first_name || ""} ${st.last_name || ""}`.trim();
                    return (
                      <option key={st.id} value={idx}>
                        {sName} {st.nis ? `• NIS ${st.nis}` : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSelectedStudentIdx((i) => Math.max(0, i - 1))}
                  disabled={safeStudentIdx <= 0}
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-zinc-700 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft sx={{ fontSize: 18 }} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedStudentIdx((i) => Math.min(students.length - 1, i + 1))
                  }
                  disabled={safeStudentIdx >= students.length - 1}
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-zinc-700 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight sx={{ fontSize: 18 }} />
                </button>
              </div>

              <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => setViewMode("student")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                    viewMode === "student"
                      ? "bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-xs"
                      : "text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Person sx={{ fontSize: 15 }} />
                  Mode Per Siswa
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("matrix")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                    viewMode === "matrix"
                      ? "bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-xs"
                      : "text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <TableChart sx={{ fontSize: 15 }} />
                  Buku Induk ({students.length})
                </button>
              </div>
            </div>

            {viewMode === "student" && studentStats && (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-800 dark:text-white">
                    {studentStats.filledCount} / {studentStats.totalCount} TP Terisi
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-600">
                    {progressPct}% Lengkap
                  </div>
                </div>
                <div className="w-24 h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Content */}
      {noSchedule ? (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 text-sm text-amber-800 dark:text-amber-300">
          Anda belum terdaftar pada jadwal mengajar untuk periode ini.
        </div>
      ) : isGradeLoading ? (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-12 text-center text-sm text-slate-400">
          Memuat lembar nilai siswa...
        </div>
      ) : !selectedMapel || !selectedClass ? (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-2xl p-4 text-sm text-blue-800 dark:text-blue-300">
          Pilih Mata Pelajaran dan Kelas sesuai jadwal Anda.
        </div>
      ) : flatColumns.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-700 p-10 text-center space-y-3">
          <div className="text-base font-bold text-slate-800 dark:text-white">
            Belum ada TP aktif untuk Mapel & Kelas ini
          </div>
          <button
            type="button"
            onClick={onOpenCreateTP}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer"
          >
            <Add sx={{ fontSize: 17 }} />
            Tambah Tujuan Pembelajaran
          </button>
        </div>
      ) : students.length === 0 ? (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 text-sm text-amber-800 dark:text-amber-300">
          Belum ada siswa yang terdaftar pada kelas ini.
        </div>
      ) : viewMode === "student" && currentStudent ? (
        <div className="space-y-4">
          {/* Blue Info Banner */}
          <div className="bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-blue-800 dark:text-blue-200">
              <InfoOutlined sx={{ fontSize: 16 }} />
              <span>
                Daftar Tujuan Pembelajaran tersinkronisasi otomatis dari master TP. Masukkan nilai
                formatif (0–100) pada kolom yang tersedia.
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white dark:bg-zinc-900 border border-blue-200 text-blue-600 text-[11px] font-semibold">
              Sinkron Aktif
            </span>
          </div>

          {/* Tabel Input Nilai Formatif Hierarkis — sesuai Mockup 1 & 4 */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-zinc-800/60 text-slate-500 dark:text-zinc-400 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200/80 dark:border-zinc-800">
                    <th className="px-4 py-3 text-left w-28">Kode TP</th>
                    <th className="px-3 py-3 text-left w-28">Status</th>
                    <th className="px-4 py-3 text-left">Bunyi Tujuan Pembelajaran</th>
                    <th className="px-4 py-3 text-center w-44">Nilai Formatif (0-100)</th>
                  </tr>
                </thead>
                <tbody>
                  {hierarchicalRows.map((row) => {
                    let parentAutoAvg: string | null = null;
                    if (row.isParentWithSubs) {
                      const childNums = row.childKeys
                        .map((ck) =>
                          parseScoreValue(
                            scoreDrafts[makeScoreKey(currentStudent.id, ck.id_tp, ck.id_sub_tp)] ??
                            ""
                          )
                        )
                        .filter((n): n is number => n !== null);
                      parentAutoAvg =
                        childNums.length > 0
                          ? (childNums.reduce((a, b) => a + b, 0) / childNums.length).toFixed(1)
                          : "-";
                    }

                    const directVal = row.isParentWithSubs
                      ? ""
                      : scoreDrafts[
                      makeScoreKey(currentStudent.id, row.id_tp, row.id_sub_tp)
                      ] ?? "";

                    return (
                      <tr
                        key={row.key}
                        className="border-b border-slate-100 dark:border-zinc-800 hover:bg-slate-50/70 dark:hover:bg-zinc-800/30"
                      >
                        <td className="px-4 py-3 align-middle">
                          {row.depth === 0 ? (
                            <span className="inline-block px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-bold text-xs">
                              {row.code}
                            </span>
                          ) : (
                            <span
                              className="text-slate-400 font-mono text-xs"
                              style={{ paddingLeft: `${row.depth * 14}px` }}
                            >
                              └ {row.code}
                            </span>
                          )}
                        </td>

                        <td className="px-3 py-3 align-middle">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${row.isOptional
                              ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                              : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                              }`}
                          >
                            {row.isOptional ? "Opsional" : "Wajib"}
                          </span>
                        </td>

                        <td className="px-4 py-3 align-middle">
                          <div
                            className={`text-slate-800 dark:text-zinc-100 ${row.depth === 0 ? "font-semibold" : "font-normal text-slate-600"
                              } ${row.isOptional ? "italic" : ""}`}
                          >
                            {row.name}
                          </div>
                          {row.depth === 0 && (
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {row.lingkupMateri}
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-2.5 align-middle text-center">
                          {row.isParentWithSubs ? (
                            <span className="inline-block w-24 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 font-bold text-sm">
                              {parentAutoAvg}
                            </span>
                          ) : (
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step="0.5"
                              value={directVal}
                              placeholder="-"
                              onChange={(e) =>
                                handleScoreChange(
                                  currentStudent.id,
                                  row.id_tp,
                                  row.id_sub_tp,
                                  e.target.value
                                )
                              }
                              className="w-24 text-center py-1.5 px-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 font-bold text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Nilai Asesmen Semester (Sumatif UTS & UAS) — sesuai Mockup 4 */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 space-y-4 shadow-2xs">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Nilai Asesmen Semester (Sumatif UTS & UAS)
              </h3>
              <p className="text-xs text-slate-500">
                Input nilai tengah semester (UTS) dan ujian akhir semester (UAS) untuk{" "}
                <b>{currentStudent.name}</b>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* UTS */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800/40 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                    ASESMEN 1
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-500 dark:text-zinc-400 text-[10px] font-semibold">
                    Bobot 25%
                  </span>
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Nilai UTS (Tengah Semester)
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Evaluasi capaian materi paruh pertama semester.
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-zinc-700">
                  <span className="text-xs text-slate-500">Skor Diperoleh:</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={scoreDrafts[makeSemesterKey(currentStudent.id, "uts")] ?? ""}
                      placeholder="-"
                      onChange={(e) =>
                        handleSemesterChange(currentStudent.id, "uts", e.target.value)
                      }
                      className="w-20 text-center py-1 px-2 rounded-lg border border-slate-200 bg-white dark:bg-zinc-900 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-xs text-slate-400">/100</span>
                  </div>
                </div>
              </div>

              {/* UAS */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800/40 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">
                    ASESMEN 2
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-500 dark:text-zinc-400 text-[10px] font-semibold">
                    Bobot 25%
                  </span>
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Nilai UAS (Akhir Semester)
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Evaluasi sumatif komprehensif akhir semester.
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-zinc-700">
                  <span className="text-xs text-slate-500">Skor Diperoleh:</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={scoreDrafts[makeSemesterKey(currentStudent.id, "uas")] ?? ""}
                      placeholder="-"
                      onChange={(e) =>
                        handleSemesterChange(currentStudent.id, "uas", e.target.value)
                      }
                      className="w-20 text-center py-1 px-2 rounded-lg border border-slate-200 bg-white dark:bg-zinc-900 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-xs text-slate-400">/100</span>
                  </div>
                </div>
              </div>

              {/* Estimasi Akhir */}
              <div className="p-4 rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-blue-600 uppercase">
                    ESTIMASI AKHIR
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${studentStats?.estimasiAkhir !== null &&
                      (studentStats?.estimasiAkhir ?? 0) >= 75
                      ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                      : "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
                      }`}
                  >
                    {studentStats?.estimasiAkhir !== null &&
                      (studentStats?.estimasiAkhir ?? 0) >= 75
                      ? "Lulus"
                      : "Pantau"}
                  </span>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Prediksi Nilai Rapor Akhir</div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-extrabold text-blue-600">
                      {studentStats?.estimasiAkhir !== null ? studentStats?.estimasiAkhir : "-"}
                    </span>
                    <span className="text-xs text-slate-400">/ 100</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Kombinasi: 50% Formatif + 25% UTS + 25% UAS
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-blue-200/70 dark:border-blue-900">
                  <span className="text-xs text-slate-500">Predikat Mutu:</span>
                  <span className="text-xs font-bold text-blue-700">
                    {studentStats?.predikat || "-"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Ringkasan Skor Formatif & Manajemen Lingkup Bab — sesuai Mockup 1 & 4 */}
          {studentStats && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 space-y-4 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 uppercase">
                      Agregasi Nilai
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Ringkasan Skor Formatif
                    </h3>
                  </div>

                  <div className="inline-flex rounded-xl bg-slate-100 dark:bg-zinc-800 p-1 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setSummaryMode("avg")}
                      className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${summaryMode === "avg"
                        ? "bg-white dark:bg-zinc-700 text-blue-600 shadow-2xs"
                        : "text-slate-500"
                        }`}
                    >
                      Rata-rata Rapor
                    </button>
                    <button
                      type="button"
                      onClick={() => setSummaryMode("total")}
                      className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${summaryMode === "total"
                        ? "bg-white dark:bg-zinc-700 text-blue-600 shadow-2xs"
                        : "text-slate-500"
                        }`}
                    >
                      Akumulasi Total
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl border border-slate-200/80 dark:border-zinc-700 bg-slate-50/40 dark:bg-zinc-800/30">
                    <div className="text-xs text-slate-500">Rata-rata Formatif</div>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-extrabold text-blue-600">
                        {studentStats.rataRataFormatif ?? "-"}
                      </span>
                      <span className="text-xs text-slate-400">/ 100</span>
                    </div>
                    <div className="text-[11px] text-emerald-600 font-semibold mt-1">
                      {(studentStats.rataRataFormatif ?? 0) >= 75 ? "Tuntas Mutu" : "Perlu Pantau"}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200/80 dark:border-zinc-700 bg-slate-50/40 dark:bg-zinc-800/30">
                    <div className="text-xs text-slate-500">Akumulasi Total</div>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        {studentStats.totalScore}
                      </span>
                      <span className="text-xs text-slate-400">/ {studentStats.maxPoints} Pts</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {studentStats.wajibTotal} Wajib + {studentStats.opsionalCount} Opsional
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200/80 dark:border-zinc-700 bg-slate-50/40 dark:bg-zinc-800/30">
                    <div className="text-xs text-slate-500">Kesesuaian KKM (75)</div>
                    <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                      {studentStats.kkmCompliancePct}%
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      Capaian butir TP Wajib
                    </div>
                  </div>
                </div>

                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/70 dark:border-zinc-700 flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-300">
                  <CheckCircle sx={{ fontSize: 16 }} className="text-blue-600" />
                  <span>
                    <b>Status:</b> {studentStats.filledCount} dari {studentStats.totalCount} TP
                    terisi dan siap disinkronkan ke buku nilai semester.
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleFillStandardScore(currentStudent.id, flatColumns, "85")}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-slate-50 cursor-pointer"
                  >
                    Isi Nilai Standar (85)
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveAll(flatColumns)}
                    disabled={isSavingGrades || dirtyCount === 0}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-50 cursor-pointer shadow-xs"
                  >
                    <Save sx={{ fontSize: 16 }} />
                    {isSavingGrades
                      ? "Menyimpan..."
                      : dirtyCount > 0
                        ? `Simpan Nilai Formatif (${dirtyCount})`
                        : "Simpan Nilai Formatif"}
                  </button>
                </div>
              </div>

              {/* Right Side: Manajemen Lingkup Bab */}
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                      LINGKUP MATERI
                    </span>
                    <Layers sx={{ fontSize: 18 }} className="text-blue-500" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Manajemen Lingkup Bab
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Perlu memperluas topik pembelajaran atau melihat rekap per bab? Kelola daftar
                    bab pada halaman Lingkup Materi.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/70 dark:border-zinc-700 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Lingkup Aktif:</span>
                    <span className="font-bold text-slate-800 dark:text-white">
                      {lingkupGroups.length} Bab
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Kapasitas Evaluasi:</span>
                    <span className="font-bold text-blue-600">{tps.length} TP</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onGoToLingkupMateri || onOpenCreateTP}
                  className="w-full py-2.5 rounded-xl border border-blue-200 text-blue-600 hover:bg-blue-50 text-xs font-semibold cursor-pointer"
                >
                  Lihat Lingkup Materi
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ─── MODE BUKU INDUK (MATRIX SEMUA SISWA) ──────────────────────────── */
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 overflow-hidden shadow-2xs">
          <div className="px-4 py-3 bg-slate-50 dark:bg-zinc-800/60 border-b border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-500">
              Mode Buku Induk • LM = Total Nilai TP / Jumlah TP terisi • Sumatif Akhir = Total LM /
              Jumlah LM
            </span>
            <button
              type="button"
              onClick={() => handleSaveAll(flatColumns)}
              disabled={isSavingGrades || dirtyCount === 0}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              <Save sx={{ fontSize: 15 }} />
              {isSavingGrades
                ? "Menyimpan..."
                : dirtyCount > 0
                  ? `Simpan (${dirtyCount})`
                  : "Simpan Nilai"}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200">
                  <th
                    rowSpan={hasSubColumns ? 4 : 3}
                    className="border border-slate-200 dark:border-zinc-700 px-2 py-2 text-center w-10 sticky left-0 z-20 bg-slate-100 dark:bg-zinc-800"
                  >
                    No
                  </th>
                  <th
                    rowSpan={hasSubColumns ? 4 : 3}
                    className="border border-slate-200 dark:border-zinc-700 px-3 py-2 text-left min-w-[180px] sticky left-10 z-20 bg-slate-100 dark:bg-zinc-800"
                  >
                    Nama Siswa
                  </th>
                  <th
                    rowSpan={hasSubColumns ? 4 : 3}
                    className="border border-slate-200 dark:border-zinc-700 px-2 py-2 text-center w-12"
                  >
                    L/P
                  </th>
                  <th
                    colSpan={totalFormatifCols}
                    className="border border-slate-200 dark:border-zinc-700 px-2 py-1.5 text-center font-bold uppercase"
                  >
                    FORMATIF
                  </th>
                  <th
                    colSpan={lingkupGroups.length}
                    rowSpan={hasSubColumns ? 2 : 1}
                    className="border border-slate-200 dark:border-zinc-700 px-2 py-1.5 text-center font-bold uppercase bg-emerald-50"
                  >
                    SUMATIF LM
                  </th>
                  <th
                    rowSpan={hasSubColumns ? 4 : 3}
                    className="border border-slate-200 dark:border-zinc-700 px-2 py-1.5 text-center font-bold uppercase bg-blue-50 min-w-[85px]"
                  >
                    SUMATIF AKHIR
                  </th>
                  <th
                    rowSpan={hasSubColumns ? 4 : 3}
                    className="border border-slate-200 dark:border-zinc-700 px-2 py-1.5 text-center font-bold uppercase bg-purple-50 min-w-[80px]"
                  >
                    UTS
                  </th>
                  <th
                    rowSpan={hasSubColumns ? 4 : 3}
                    className="border border-slate-200 dark:border-zinc-700 px-2 py-1.5 text-center font-bold uppercase bg-purple-50 min-w-[80px]"
                  >
                    UAS
                  </th>
                </tr>

                <tr className="bg-slate-50 dark:bg-zinc-800/80">
                  {lingkupGroups.map((lg, idx) => (
                    <th
                      key={`fmt-${idx}`}
                      colSpan={lg.colSpan}
                      className="border border-slate-200 dark:border-zinc-700 px-2 py-1 text-center font-semibold"
                    >
                      <Tooltip title={lg.lingkupMateri} arrow placement="top">
                        <span className="cursor-help underline decoration-dotted decoration-slate-400">
                          LM-{idx + 1}
                        </span>
                      </Tooltip>
                    </th>
                  ))}
                  {!hasSubColumns &&
                    lingkupGroups.map((lg, idx) => (
                      <th
                        key={`sum-${idx}`}
                        rowSpan={2}
                        className="border border-slate-200 dark:border-zinc-700 px-2 py-1 text-center font-semibold bg-emerald-50/70 min-w-[65px]"
                      >
                        <Tooltip title={`Sumatif ${lg.lingkupMateri}`} arrow placement="top">
                          <span className="cursor-help underline decoration-dotted decoration-emerald-500">
                            LM-{idx + 1}
                          </span>
                        </Tooltip>
                      </th>
                    ))}
                </tr>

                <tr className="bg-white dark:bg-zinc-900">
                  {lingkupGroups.flatMap((lg) =>
                    lg.tps.map(({ tp, columns }, tpIdx) => (
                      <th
                        key={tp.id}
                        colSpan={columns.length}
                        rowSpan={hasSubColumns && !columns[0]?.hasSub ? 2 : 1}
                        className="border border-slate-200 dark:border-zinc-700 px-2 py-1.5 text-center font-bold text-blue-700 dark:text-blue-300 min-w-[68px]"
                      >
                        <Tooltip title={tp.name} arrow placement="top">
                          <span className="cursor-help underline decoration-dotted decoration-blue-400">
                            TP{tpIdx + 1}
                          </span>
                        </Tooltip>
                      </th>
                    ))
                  )}
                  {hasSubColumns &&
                    lingkupGroups.map((lg, idx) => (
                      <th
                        key={`sum-sub-${idx}`}
                        rowSpan={2}
                        className="border border-slate-200 dark:border-zinc-700 px-2 py-1 text-center font-semibold bg-emerald-50/70 min-w-[65px]"
                      >
                        <Tooltip title={`Sumatif ${lg.lingkupMateri}`} arrow placement="top">
                          <span className="cursor-help underline decoration-dotted decoration-emerald-500">
                            LM-{idx + 1}
                          </span>
                        </Tooltip>
                      </th>
                    ))}
                </tr>

                {hasSubColumns && (
                  <tr className="bg-blue-50/50 dark:bg-blue-950/20">
                    {lingkupGroups.flatMap((lg) =>
                      lg.tps.flatMap(({ columns }, tpIdx) =>
                        columns
                          .filter((c) => c.hasSub)
                          .map((col, subIdx) => (
                            <th
                              key={col.key}
                              className="border border-slate-200 dark:border-zinc-700 px-2 py-1 text-center font-semibold text-xs text-slate-600 min-w-[68px]"
                            >
                              <Tooltip
                                title={`${col.tpName} — ${col.subName}`}
                                arrow
                                placement="top"
                              >
                                <span className="cursor-help underline decoration-dotted decoration-slate-400">
                                  TP{tpIdx + 1}.{subIdx + 1}
                                </span>
                              </Tooltip>
                            </th>
                          ))
                      )
                    )}
                  </tr>
                )}
              </thead>

              <tbody>
                {students.map((st, idx) => {
                  const fullName =
                    st.name || `${st.first_name || ""} ${st.last_name || ""}`.trim();
                  const { lmValues, sumatifAkhir } = calculateStudentSummary(
                    st.id,
                    lingkupGroups,
                    scoreDrafts
                  );
                  return (
                    <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/40">
                      <td className="border border-slate-200 dark:border-zinc-700 px-2 py-1.5 text-center sticky left-0 z-10 bg-white dark:bg-zinc-900">
                        {idx + 1}
                      </td>
                      <td className="border border-slate-200 dark:border-zinc-700 px-3 py-1.5 font-medium sticky left-10 z-10 bg-white dark:bg-zinc-900">
                        {fullName}
                      </td>
                      <td className="border border-slate-200 dark:border-zinc-700 px-2 py-1.5 text-center">
                        {st.gender || "-"}
                      </td>
                      {flatColumns.map((col) => {
                        const key = makeScoreKey(st.id, col.id_tp, col.id_sub_tp);
                        return (
                          <td
                            key={col.key}
                            className="border border-slate-200 dark:border-zinc-700 p-1 text-center"
                          >
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={scoreDrafts[key] ?? ""}
                              placeholder="-"
                              onChange={(e) =>
                                handleScoreChange(st.id, col.id_tp, col.id_sub_tp, e.target.value)
                              }
                              className="w-14 text-center py-1 rounded border border-slate-200 bg-transparent text-xs"
                            />
                          </td>
                        );
                      })}
                      {lmValues.map((v, lIdx) => (
                        <td
                          key={lIdx}
                          className="border border-slate-200 dark:border-zinc-700 px-2 py-1.5 text-center font-semibold bg-emerald-50/40"
                        >
                          {v !== null ? v : "-"}
                        </td>
                      ))}
                      <td className="border border-slate-200 dark:border-zinc-700 px-2 py-1.5 text-center font-bold bg-blue-50/40">
                        {sumatifAkhir !== null ? sumatifAkhir : "-"}
                      </td>
                      <td className="border border-slate-200 dark:border-zinc-700 p-1 text-center bg-purple-50/30">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={scoreDrafts[makeSemesterKey(st.id, "uts")] ?? ""}
                          placeholder="-"
                          onChange={(e) => handleSemesterChange(st.id, "uts", e.target.value)}
                          className="w-14 text-center py-1 rounded border border-slate-200 bg-transparent text-xs"
                        />
                      </td>
                      <td className="border border-slate-200 dark:border-zinc-700 p-1 text-center bg-purple-50/30">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={scoreDrafts[makeSemesterKey(st.id, "uas")] ?? ""}
                          placeholder="-"
                          onChange={(e) => handleSemesterChange(st.id, "uas", e.target.value)}
                          className="w-14 text-center py-1 rounded border border-slate-200 bg-transparent text-xs"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {importExamType && (
        <ImportExamScoreDialog
          open={Boolean(importExamType)}
          examType={importExamType}
          idSchoolInformation={selectedSchoolInfo}
          idClass={selectedClass}
          idMapel={selectedMapel}
          className={
            availableClasses.find((c) => c.id_class === selectedClass)?.name ||
            teachingContext?.classes?.find((c) => c.id_class === selectedClass)?.name ||
            "-"
          }
          mapelName={
            teachingContext?.subjects?.find((m) => m.id_subject === selectedMapel)?.name || "-"
          }
          onClose={() => setImportExamType(null)}
          onImported={() => {
            fetchGradeSheet(selectedSchoolInfo, selectedClass, selectedMapel);
          }}
        />
      )}
    </div>
  );
};

export default GradeInputView;
