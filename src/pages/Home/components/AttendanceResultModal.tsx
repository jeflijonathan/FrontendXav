import React from "react";
import { useNavigate } from "react-router-dom";
import type { PublicAttendanceCheckResponse } from "../../../api/dailyAttendance/model";

interface AttendanceResultModalProps {
  result: PublicAttendanceCheckResponse | null;
  onClose: () => void;
}

const maskName = (name?: string | null): string => {
  if (!name || name === "-") return "-";
  if (name.includes("*")) return name;
  return name
    .trim()
    .split(/\s+/)
    .map((p) => {
      if (p.length <= 1) return "*";
      if (p.length === 2) return `${p[0]}*`;
      return `${p.slice(0, 2)}${"*".repeat(p.length - 2)}`;
    })
    .join(" ");
};

const maskNisn = (nisn?: string | null): string => {
  if (!nisn || nisn === "-") return "-";
  if (nisn.includes("*")) return nisn;
  const val = nisn.trim();
  if (val.length >= 6) {
    return `${val.slice(0, 3)}${"*".repeat(Math.max(val.length - 6, 3))}${val.slice(-3)}`;
  }
  return `${val.slice(0, 2)}${"*".repeat(Math.max(val.length - 2, 2))}`;
};

const AttendanceResultModal: React.FC<AttendanceResultModalProps> = ({ result, onClose }) => {
  const navigate = useNavigate();

  if (!result) return null;

  const { status_category } = result.evaluation;

  const pctColorClass =
    status_category === "CRITICAL"
      ? "text-red-600 dark:text-red-400"
      : status_category === "WARNING"
      ? "text-amber-600 dark:text-amber-400"
      : status_category === "GOOD"
      ? "text-emerald-600 dark:text-emerald-400"
      : "text-slate-500 dark:text-slate-400";

  const barColorClass =
    status_category === "CRITICAL"
      ? "bg-red-500"
      : status_category === "WARNING"
      ? "bg-amber-500"
      : status_category === "GOOD"
      ? "bg-emerald-500"
      : "bg-slate-400";

  const evalBoxClass =
    status_category === "CRITICAL"
      ? "border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40"
      : status_category === "WARNING"
      ? "border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40"
      : status_category === "GOOD"
      ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40"
      : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40";

  const evalIconClass =
    status_category === "CRITICAL"
      ? "text-red-600 dark:text-red-400"
      : status_category === "WARNING"
      ? "text-amber-600 dark:text-amber-400"
      : status_category === "GOOD"
      ? "text-emerald-600 dark:text-emerald-400"
      : "text-slate-600 dark:text-slate-400";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0f1d32] border border-[#c4c6cf] dark:border-[#2e486c] shadow-2xl text-[#0b1c30] dark:text-[#eaf1ff]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#0d2b4e] text-white border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#fdba45]">fact_check</span>
            </div>
            <div>
              <h3 className="font-jakarta text-[17px] font-bold">
                Rekapitulasi Kehadiran Siswa
              </h3>
              <p className="text-[12px] text-[#aec8f3]">
                {result.student.school_name} • Periode {result.student.periode}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#aec8f3] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Student Identity */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#f8f9ff] dark:bg-[#132540] border border-[#c4c6cf]/60 dark:border-[#2e486c] p-4">
            <div>
              <div className="text-[18px] font-bold text-[#001631] dark:text-white">
                {maskName(result.student.name)}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#43474e] dark:text-[#aec8f3]">
                <span>Kelas: <strong className="text-[#001631] dark:text-white">{result.student.class_name}</strong></span>
                <span>NISN: <strong className="text-[#001631] dark:text-white">{maskNisn(result.student.nisn)}</strong></span>
                {result.student.nik_masked && (
                  <span>NIK: <strong className="text-[#001631] dark:text-white">{result.student.nik_masked}</strong></span>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[12px] font-medium text-[#43474e] dark:text-[#94a3b8]">
                Persentase Kehadiran
              </div>
              <div className={`text-[28px] font-extrabold leading-tight ${pctColorClass}`}>
                {result.summary.attendance_pct !== null ? `${result.summary.attendance_pct}%` : "-"}
              </div>
            </div>
          </div>

          {/* Progress Bar & Threshold */}
          <div>
            <div className="flex items-center justify-between text-[12px] mb-1.5">
              <span className="font-semibold text-[#43474e] dark:text-[#aec8f3]">
                Status: {result.evaluation.status_label}
              </span>
              <span className="text-[#43474e] dark:text-[#94a3b8]">
                Standar Minimal Sekolah: <strong>{result.evaluation.threshold_pct}%</strong>
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#192f4d] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColorClass}`}
                style={{
                  width: `${Math.min(100, Math.max(0, result.summary.attendance_pct ?? 0))}%`,
                }}
              />
            </div>
          </div>

          {/* 4 Stat Boxes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-center">
              <div className="text-[12px] font-medium text-emerald-700 dark:text-emerald-300">Hadir</div>
              <div className="text-[22px] font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                {result.summary.hadir}
              </div>
            </div>
            <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-center">
              <div className="text-[12px] font-medium text-amber-700 dark:text-amber-300">Sakit</div>
              <div className="text-[22px] font-bold text-amber-700 dark:text-amber-300 mt-0.5">
                {result.summary.sakit}
              </div>
            </div>
            <div className="rounded-xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/70 dark:bg-blue-950/30 p-3 text-center">
              <div className="text-[12px] font-medium text-blue-700 dark:text-blue-300">Izin</div>
              <div className="text-[22px] font-bold text-blue-700 dark:text-blue-300 mt-0.5">
                {result.summary.izin}
              </div>
            </div>
            <div className="rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50/70 dark:bg-red-950/30 p-3 text-center">
              <div className="text-[12px] font-medium text-red-700 dark:text-red-300">Alpa</div>
              <div className="text-[22px] font-bold text-red-700 dark:text-red-300 mt-0.5">
                {result.summary.alpa}
              </div>
            </div>
          </div>

          {/* Parent Decision / Recommendation Box */}
          <div className={`rounded-xl border p-4 ${evalBoxClass}`}>
            <div className="flex items-start gap-3">
              <span className={`material-symbols-outlined text-[24px] mt-0.5 shrink-0 ${evalIconClass}`}>
                {result.evaluation.is_below_threshold
                  ? "warning"
                  : status_category === "GOOD"
                  ? "verified"
                  : "info"}
              </span>
              <div className="flex-1">
                <h4 className="font-jakarta text-[15px] font-bold text-[#001631] dark:text-white">
                  {result.evaluation.recommendation_title}
                </h4>
                <p className="mt-1 text-[13px] leading-relaxed text-[#43474e] dark:text-[#d5e3ff]">
                  {result.evaluation.recommendation_message}
                </p>
                {result.evaluation.action_items.length > 0 && (
                  <div className="mt-3">
                    <div className="text-[12px] font-semibold uppercase tracking-wider text-[#43474e] dark:text-[#aec8f3] mb-1.5">
                      Langkah / Keputusan Orang Tua:
                    </div>
                    <ul className="space-y-1.5 text-[13px] text-[#0b1c30] dark:text-[#eaf1ff]">
                      {result.evaluation.action_items.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="material-symbols-outlined text-[16px] mt-0.5 text-[#0d2b4e] dark:text-[#fdba45] shrink-0">
                            check_circle
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Attendance Records */}
          {result.recent_records.length > 0 && (
            <div>
              <h4 className="text-[13px] font-semibold text-[#43474e] dark:text-[#aec8f3] mb-2">
                Riwayat Presensi Terakhir ({result.summary.total_recorded} hari tercatat)
              </h4>
              <div className="divide-y divide-[#c4c6cf]/40 dark:divide-[#2e486c]/60 rounded-xl border border-[#c4c6cf]/60 dark:border-[#2e486c] overflow-hidden">
                {result.recent_records.map((rec, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-4 py-2.5 text-[13px] bg-white dark:bg-[#0f1d32]"
                  >
                    <div>
                      <span className="font-medium text-[#001631] dark:text-white">
                        {rec.day}, {rec.date}
                      </span>
                      {rec.notes && (
                        <span className="ml-2 text-[12px] text-[#43474e] dark:text-[#94a3b8]">
                          — {rec.notes}
                        </span>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        rec.status === "HADIR"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : rec.status === "SAKIT"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                          : rec.status === "IZIN"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                          : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                      }`}
                    >
                      {rec.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#c4c6cf]/40 dark:border-[#2e486c]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-[13px] font-semibold border border-[#c4c6cf] dark:border-[#2e486c] text-[#43474e] dark:text-[#aec8f3] hover:bg-slate-100 dark:hover:bg-[#192f4d] cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate("/login/orang-tua");
              }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-[13px] font-semibold bg-[#0d2b4e] dark:bg-[#fdba45] text-white dark:text-[#001631] hover:bg-[#001631] dark:hover:bg-[#ffdeae] cursor-pointer"
            >
              <span>Masuk Portal Orang Tua</span>
              <span className="material-symbols-outlined text-[18px]">login</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceResultModal;
