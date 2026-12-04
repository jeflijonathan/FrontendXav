import { Class, CheckCircle, MenuBook } from "@mui/icons-material";
import type { TeachingContextModel } from "@api/learningObjective/model";

interface ScheduleClassCardsProps {
  teachingContext: TeachingContextModel | null;
  selectedClass: string;
  selectedMapel: string;
  onSelect: (idClass: string, idMapel: string) => void;
}

const ScheduleClassCards = ({
  teachingContext,
  selectedClass,
  selectedMapel,
  onSelect,
}: ScheduleClassCardsProps) => {
  if (!teachingContext) return null;

  const links = teachingContext.subject_class_links || [];
  const classMap = new Map((teachingContext.classes || []).map((c) => [c.id_class, c]));
  const subjectMap = new Map((teachingContext.subjects || []).map((s) => [s.id_subject, s]));

  const cards = links
    .map((l) => {
      const cls = classMap.get(l.id_class);
      const subj = subjectMap.get(l.id_subject || l.id_mapel || "");
      if (!cls || !subj) return null;
      return {
        id_class: cls.id_class,
        className: cls.name,
        kelas: cls.kelas,
        id_subject: subj.id_subject,
        subjectName: subj.name,
        codeSubject: subj.code_subject,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (cards.length === 0) {
    return (
      <div className="bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
        Belum ada kelas & mata pelajaran pada jadwal yang disahkan untuk Anda di periode ini.
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-4 space-y-2.5 shadow-2xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Pilih Kelas & Mapel (Sesuai Jadwal Disahkan)
        </span>
        <span className="text-[11px] font-semibold text-emerald-600">
          {cards.length} Kelas Diampu
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {cards.map((card) => {
          const isSelected =
            selectedClass === card.id_class && selectedMapel === card.id_subject;
          return (
            <button
              key={`${card.id_class}-${card.id_subject}`}
              type="button"
              onClick={() => onSelect(card.id_class, card.id_subject)}
              className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                isSelected
                  ? "bg-blue-50/80 dark:bg-blue-950/40 border-blue-500 ring-1 ring-blue-500 shadow-2xs"
                  : "bg-slate-50/60 dark:bg-zinc-800/50 border-slate-200 dark:border-zinc-700 hover:border-blue-300 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5">
                  <Class
                    sx={{ fontSize: 16 }}
                    className={isSelected ? "text-blue-600" : "text-slate-400"}
                  />
                  <span
                    className={`text-sm font-bold ${
                      isSelected ? "text-blue-700 dark:text-blue-300" : "text-slate-800 dark:text-white"
                    }`}
                  >
                    {card.className}
                  </span>
                </div>
                {isSelected && <CheckCircle sx={{ fontSize: 16 }} className="text-blue-600" />}
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-300">
                <MenuBook sx={{ fontSize: 14 }} className="text-slate-400" />
                <span className="font-medium truncate">{card.subjectName}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ScheduleClassCards;
