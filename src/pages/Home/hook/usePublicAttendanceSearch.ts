import { useState } from "react";
import { dailyAttendanceService } from "../../../api/dailyAttendance/service";
import type { PublicAttendanceCheckResponse } from "../../../api/dailyAttendance/model";

export interface HomeToastState {
  title: string;
  message: string;
}

const usePublicAttendanceSearch = () => {
  const [nisnInput, setNisnInput] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<PublicAttendanceCheckResponse | null>(null);
  const [toast, setToast] = useState<HomeToastState | null>(null);

  const showToast = (title: string, message: string) => {
    setToast({ title, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.title === title ? null : prev));
    }, 5000);
  };

  const handleQuickSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = nisnInput.trim();
    if (!val || searching) return;
    setSearching(true);
    setSearchError(null);
    try {
      const data = await dailyAttendanceService.publicCheckAttendance(val);
      setSearchResult(data);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.detail ||
        err?.message ||
        `Siswa dengan NIK/NISN ${val} tidak ditemukan atau server belum dapat dihubungi.`;
      setSearchError(msg);
      showToast("Pencarian Kehadiran", msg);
    } finally {
      setSearching(false);
    }
  };

  return {
    nisnInput,
    setNisnInput,
    searching,
    searchError,
    searchResult,
    clearSearchResult: () => setSearchResult(null),
    toast,
    dismissToast: () => setToast(null),
    handleQuickSearch,
  };
};

export default usePublicAttendanceSearch;
