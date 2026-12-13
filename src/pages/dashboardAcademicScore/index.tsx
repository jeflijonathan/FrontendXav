import { useEffect, useState } from "react";
import { CheckCircle, FolderCopy, Grading, ListAlt } from "@mui/icons-material";
import AcademicScoreTable from "./List/AcademicScoreTable";
import CreateTPCardDialog from "./Create/CreateTPCardDialog";
import GradeInputView from "./GradeInput/GradeInputView";
import LingkupMateriView from "./LingkupMateri/LingkupMateriView";
import useTPList from "./List/hook/useTPList";
import useDashboardAcademicScoreStore from "./store";

const DashboardAcademicScore = () => {
  const [activeTab, setActiveTab] = useState<"lm" | "tp" | "grades">("lm");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { fetchTeachingContext } = useTPList();
  const { setState } = useDashboardAcademicScoreStore();

  useEffect(() => {
    fetchTeachingContext();
  }, []);

  const handleOpenTPForLM = (lmName: string) => {
    setState((prev) => ({
      ...prev,
      selectedLingkupMateri: lmName,
    }));
    setActiveTab("tp");
  };

  const handleTabClick = (key: "lm" | "tp" | "grades") => {
    // Langkah 2 & 3 hanya dibuka dari Lingkup Materi / tombol alur kerja, bukan klik langsung pada stepper
    if (key === "lm") {
      setActiveTab("lm");
    }
  };

  const navItems: Array<{
    key: "lm" | "tp" | "grades";
    step: string;
    label: string;
    icon: React.ReactNode;
  }> = [
    { key: "lm", step: "1", label: "Lingkup Materi", icon: <FolderCopy sx={{ fontSize: 18 }} /> },
    { key: "tp", step: "2", label: "Input TP", icon: <ListAlt sx={{ fontSize: 18 }} /> },
    { key: "grades", step: "3", label: "Nilai Formatif", icon: <Grading sx={{ fontSize: 18 }} /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 -m-4 sm:-m-6 p-4 sm:p-6 space-y-5">
      {/* Top Bar */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
            Kurikulum Merdeka
          </span>
          <span className="text-slate-300 dark:text-zinc-700">|</span>
          <span className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 font-medium">
            1. Lingkup Materi → 2. Input TP → 3. Nilai Formatif
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 text-xs font-semibold self-start md:self-auto">
          <CheckCircle sx={{ fontSize: 14 }} />
          Tersimpan & Sinkron
        </div>
      </div>

      {/* Stepper Alur Kerja (1. Lingkup Materi -> 2. Input TP -> 3. Nilai Formatif) */}
      <div className="flex flex-wrap items-center gap-2">
        {navItems.map((item) => {
          const isActive = activeTab === item.key;
          const isClickable = item.key === "lm" && activeTab !== "lm";
          return (
            <button
              key={item.key}
              type="button"
              disabled={!isClickable && !isActive}
              onClick={() => isClickable && handleTabClick(item.key)}
              title={
                item.key !== "lm"
                  ? "Buka melalui tombol pada Lingkup Materi"
                  : isClickable
                  ? "Kembali ke Lingkup Materi"
                  : undefined
              }
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm"
                  : isClickable
                  ? "bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border border-slate-200/80 dark:border-zinc-800 hover:bg-slate-50 cursor-pointer"
                  : "bg-slate-100/80 dark:bg-zinc-900/50 text-slate-400 border border-slate-200/60 dark:border-zinc-800 cursor-default"
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                  isActive ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                }`}
              >
                {item.step}
              </span>
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Active View */}
      {activeTab === "lm" && (
        <LingkupMateriView
          onOpenCreateTP={() => setActiveTab("tp")}
          onManageTPForLM={handleOpenTPForLM}
          onGoToGrades={() => setActiveTab("grades")}
        />
      )}
      {activeTab === "tp" && (
        <AcademicScoreTable
          onOpenCreateTP={() => setIsCreateOpen(true)}
          onGoToGrades={() => setActiveTab("grades")}
        />
      )}
      {activeTab === "grades" && (
        <GradeInputView
          onOpenCreateTP={() => setActiveTab("tp")}
          onGoToLingkupMateri={() => setActiveTab("lm")}
        />
      )}

      <CreateTPCardDialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </div>
  );
};

export default DashboardAcademicScore;
