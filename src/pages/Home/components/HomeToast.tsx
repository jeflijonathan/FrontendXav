import React from "react";
import type { HomeToastState } from "../hook/usePublicAttendanceSearch";

interface HomeToastProps {
  toast: HomeToastState | null;
  onDismiss: () => void;
}

const HomeToast: React.FC<HomeToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#0d2b4e] text-white px-5 py-4 rounded-xl shadow-lg border border-[#001631]/20 flex items-start gap-3">
      <span className="material-symbols-outlined text-[#fdba45] mt-0.5">info</span>
      <div className="flex-1">
        <h4 className="text-[16px] font-semibold text-white">{toast.title}</h4>
        <p className="text-[14px] text-[#aec8f3] mt-1">{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="text-[#aec8f3] hover:text-white cursor-pointer"
      >
        <span className="material-symbols-outlined text-[20px]">close</span>
      </button>
    </div>
  );
};

export default HomeToast;
