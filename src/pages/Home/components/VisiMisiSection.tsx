import React from "react";
import { ScrollReveal } from "@components/Stitch/ScrollReveal";
import visiMisiImg from "../../../assets/stitch/stitch_asset_3.png";

const MISI_ITEMS = [
  "Mewujudkan insan yang beriman dan bertaqwa kepada Tuhan Yang Maha Esa.",
  "Mewujudkan generasi muda yang cerdas, terampil, berprestasi, dan berintegritas.",
  "Mengembangkan talenta di bidang ilmu pengetahuan, teknologi, olahraga, dan seni.",
  "Mengembangkan budaya disiplin, jujur, sopan santun, dan semangat pantang menyerah.",
  "Mengembangkan kepekaan dan kepedulian terhadap ciptaan Tuhan.",
  "Memupuk dan mengembangkan rasa cinta tanah air serta bangsa.",
  "Mewujudkan lulusan yang berkompeten di bidang keahliannya, siap bekerja dan siap berwirausaha.",
];

const VisiMisiSection: React.FC = () => {
  return (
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
                <h3 className="font-jakarta text-[17px] font-semibold text-[#001631] dark:text-[#fdba45]">
                  1. Visi
                </h3>
                <p className="text-[14px] leading-relaxed text-[#43474e] dark:text-[#d5e3ff]">
                  Menjadi Lembaga yang unggul dalam pelayanan Pendidikan, siap bekerja, siap berwirausaha, kuat dalam karakter dan berintegrasi.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="right" delay={220}>
              <div className="bg-white dark:bg-[#0f1d32] rounded-xl p-4 md:p-5 border border-[#c4c6cf]/70 dark:border-[#2e486c]/70 ambient-shadow space-y-2 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                <h3 className="font-jakarta text-[17px] font-semibold text-[#001631] dark:text-[#fdba45]">
                  2. Misi
                </h3>
                <ol className="list-decimal pl-5 space-y-1 text-[13.5px] md:text-[14px] leading-snug text-[#43474e] dark:text-[#d5e3ff]">
                  {MISI_ITEMS.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VisiMisiSection;
