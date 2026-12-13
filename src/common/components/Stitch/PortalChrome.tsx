import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useThemeStore } from "@common/store/useThemeStore";
import logoSmk from "../../../assets/stitch/stitch_asset_1.png";

interface StitchNavbarProps {
  activeNav?: "beranda" | "keunggulan" | "visi-misi" | "portal";
}

export const StitchNavbar: React.FC<StitchNavbarProps> = ({ activeNav = "portal" }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === "dark";

  const handleBerandaClick = (e: React.MouseEvent) => {
    setMobileOpen(false);
    if (location.pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const navLinkClass = (isActive: boolean) =>
    isActive
      ? "text-[#001631] dark:text-[#aec8f3] font-bold border-b-2 border-[#001631] dark:border-[#aec8f3] pb-1 text-[14px] font-semibold transition-colors duration-200"
      : "text-[#43474e] dark:text-[#94a3b8] text-[14px] font-semibold hover:text-[#001631] dark:hover:text-[#aec8f3] transition-colors duration-200";

  return (
    <header className="sticky top-0 z-50 w-full bg-white dark:bg-[#001631] border-b border-[#c4c6cf]/60 dark:border-[#0d2b4e] shadow-sm dark:shadow-none transition-colors duration-300">
      <div className="flex justify-between items-center w-full max-w-7xl mx-auto px-4 md:px-8 py-4">
        <Link to="/" onClick={handleBerandaClick} className="flex items-center gap-3 group">
          <img
            alt="Logo Resmi SMK Xaverius Palembang"
            className="w-10 h-10 md:w-11 md:h-11 object-contain rounded-lg bg-white p-0.5"
            src={logoSmk}
          />
          <div className="flex flex-col">
            <span className="font-jakarta text-[18px] md:text-[20px] font-bold text-[#001631] dark:text-[#aec8f3] tracking-tight leading-tight">
              SMK Xaverius Palembang
            </span>
            <span className="text-[11px] font-medium text-[#43474e] dark:text-[#94a3b8] tracking-wide">
              Smart School • Unggul dan Bermutu
            </span>
          </div>
        </Link>

        <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-8 font-inter">
          <Link to="/" onClick={handleBerandaClick} className={navLinkClass(activeNav === "beranda")}>
            Beranda
          </Link>
          <a href="/#visi-misi" className={navLinkClass(activeNav === "visi-misi")}>
            Visi &amp; Misi
          </a>
          <a href="/#keunggulan" className={navLinkClass(activeNav === "keunggulan")}>
            Keunggulan
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Ubah ke Light Mode" : "Ubah ke Dark Mode"}
            title={isDark ? "Light Mode" : "Dark Mode"}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#c4c6cf]/70 dark:border-[#2e486c] bg-[#eff4ff] dark:bg-[#0d2b4e] text-[#001631] dark:text-[#fdba45] hover:bg-[#dce9ff] dark:hover:bg-[#163b68] transition-all duration-200 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[19px]">
              {isDark ? "light_mode" : "dark_mode"}
            </span>
            <span className="hidden sm:inline text-[12px] font-semibold">
              {isDark ? "Light" : "Dark"}
            </span>
          </button>

          <button
            aria-label="Buka menu"
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-[#43474e] dark:text-[#aec8f3] hover:text-[#001631] hover:bg-[#eff4ff] dark:hover:bg-[#0d2b4e] transition-colors"
          >
            <span className="material-symbols-outlined">{mobileOpen ? "close" : "menu"}</span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white dark:bg-[#001631] border-t border-[#c4c6cf] dark:border-[#0d2b4e] px-4 py-4 space-y-3">
          <Link
            to="/"
            onClick={handleBerandaClick}
            className={`block py-2 text-[14px] font-semibold ${
              activeNav === "beranda"
                ? "text-[#001631] dark:text-[#aec8f3] font-bold"
                : "text-[#43474e] dark:text-[#94a3b8]"
            }`}
          >
            Beranda
          </Link>
          <a
            href="/#visi-misi"
            onClick={() => setMobileOpen(false)}
            className={`block py-2 text-[14px] font-semibold ${
              activeNav === "visi-misi"
                ? "text-[#001631] dark:text-[#aec8f3] font-bold"
                : "text-[#43474e] dark:text-[#94a3b8]"
            }`}
          >
            Visi &amp; Misi
          </a>
          <a
            href="/#keunggulan"
            onClick={() => setMobileOpen(false)}
            className={`block py-2 text-[14px] font-semibold ${
              activeNav === "keunggulan"
                ? "text-[#001631] dark:text-[#aec8f3] font-bold"
                : "text-[#43474e] dark:text-[#94a3b8]"
            }`}
          >
            Keunggulan
          </a>
        </div>
      )}
    </header>
  );
};

interface StitchFooterProps {
  activePortal?: "beranda" | "orang-tua" | "siswa" | "pegawai" | "pkl";
}

export const StitchFooter: React.FC<StitchFooterProps> = ({ activePortal }) => {
  const linkClass = (active: boolean) =>
    active
      ? "text-[#001631] dark:text-[#aec8f3] font-bold text-[12px]"
      : "text-[#43474e] dark:text-[#94a3b8] text-[12px] font-semibold hover:text-[#001631] dark:hover:text-[#aec8f3] transition-colors duration-200";

  return (
    <footer className="w-full bg-[#eff4ff] dark:bg-[#001631] border-t border-[#c4c6cf] dark:border-[#0d2b4e] mt-auto transition-colors duration-300">
      <div className="flex flex-col md:flex-row justify-between items-center w-full max-w-7xl mx-auto px-8 py-8 gap-4">
        <div className="flex items-center gap-3">
          <img alt="Logo SMK Xaverius Palembang" className="w-8 h-8 object-contain rounded bg-white p-0.5" src={logoSmk} />
          <p className="text-[14px] text-[#43474e] dark:text-[#aec8f3] text-center md:text-left">
            © 2025 SMK Xaverius Palembang. Smart School - Unggul dan Bermutu.
          </p>
        </div>
        <nav aria-label="Navigasi Footer" className="flex flex-wrap justify-center items-center gap-6">
          <Link to="/" className={linkClass(activePortal === "beranda")}>
            Beranda
          </Link>
          <Link to="/login/orang-tua" className={linkClass(activePortal === "orang-tua")}>
            Portal Orang Tua
          </Link>
          <Link to="/login/siswa" className={linkClass(activePortal === "siswa")}>
            Portal Siswa
          </Link>
          <Link to="/login/pegawai" className={linkClass(activePortal === "pegawai")}>
            Portal Pegawai
          </Link>
          <Link to="/login/pkl" className={linkClass(activePortal === "pkl")}>
            Portal PKL
          </Link>
        </nav>
      </div>
    </footer>
  );
};

export interface StitchAuthShellProps {
  activePortal: "orang-tua" | "siswa" | "pegawai" | "pkl";
  badgeText?: string;
  title: string;
  description: string;
  highlights?: Array<{ icon: string; text: string }>;
  illustrationSrc: string;
  illustrationAlt: string;
  rightBadgeIcon: string;
  rightBadgeText: string;
  rightTitle: string;
  rightSubtitle: string;
  children: React.ReactNode;
  quickSwitchText?: string;
  quickSwitchLinks?: Array<{ to: string; icon: string; label: string }>;
  bottomNote?: string;
}

export const StitchAuthShell: React.FC<StitchAuthShellProps> = ({
  activePortal,
  badgeText = "SMART SCHOOL",
  title,
  description,
  highlights,
  illustrationSrc,
  illustrationAlt,
  rightBadgeIcon,
  rightBadgeText,
  rightTitle,
  rightSubtitle,
  children,
  quickSwitchText,
  quickSwitchLinks,
  bottomNote,
}) => {
  return (
    <div className="bg-[#f8f9ff] dark:bg-[#071120] text-[#0b1c30] dark:text-[#eaf1ff] min-h-screen flex flex-col font-inter antialiased transition-colors duration-300">
      <StitchNavbar activeNav="portal" />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="w-full max-w-5xl bg-white dark:bg-[#0f1d32] rounded-xl border border-[#c4c6cf]/80 dark:border-[#2e486c]/70 shadow-[0_12px_36px_rgba(13,43,78,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-fade-in-up">
          {/* Left Navy Info Panel */}
          <section className="lg:col-span-5 bg-[#0d2b4e] text-white p-8 md:p-10 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#001631]/40 pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-44 h-44 rounded-full bg-[#fdba45]/10 pointer-events-none" />

            <div className="relative z-10 space-y-5">
              <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-sm px-3.5 py-2 rounded-lg border border-white/15">
                <img
                  alt="Logo SMK Xaverius Palembang"
                  className="w-8 h-8 object-contain rounded bg-white p-0.5"
                  src={logoSmk}
                />
                <span className="text-[12px] font-semibold text-[#fdba45] tracking-wide">
                  {badgeText}
                </span>
              </div>

              <div className="space-y-2.5 pt-1">
                <h1 className="font-jakarta text-[28px] md:text-[32px] font-bold text-white leading-tight">
                  {title}
                </h1>
                <p className="text-[15px] text-[#d5e3ff] leading-relaxed">{description}</p>
              </div>

              {highlights && highlights.length > 0 && (
                <div className="pt-3 space-y-2.5 border-t border-white/15">
                  {highlights.map((h, idx) => (
                    <div key={idx} className="flex items-start gap-3 text-[#d5e3ff]/90">
                      <span className="material-symbols-outlined text-[#fdba45] text-[20px] mt-0.5">
                        {h.icon}
                      </span>
                      <span className="text-[13px] leading-snug">{h.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="relative z-10 my-6 flex justify-center">
              <img
                src={illustrationSrc}
                alt={illustrationAlt}
                className="w-full max-w-xs mx-auto object-contain rounded-xl drop-shadow-lg animate-float-slow"
              />
            </div>

            <div className="relative z-10 pt-5 border-t border-white/15">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#ffdeae] hover:text-[#fdba45] transition-colors duration-200 group"
              >
                <span className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:-translate-x-1">
                  arrow_back
                </span>
                <span>Kembali ke Beranda</span>
              </Link>
            </div>
          </section>

          {/* Right Form Panel */}
          <section className="lg:col-span-7 p-8 md:p-10 lg:p-12 flex flex-col justify-center bg-white dark:bg-[#0f1d32] transition-colors duration-300">
            <div className="max-w-md w-full mx-auto space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eff4ff] dark:bg-[#192f4d] text-[#001631] dark:text-[#d5e3ff] text-[12px] font-semibold">
                  <span className="material-symbols-outlined text-[16px]">{rightBadgeIcon}</span>
                  <span>{rightBadgeText}</span>
                </div>
                <h2 className="font-jakarta text-[24px] font-bold text-[#0b1c30] dark:text-white">{rightTitle}</h2>
                <p className="text-[14px] text-[#43474e] dark:text-[#aec8f3]">{rightSubtitle}</p>
              </div>

              {children}

              {quickSwitchLinks && quickSwitchLinks.length > 0 && (
                <div className="pt-6 border-t border-[#c4c6cf]/70 dark:border-[#2e486c]/60 space-y-3">
                  {quickSwitchText && (
                    <p className="text-[13px] text-[#43474e] dark:text-[#94a3b8] text-center">{quickSwitchText}</p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {quickSwitchLinks.map((lnk) => (
                      <Link
                        key={lnk.to}
                        to={lnk.to}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#c4c6cf] dark:border-[#2e486c] bg-[#eff4ff]/70 dark:bg-[#192f4d]/70 hover:bg-[#e5eeff] dark:hover:bg-[#233f66] hover:-translate-y-0.5 text-[#001631] dark:text-[#d5e3ff] text-[13px] font-semibold transition-all duration-200"
                      >
                        <span className="material-symbols-outlined text-[17px]">{lnk.icon}</span>
                        <span>{lnk.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {bottomNote && (
                <div className="pt-4 border-t border-[#c4c6cf]/50 dark:border-[#2e486c]/60">
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#eff4ff] dark:bg-[#192f4d] border border-[#c4c6cf]/50 dark:border-[#2e486c]/60">
                    <span className="material-symbols-outlined text-[#0d2b4e] dark:text-[#fdba45] text-[20px] shrink-0 mt-0.5">
                      info
                    </span>
                    <p className="text-[13px] text-[#43474e] dark:text-[#d5e3ff] leading-relaxed">{bottomNote}</p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <StitchFooter activePortal={activePortal} />
    </div>
  );
};
