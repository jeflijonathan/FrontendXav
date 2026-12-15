import { useEffect, useState } from "react";

export type HomeSectionId = "beranda" | "visi-misi" | "keunggulan";

const SECTIONS: HomeSectionId[] = ["beranda", "visi-misi", "keunggulan"];

const useHomeSectionSpy = () => {
  const [activeSection, setActiveSection] = useState<HomeSectionId>("beranda");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current: HomeSectionId = "beranda";
      for (const id of SECTIONS) {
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

  return activeSection;
};

export default useHomeSectionSpy;
