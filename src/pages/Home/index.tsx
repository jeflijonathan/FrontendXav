import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StitchNavbar, StitchFooter } from "@components/Stitch/PortalChrome";
import { ScrollReveal, ScrollProgressBar } from "@components/Stitch/ScrollReveal";
import { dailyAttendanceService } from "../../api/dailyAttendance/service";
import type { PublicAttendanceCheckResponse } from "../../api/dailyAttendance/model";
import heroImg from "../../assets/stitch/stitch_asset_2.png";
import visiMisiImg from "../../assets/stitch/stitch_asset_3.png";

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [nisnInput, setNisnInput] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<PublicAttendanceCheckResponse | null>(null);
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);
  const [activeSection, setActiveSection] = useState<"beranda" | "visi-misi" | "keunggulan">("beranda");

  useEffect(() => {
    const sections: Array<"beranda" | "visi-misi" | "keunggulan"> = [
      "beranda",
      "visi-misi",
      "keunggulan",
    ];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current: "beranda" | "visi-misi" | "keunggulan" = "beranda";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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

  return (
    <div className="bg-[#f8f9ff] dark:bg-[#071120] text-[#0b1c30] dark:text-[#eaf1ff] font-inter antialiased min-h-screen flex flex-col selection:bg-[#fdba45] selection:text-[#281900] transition-colors duration-300">
      <ScrollProgressBar />
      <StitchNavbar activeNav={activeSection} />

      <main className="flex-1">
        {/* Hero Section */}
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
                    onSubmit={handleQuickSearch}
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
                        onChange={(e) => setNisnInput(e.target.value)}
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
                      onClick={() => navigate("/login/orang-tua")}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#eff4ff] dark:bg-[#192f4d] text-[#001631] dark:text-[#d5e3ff] border border-[#c4c6cf]/70 dark:border-[#2e486c] px-3 py-2.5 rounded-lg text-[12px] font-semibold hover:bg-[#0d2b4e] hover:text-white dark:hover:bg-[#fdba45] dark:hover:text-[#001631] transition-all duration-200 active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        supervisor_account
                      </span>
                      <span>Orang Tua</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/login/siswa")}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#0d2b4e] dark:bg-[#fdba45] text-white dark:text-[#001631] px-3 py-2.5 rounded-lg text-[12px] font-semibold hover:bg-[#001631] dark:hover:bg-[#ffdeae] transition-all duration-200 active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">school</span>
                      <span>Siswa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/login/pegawai")}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#eff4ff] dark:bg-[#192f4d] text-[#001631] dark:text-[#d5e3ff] border border-[#c4c6cf]/70 dark:border-[#2e486c] px-3 py-2.5 rounded-lg text-[12px] font-semibold hover:bg-[#0d2b4e] hover:text-white dark:hover:bg-[#fdba45] dark:hover:text-[#001631] transition-all duration-200 active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">badge</span>
                      <span>Pegawai</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/login/pkl")}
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

        {/* Visi & Misi Section */}
        <section
          id="visi-misi"
          className="min-h-[calc(100vh-76px)] flex items-center py-6 md:py-8 bg-[#f8f9ff] dark:bg-[#071120] overflow-hidden scroll-mt-[76px] transition-colors duration-300"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              <ScrollReveal variant="left" className="lg:col-span-5 flex justify-center items-center">
                <img
                  alt="Ilustrasi Siswa SMK Xaverius Palembang"
                  className="w-full max-w-xs md:max-w-sm mx-auto object-contain animate-float-slow"
                  src={visiMisiImg}
                />
              </ScrollReveal>

              <div className="lg:col-span-7 space-y-3.5">
                <ScrollReveal variant="right" delay={60}>
                  <div className="space-y-1.5">
                    <span className="inline-block px-3 py-0.5 rounded-full bg-[#dce9ff] dark:bg-[#192f4d] text-[#001631] dark:text-[#d5e3ff] text-[11px] font-semibold">
                      Identitas Sekolah
                    </span>
                    <h2 className="font-jakarta text-[26px] md:text-[28px] leading-[34px] font-bold text-[#001631] dark:text-white">
                      Visi &amp; Misi
                    </h2>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="right" delay={140}>
                  <div className="bg-white dark:bg-[#0f1d32] rounded-xl p-4 md:p-5 border border-[#c4c6cf]/70 dark:border-[#2e486c]/70 ambient-shadow space-y-1 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                    <h3 className="font-jakarta text-[17px] font-semibold text-[#001631] dark:text-[#fdba45]">1. Visi</h3>
                    <p className="text-[14px] leading-relaxed text-[#43474e] dark:text-[#d5e3ff]">
                      Menjadi Lembaga yang unggul dalam pelayanan Pendidikan, siap bekerja, siap berwirausaha, kuat dalam karakter dan berintegrasi.
                    </p>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="right" delay={220}>
                  <div className="bg-white dark:bg-[#0f1d32] rounded-xl p-4 md:p-5 border border-[#c4c6cf]/70 dark:border-[#2e486c]/70 ambient-shadow space-y-2 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                    <h3 className="font-jakarta text-[17px] font-semibold text-[#001631] dark:text-[#fdba45]">2. Misi</h3>
                    <ol className="list-decimal pl-5 space-y-1 text-[13.5px] md:text-[14px] leading-snug text-[#43474e] dark:text-[#d5e3ff]">
                      <li>Mewujudkan insan yang beriman dan bertaqwa kepada Tuhan Yang Maha Esa.</li>
                      <li>Mewujudkan generasi muda yang cerdas, terampil, berprestasi, dan berintegritas.</li>
                      <li>Mengembangkan talenta di bidang ilmu pengetahuan, teknologi, olahraga, dan seni.</li>
                      <li>Mengembangkan budaya disiplin, jujur, sopan santun, dan semangat pantang menyerah.</li>
                      <li>Mengembangkan kepekaan dan kepedulian terhadap ciptaan Tuhan.</li>
                      <li>Memupuk dan mengembangkan rasa cinta tanah air serta bangsa.</li>
                      <li>Mewujudkan lulusan yang berkompeten di bidang keahliannya, siap bekerja dan siap berwirausaha.</li>
                    </ol>
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </div>
        </section>

        {/* Keunggulan Section */}
        <section
          id="keunggulan"
          className="min-h-[calc(100vh-76px)] flex items-center py-12 md:py-16 bg-white dark:bg-[#0a1628] border-t border-[#c4c6cf]/40 dark:border-[#0d2b4e] overflow-hidden scroll-mt-[76px] transition-colors duration-300"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-8 w-full">
            <ScrollReveal variant="up">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                <div className="space-y-2">
                  <span className="text-[12px] font-semibold text-[#7f5700] dark:text-[#fdba45] uppercase tracking-wider">
                    Smart School • Est. 1996
                  </span>
                  <h2 className="font-jakarta text-[32px] leading-[40px] font-bold text-[#001631] dark:text-white">
                    Unggul dan Bermutu
                  </h2>
                </div>
                <p className="text-[16px] text-[#43474e] dark:text-[#aec8f3] max-w-md">
                  Komitmen kami dalam menghadirkan pendidikan vokasi modern yang didukung teknologi informasi terpercaya.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              <ScrollReveal variant="zoom" delay={0}>
                <div className="group h-full bg-[#eff4ff] dark:bg-[#0f1d32] rounded-xl p-6 border border-[#c4c6cf]/50 dark:border-[#2e486c]/70 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md hover:bg-white dark:hover:bg-[#152845]">
                  <div className="w-11 h-11 rounded-lg bg-white dark:bg-[#192f4d] text-[#001631] dark:text-[#aec8f3] flex items-center justify-center mb-4 shadow-sm transition-transform duration-300 group-hover:scale-110">
                    <span className="material-symbols-outlined text-[24px]">speed</span>
                  </div>
                  <h3 className="font-jakarta text-[20px] font-semibold text-[#001631] dark:text-white mb-2">
                    Pemantauan Real-Time
                  </h3>
                  <p className="text-[16px] text-[#43474e] dark:text-[#aec8f3]">
                    Data kehadiran siswa tercatat langsung saat proses presensi berlangsung, memberikan ketenangan bagi orang tua.
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="zoom" delay={140}>
                <div className="group h-full bg-[#eff4ff] dark:bg-[#0f1d32] rounded-xl p-6 border border-[#c4c6cf]/50 dark:border-[#2e486c]/70 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md hover:bg-white dark:hover:bg-[#152845]">
                  <div className="w-11 h-11 rounded-lg bg-white dark:bg-[#192f4d] text-[#001631] dark:text-[#aec8f3] flex items-center justify-center mb-4 shadow-sm transition-transform duration-300 group-hover:scale-110">
                    <span className="material-symbols-outlined text-[24px]">verified_user</span>
                  </div>
                  <h3 className="font-jakarta text-[20px] font-semibold text-[#001631] dark:text-white mb-2">
                    Terintegrasi &amp; Aman
                  </h3>
                  <p className="text-[16px] text-[#43474e] dark:text-[#aec8f3]">
                    Seluruh data akademik, jadwal, dan absensi tersimpan dalam satu sistem terpadu dengan perlindungan privasi yang ketat.
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="zoom" delay={280}>
                <div className="group h-full bg-[#eff4ff] dark:bg-[#0f1d32] rounded-xl p-6 border border-[#c4c6cf]/50 dark:border-[#2e486c]/70 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md hover:bg-white dark:hover:bg-[#152845]">
                  <div className="w-11 h-11 rounded-lg bg-white dark:bg-[#192f4d] text-[#7f5700] dark:text-[#fdba45] flex items-center justify-center mb-4 shadow-sm transition-transform duration-300 group-hover:scale-110">
                    <span
                      className="material-symbols-outlined text-[24px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      workspace_premium
                    </span>
                  </div>
                  <h3 className="font-jakarta text-[20px] font-semibold text-[#001631] dark:text-white mb-2">
                    Dedikasi Sejak 1996
                  </h3>
                  <p className="text-[16px] text-[#43474e] dark:text-[#aec8f3]">
                    Berpengalaman hampir tiga dekade mencetak lulusan SMK yang kompeten, berkarakter, dan siap bersaing di dunia kerja.
                  </p>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>
      </main>

      <StitchFooter activePortal="beranda" />

      {searchResult && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setSearchResult(null)}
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
                    {searchResult.student.school_name} • Periode {searchResult.student.periode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSearchResult(null)}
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
                    {searchResult.student.name}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#43474e] dark:text-[#aec8f3]">
                    <span>Kelas: <strong className="text-[#001631] dark:text-white">{searchResult.student.class_name}</strong></span>
                    <span>NISN: <strong className="text-[#001631] dark:text-white">{searchResult.student.nisn}</strong></span>
                    {searchResult.student.nik_masked && (
                      <span>NIK: <strong className="text-[#001631] dark:text-white">{searchResult.student.nik_masked}</strong></span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[12px] font-medium text-[#43474e] dark:text-[#94a3b8]">
                    Persentase Kehadiran
                  </div>
                  <div
                    className={`text-[28px] font-extrabold leading-tight ${
                      searchResult.evaluation.status_category === "CRITICAL"
                        ? "text-red-600 dark:text-red-400"
                        : searchResult.evaluation.status_category === "WARNING"
                        ? "text-amber-600 dark:text-amber-400"
                        : searchResult.evaluation.status_category === "GOOD"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {searchResult.summary.attendance_pct !== null
                      ? `${searchResult.summary.attendance_pct}%`
                      : "-"}
                  </div>
                </div>
              </div>

              {/* Progress Bar & Threshold */}
              <div>
                <div className="flex items-center justify-between text-[12px] mb-1.5">
                  <span className="font-semibold text-[#43474e] dark:text-[#aec8f3]">
                    Status: {searchResult.evaluation.status_label}
                  </span>
                  <span className="text-[#43474e] dark:text-[#94a3b8]">
                    Standar Minimal Sekolah: <strong>{searchResult.evaluation.threshold_pct}%</strong>
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#192f4d] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      searchResult.evaluation.status_category === "CRITICAL"
                        ? "bg-red-500"
                        : searchResult.evaluation.status_category === "WARNING"
                        ? "bg-amber-500"
                        : searchResult.evaluation.status_category === "GOOD"
                        ? "bg-emerald-500"
                        : "bg-slate-400"
                    }`}
                    style={{
                      width: `${Math.min(100, Math.max(0, searchResult.summary.attendance_pct ?? 0))}%`,
                    }}
                  />
                </div>
              </div>

              {/* 4 Stat Boxes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-center">
                  <div className="text-[12px] font-medium text-emerald-700 dark:text-emerald-300">Hadir</div>
                  <div className="text-[22px] font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                    {searchResult.summary.hadir}
                  </div>
                </div>
                <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-center">
                  <div className="text-[12px] font-medium text-amber-700 dark:text-amber-300">Sakit</div>
                  <div className="text-[22px] font-bold text-amber-700 dark:text-amber-300 mt-0.5">
                    {searchResult.summary.sakit}
                  </div>
                </div>
                <div className="rounded-xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/70 dark:bg-blue-950/30 p-3 text-center">
                  <div className="text-[12px] font-medium text-blue-700 dark:text-blue-300">Izin</div>
                  <div className="text-[22px] font-bold text-blue-700 dark:text-blue-300 mt-0.5">
                    {searchResult.summary.izin}
                  </div>
                </div>
                <div className="rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50/70 dark:bg-red-950/30 p-3 text-center">
                  <div className="text-[12px] font-medium text-red-700 dark:text-red-300">Alpa</div>
                  <div className="text-[22px] font-bold text-red-700 dark:text-red-300 mt-0.5">
                    {searchResult.summary.alpa}
                  </div>
                </div>
              </div>

              {/* Parent Decision / Recommendation Box */}
              <div
                className={`rounded-xl border p-4 ${
                  searchResult.evaluation.status_category === "CRITICAL"
                    ? "border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40"
                    : searchResult.evaluation.status_category === "WARNING"
                    ? "border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40"
                    : searchResult.evaluation.status_category === "GOOD"
                    ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40"
                    : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`material-symbols-outlined text-[24px] mt-0.5 shrink-0 ${
                      searchResult.evaluation.status_category === "CRITICAL"
                        ? "text-red-600 dark:text-red-400"
                        : searchResult.evaluation.status_category === "WARNING"
                        ? "text-amber-600 dark:text-amber-400"
                        : searchResult.evaluation.status_category === "GOOD"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {searchResult.evaluation.is_below_threshold
                      ? "warning"
                      : searchResult.evaluation.status_category === "GOOD"
                      ? "verified"
                      : "info"}
                  </span>
                  <div className="flex-1">
                    <h4 className="font-jakarta text-[15px] font-bold text-[#001631] dark:text-white">
                      {searchResult.evaluation.recommendation_title}
                    </h4>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#43474e] dark:text-[#d5e3ff]">
                      {searchResult.evaluation.recommendation_message}
                    </p>
                    {searchResult.evaluation.action_items.length > 0 && (
                      <div className="mt-3">
                        <div className="text-[12px] font-semibold uppercase tracking-wider text-[#43474e] dark:text-[#aec8f3] mb-1.5">
                          Langkah / Keputusan Orang Tua:
                        </div>
                        <ul className="space-y-1.5 text-[13px] text-[#0b1c30] dark:text-[#eaf1ff]">
                          {searchResult.evaluation.action_items.map((item, idx) => (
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
              {searchResult.recent_records.length > 0 && (
                <div>
                  <h4 className="text-[13px] font-semibold text-[#43474e] dark:text-[#aec8f3] mb-2">
                    Riwayat Presensi Terakhir ({searchResult.summary.total_recorded} hari tercatat)
                  </h4>
                  <div className="divide-y divide-[#c4c6cf]/40 dark:divide-[#2e486c]/60 rounded-xl border border-[#c4c6cf]/60 dark:border-[#2e486c] overflow-hidden">
                    {searchResult.recent_records.map((rec, i) => (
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
                  onClick={() => setSearchResult(null)}
                  className="px-4 py-2 rounded-lg text-[13px] font-semibold border border-[#c4c6cf] dark:border-[#2e486c] text-[#43474e] dark:text-[#aec8f3] hover:bg-slate-100 dark:hover:bg-[#192f4d] cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchResult(null);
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
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#0d2b4e] text-white px-5 py-4 rounded-xl shadow-lg border border-[#001631]/20 flex items-start gap-3">
          <span className="material-symbols-outlined text-[#fdba45] mt-0.5">info</span>
          <div className="flex-1">
            <h4 className="text-[16px] font-semibold text-white">{toast.title}</h4>
            <p className="text-[14px] text-[#aec8f3] mt-1">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#aec8f3] hover:text-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;
