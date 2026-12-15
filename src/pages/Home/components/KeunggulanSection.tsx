import React from "react";
import { ScrollReveal } from "@components/Stitch/ScrollReveal";

const KEUNGGULAN_CARDS = [
  {
    icon: "speed",
    title: "Pemantauan Real-Time",
    description:
      "Data kehadiran siswa tercatat langsung saat proses presensi berlangsung, memberikan ketenangan bagi orang tua.",
    delay: 0,
    isAccent: false,
  },
  {
    icon: "verified_user",
    title: "Terintegrasi & Aman",
    description:
      "Seluruh data akademik, jadwal, dan absensi tersimpan dalam satu sistem terpadu dengan perlindungan privasi yang ketat.",
    delay: 140,
    isAccent: false,
  },
  {
    icon: "workspace_premium",
    title: "Dedikasi Sejak 1996",
    description:
      "Berpengalaman hampir tiga dekade mencetak lulusan SMK yang kompeten, berkarakter, dan siap bersaing di dunia kerja.",
    delay: 280,
    isAccent: true,
  },
];

const KeunggulanSection: React.FC = () => {
  return (
    <section
      id="keunggulan"
      className="min-h-[calc(100vh-76px)] flex items-center py-12 md:py-16 bg-white dark:bg-[#0a1628] border-t border-[#c4c6cf]/40 dark:border-[#0d2b4e] overflow-hidden scroll-mt-[76px] transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 w-full">
        <ScrollReveal variant="up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-[#dce9ff] dark:bg-[#192f4d] text-[#001631] dark:text-[#d5e3ff] text-[12px] font-semibold">
                Keunggulan Sistem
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
          {KEUNGGULAN_CARDS.map((card) => (
            <ScrollReveal key={card.title} variant="zoom" delay={card.delay}>
              <div className="group h-full bg-[#eff4ff] dark:bg-[#0f1d32] rounded-xl p-6 border border-[#c4c6cf]/50 dark:border-[#2e486c]/70 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md hover:bg-white dark:hover:bg-[#152845]">
                <div
                  className={`w-11 h-11 rounded-lg bg-white dark:bg-[#192f4d] flex items-center justify-center mb-4 shadow-sm transition-transform duration-300 group-hover:scale-110 ${
                    card.isAccent
                      ? "text-[#7f5700] dark:text-[#fdba45]"
                      : "text-[#001631] dark:text-[#aec8f3]"
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-[24px]"
                    style={card.isAccent ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    {card.icon}
                  </span>
                </div>
                <h3 className="font-jakarta text-[20px] font-semibold text-[#001631] dark:text-white mb-2">
                  {card.title}
                </h3>
                <p className="text-[16px] text-[#43474e] dark:text-[#aec8f3]">{card.description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default KeunggulanSection;
