import React from "react";
import { useNavigate } from "react-router-dom";
import { ScrollReveal } from "@components/Stitch/ScrollReveal";
import useAuthStore from "@common/store/useAuthStore";
import { getCookie } from "@utils/cookie";
import heroImg from "../../../assets/stitch/stitch_asset_2.png";

interface HeroSectionProps {
  nisnInput: string;
  onNisnChange: (value: string) => void;
  searching: boolean;
  searchError: string | null;
  onSubmitSearch: (e: React.FormEvent) => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  nisnInput,
  onNisnChange,
  searching,
  searchError,
  onSubmitSearch,
}) => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  const handlePortalClick = (loginPath: string) => {
    const hasSession =
      (isAuthenticated && Boolean(user)) ||
      Boolean(getCookie("access_token") || getCookie("accessToken") || getCookie("refresh_token") || getCookie("refreshToken"));
    if (hasSession) {
      navigate("/dashboard", { replace: true });
      return;
    }
    navigate(loginPath);
  };

  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-white dark:bg-[#0a1628] min-h-[calc(100vh-76px)] flex items-center py-8 md:py-12 scroll-mt-[76px] transition-colors duration-300"
    >
      <div className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-20">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#eff4ff] dark:bg-[#0d2b4e] blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-[#ffdeae]/30 dark:bg-[#fdba45]/10 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 md:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column */}
          <ScrollReveal variant="left" className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#eff4ff] dark:bg-[#132540] border border-[#c4c6cf]/40 dark:border-[#2e486c]">
              <span className="w-2 h-2 rounded-full bg-[#7f5700] dark:bg-[#fdba45] animate-pulse" />
              <span className="text-[12px] font-semibold text-[#001631] dark:text-[#d5e3ff]">
                Sistem Informasi Akademik Terpadu • Est. 1996
              </span>
            </div>

            <h1 className="font-jakarta text-[30px] leading-[38px] md:text-[40px] md:leading-[48px] font-bold tracking-[-0.02em] text-[#001631] dark:text-white">
              Pantau Kehadiran Siswa
            </h1>

            <p className="text-[18px] leading-[28px] text-[#43474e] dark:text-[#aec8f3] max-w-2xl">
              Layanan pemantauan absensi real-time SMK Xaverius Palembang. Memudahkan orang tua dan pihak sekolah memastikan kedisiplinan serta kehadiran siswa secara akurat, cepat, dan transparan.
            </p>

            {/* Quick Search Form */}
            <div id="cek-kehadiran" className="pt-2">
              <form
                onSubmit={onSubmitSearch}
                className="flex flex-col sm:flex-row gap-3 p-2 bg-white dark:bg-[#0f1d32] rounded-xl border border-[#c4c6cf] dark:border-[#2e486c] ambient-shadow max-w-xl"
              >
                <div className="relative flex-1 flex items-center">
                  <span className="material-symbols-outlined text-[#74777f] dark:text-[#94a3b8] pl-3 pr-2">
                    search
                  </span>
                  <input
                    type="text"
                    required
                    value={nisnInput}
                    onChange={(e) => onNisnChange(e.target.value)}
                    placeholder="Masukkan NIK atau NISN Siswa..."
                    className="w-full border-0 bg-transparent py-2.5 pr-3 text-[#0b1c30] dark:text-white placeholder:text-[#74777f] dark:placeholder:text-[#94a3b8] focus:outline-none text-[16px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="inline-flex items-center justify-center gap-2 bg-[#0d2b4e] dark:bg-[#fdba45] text-white dark:text-[#001631] px-6 py-3 rounded-lg text-[14px] font-semibold hover:bg-[#001631] dark:hover:bg-[#ffdeae] transition-all duration-200 active:scale-95 shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span>{searching ? "Memeriksa..." : "Cek Kehadiran"}</span>
                  <span className="material-symbols-outlined text-[18px]">
                    {searching ? "hourglass_top" : "arrow_forward"}
                  </span>
                </button>
              </form>
              {searchError && (
                <div className="mt-3 max-w-xl rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 px-3.5 py-2.5 text-[13px] text-red-700 dark:text-red-300 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                  <span>{searchError}</span>
                </div>
              )}
              <p className="mt-2.5 text-[14px] text-[#43474e] dark:text-[#94a3b8] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#7f5700] dark:text-[#fdba45]">
                  info
                </span>
                <span>
                  Contoh pencarian cepat: masukkan 10 digit NISN atau 16 digit NIK siswa.
                </span>
              </p>
            </div>
          </ScrollReveal>

          {/* Right Column: Illustration + Portal Login Card */}
          <ScrollReveal variant="right" delay={120} className="lg:col-span-5">
            <div className="flex justify-center items-end">
              <img
                alt="Ilustrasi Siswa SMK Xaverius Palembang"
                className="block w-full object-contain max-w-xl"
                src={heroImg}
              />
            </div>

            <div className="bg-white dark:bg-[#0f1d32] rounded-xl shadow-md border border-[#c4c6cf] dark:border-[#2e486c] p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[16px] font-semibold text-[#001631] dark:text-white">Portal Login</h3>
                <span className="text-[11px] font-medium text-[#43474e] dark:text-[#94a3b8]">Akses Cepat</span>
              </div>
              <div className="grid gap-2.5 grid-cols-2">
                <button
                  type="button"
                  onClick={() => handlePortalClick("/login/orang-tua")}
                  className="inline-flex items-center justify-center gap-1.5 bg-[#eff4ff] dark:bg-[#192f4d] text-[#001631] dark:text-[#d5e3ff] border border-[#c4c6cf]/70 dark:border-[#2e486c] px-3 py-2.5 rounded-lg text-[12px] font-semibold hover:bg-[#0d2b4e] hover:text-white dark:hover:bg-[#fdba45] dark:hover:text-[#001631] transition-all duration-200 active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    supervisor_account
                  </span>
                  <span>Orang Tua</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePortalClick("/login/siswa")}
                  className="inline-flex items-center justify-center gap-1.5 bg-[#0d2b4e] dark:bg-[#fdba45] text-white dark:text-[#001631] px-3 py-2.5 rounded-lg text-[12px] font-semibold hover:bg-[#001631] dark:hover:bg-[#ffdeae] transition-all duration-200 active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">school</span>
                  <span>Siswa</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePortalClick("/login/pegawai")}
                  className="inline-flex items-center justify-center gap-1.5 bg-[#eff4ff] dark:bg-[#192f4d] text-[#001631] dark:text-[#d5e3ff] border border-[#c4c6cf]/70 dark:border-[#2e486c] px-3 py-2.5 rounded-lg text-[12px] font-semibold hover:bg-[#0d2b4e] hover:text-white dark:hover:bg-[#fdba45] dark:hover:text-[#001631] transition-all duration-200 active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">badge</span>
                  <span>Pegawai</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePortalClick("/login/pkl")}
                  className="inline-flex items-center justify-center gap-1.5 bg-[#eff4ff] dark:bg-[#192f4d] text-[#001631] dark:text-[#d5e3ff] border border-[#c4c6cf]/70 dark:border-[#2e486c] px-3 py-2.5 rounded-lg text-[12px] font-semibold hover:bg-[#0d2b4e] hover:text-white dark:hover:bg-[#fdba45] dark:hover:text-[#001631] transition-all duration-200 active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">business_center</span>
                  <span>Pembimbing Industri</span>
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
