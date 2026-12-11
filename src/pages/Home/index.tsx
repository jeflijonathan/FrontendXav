import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { StitchNavbar, StitchFooter } from "@components/Stitch/PortalChrome";
import heroImg from "../../assets/stitch/stitch_asset_2.png";
import visiMisiImg from "../../assets/stitch/stitch_asset_3.png";

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [nisnInput, setNisnInput] = useState("");
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);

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
    <div className="bg-[#f8f9ff] text-[#0b1c30] font-inter antialiased min-h-screen flex flex-col selection:bg-[#fdba45] selection:text-[#281900]">
      <StitchNavbar activeNav="beranda" />

      <main className="flex-1">
        {/* Hero Section */}
        <section id="beranda" className="relative overflow-hidden bg-white pt-12 pb-16 md:pt-20 md:pb-24">
          <div className="absolute inset-0 pointer-events-none opacity-40">
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#eff4ff] blur-3xl" />
            <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-[#ffdeae]/30 blur-3xl" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#eff4ff] border border-[#c4c6cf]/40">
                  <span className="w-2 h-2 rounded-full bg-[#7f5700]" />
                  <span className="text-[12px] font-semibold text-[#001631]">
                    Sistem Informasi Akademik Terpadu • Est. 1996
                  </span>
                </div>

                <h1 className="font-jakarta text-[30px] leading-[38px] md:text-[40px] md:leading-[48px] font-bold tracking-[-0.02em] text-[#001631]">
                  Pantau Kehadiran Siswa
                </h1>

                <p className="text-[18px] leading-[28px] text-[#43474e] max-w-2xl">
                  Layanan pemantauan absensi real-time SMK Xaverius Palembang. Memudahkan orang tua dan pihak sekolah memastikan kedisiplinan serta kehadiran siswa secara akurat, cepat, dan transparan.
                </p>

                {/* Quick Search Form */}
                <div id="cek-kehadiran" className="pt-2">
                  <form
                    onSubmit={handleQuickSearch}
                    className="flex flex-col sm:flex-row gap-3 p-2 bg-white rounded-xl border border-[#c4c6cf] ambient-shadow max-w-xl"
                  >
                    <div className="relative flex-1 flex items-center">
                      <span className="material-symbols-outlined text-[#74777f] pl-3 pr-2">
                        search
                      </span>
                      <input
                        type="text"
                        required
                        value={nisnInput}
                        onChange={(e) => setNisnInput(e.target.value)}
                        placeholder="Masukkan NIK atau NISN Siswa..."
                        className="w-full border-0 bg-transparent py-2.5 pr-3 text-[#0b1c30] placeholder:text-[#74777f] focus:outline-none text-[16px]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 bg-[#0d2b4e] text-white px-6 py-3 rounded-lg text-[14px] font-semibold hover:bg-[#001631] transition-all duration-200 active:scale-95 shrink-0 cursor-pointer"
                    >
                      <span>Cek Kehadiran</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  </form>
                  <p className="mt-2.5 text-[14px] text-[#43474e] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-[#7f5700]">
                      info
                    </span>
                    <span>
                      Contoh pencarian cepat: masukkan 10 digit NISN atau 16 digit NIK siswa.
                    </span>
                  </p>
                </div>
              </div>

              {/* Right Column: Illustration + Portal Login Card */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex justify-center items-center">
                  <img
                    alt="Ilustrasi Siswa SMK Xaverius Palembang"
                    className="w-full object-contain max-w-xl"
                    src={heroImg}
                  />
                </div>

                <div className="bg-white rounded-xl shadow-md border border-[#c4c6cf] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[16px] font-semibold text-[#001631]">Portal Login</h3>
                    <span className="text-[11px] font-medium text-[#43474e]">Akses Cepat</span>
                  </div>
                  <div className="grid gap-2.5 grid-cols-2">
                    <button
                      type="button"
                      onClick={() => navigate("/login/orang-tua")}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#eff4ff] text-[#001631] border border-[#c4c6cf]/70 px-3 py-2.5 rounded-lg text-[12px] font-semibold hover:bg-[#0d2b4e] hover:text-white transition-all duration-200 active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        supervisor_account
                      </span>
                      <span>Orang Tua</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/login/siswa")}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#0d2b4e] text-white px-3 py-2.5 rounded-lg text-[12px] font-semibold hover:bg-[#001631] transition-all duration-200 active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">school</span>
                      <span>Siswa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/login/pegawai")}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#eff4ff] text-[#001631] border border-[#c4c6cf]/70 px-3 py-2.5 rounded-lg text-[12px] font-semibold hover:bg-[#0d2b4e] hover:text-white transition-all duration-200 active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">badge</span>
                      <span>Pegawai</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/login/pkl")}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#eff4ff] text-[#001631] border border-[#c4c6cf]/70 px-3 py-2.5 rounded-lg text-[12px] font-semibold hover:bg-[#0d2b4e] hover:text-white transition-all duration-200 active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">business_center</span>
                      <span>Pembimbing Industri</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Visi & Misi / Portal Login Section */}
        <section id="portal-login" className="py-16 md:py-24 bg-[#f8f9ff]">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5 flex justify-center items-center">
                <img
                  alt="Ilustrasi Siswa SMK Xaverius Palembang"
                  className="w-full max-w-md mx-auto object-contain"
                  src={visiMisiImg}
                />
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-3">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#dce9ff] text-[#001631] text-[12px] font-semibold">
                    Identitas Sekolah
                  </span>
                  <h2 className="font-jakarta text-[32px] leading-[40px] font-bold text-[#001631]">
                    Visi &amp; Misi
                  </h2>
                </div>

                <div className="bg-white rounded-xl p-6 border border-[#c4c6cf]/70 ambient-shadow space-y-2">
                  <h3 className="font-jakarta text-[20px] font-semibold text-[#001631]">1. Visi</h3>
                  <p className="text-[16px] text-[#43474e]">
                    Menjadi Lembaga yang unggul dalam pelayanan Pendidikan, siap bekerja, siap berwirausaha, kuat dalam karakter dan berintegrasi.
                  </p>
                </div>

                <div className="bg-white rounded-xl p-6 border border-[#c4c6cf]/70 ambient-shadow space-y-3">
                  <h3 className="font-jakarta text-[20px] font-semibold text-[#001631]">2. Misi</h3>
                  <ol className="list-decimal pl-5 space-y-2 text-[16px] text-[#43474e]">
                    <li>Mewujudkan insan yang beriman dan bertaqwa kepada Tuhan Yang Maha Esa.</li>
                    <li>Mewujudkan generasi muda yang cerdas, terampil, berprestasi, dan berintegritas.</li>
                    <li>Mengembangkan talenta di bidang ilmu pengetahuan, teknologi, olahraga, dan seni.</li>
                    <li>Mengembangkan budaya disiplin, jujur, sopan santun, dan semangat pantang menyerah.</li>
                    <li>Mengembangkan kepekaan dan kepedulian terhadap ciptaan Tuhan.</li>
                    <li>Memupuk dan mengembangkan rasa cinta tanah air serta bangsa.</li>
                    <li>Mewujudkan lulusan yang berkompeten di bidang keahliannya, siap bekerja dan siap berwirausaha.</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Keunggulan Section */}
        <section
          id="keunggulan"
          className="py-16 md:py-24 bg-white border-t border-[#c4c6cf]/40"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div className="space-y-2">
                <span className="text-[12px] font-semibold text-[#7f5700] uppercase tracking-wider">
                  Smart School • Est. 1996
                </span>
                <h2 className="font-jakarta text-[32px] leading-[40px] font-bold text-[#001631]">
                  Unggul dan Bermutu
                </h2>
              </div>
              <p className="text-[16px] text-[#43474e] max-w-md">
                Komitmen kami dalam menghadirkan pendidikan vokasi modern yang didukung teknologi informasi terpercaya.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              <div className="bg-[#eff4ff] rounded-xl p-6 border border-[#c4c6cf]/50">
                <div className="w-11 h-11 rounded-lg bg-white text-[#001631] flex items-center justify-center mb-4 shadow-sm">
                  <span className="material-symbols-outlined text-[24px]">speed</span>
                </div>
                <h3 className="font-jakarta text-[20px] font-semibold text-[#001631] mb-2">
                  Pemantauan Real-Time
                </h3>
                <p className="text-[16px] text-[#43474e]">
                  Data kehadiran siswa tercatat langsung saat proses presensi berlangsung, memberikan ketenangan bagi orang tua.
                </p>
              </div>

              <div className="bg-[#eff4ff] rounded-xl p-6 border border-[#c4c6cf]/50">
                <div className="w-11 h-11 rounded-lg bg-white text-[#001631] flex items-center justify-center mb-4 shadow-sm">
                  <span className="material-symbols-outlined text-[24px]">verified_user</span>
                </div>
                <h3 className="font-jakarta text-[20px] font-semibold text-[#001631] mb-2">
                  Terintegrasi &amp; Aman
                </h3>
                <p className="text-[16px] text-[#43474e]">
                  Seluruh data akademik, jadwal, dan absensi tersimpan dalam satu sistem terpadu dengan perlindungan privasi yang ketat.
                </p>
              </div>

              <div className="bg-[#eff4ff] rounded-xl p-6 border border-[#c4c6cf]/50">
                <div className="w-11 h-11 rounded-lg bg-white text-[#7f5700] flex items-center justify-center mb-4 shadow-sm">
                  <span
                    className="material-symbols-outlined text-[24px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    workspace_premium
                  </span>
                </div>
                <h3 className="font-jakarta text-[20px] font-semibold text-[#001631] mb-2">
                  Dedikasi Sejak 1996
                </h3>
                <p className="text-[16px] text-[#43474e]">
                  Berpengalaman hampir tiga dekade mencetak lulusan SMK yang kompeten, berkarakter, dan siap bersaing di dunia kerja.
                </p>
              </div>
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
