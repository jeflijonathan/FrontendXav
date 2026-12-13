import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StitchNavbar, StitchFooter } from "@components/Stitch/PortalChrome";
import { ScrollReveal, ScrollProgressBar } from "@components/Stitch/ScrollReveal";
import heroImg from "../../assets/stitch/stitch_asset_2.png";
import visiMisiImg from "../../assets/stitch/stitch_asset_3.png";

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [nisnInput, setNisnInput] = useState("");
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

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const val = nisnInput.trim();
    if (!val) return;
    showToast(
      "Pencarian Kehadiran",
      `Memeriksa data absensi real-time untuk NIK/NISN: ${val}. Silakan masuk melalui Portal Orang Tua atau Siswa untuk detail lengkap.`
    );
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
                      className="inline-flex items-center justify-center gap-2 bg-[#0d2b4e] dark:bg-[#fdba45] text-white dark:text-[#001631] px-6 py-3 rounded-lg text-[14px] font-semibold hover:bg-[#001631] dark:hover:bg-[#ffdeae] transition-all duration-200 active:scale-95 shrink-0 cursor-pointer"
                    >
                      <span>Cek Kehadiran</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  </form>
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
