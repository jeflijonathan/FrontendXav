import React from "react";
import { StitchNavbar, StitchFooter } from "@components/Stitch/PortalChrome";
import { ScrollProgressBar } from "@components/Stitch/ScrollReveal";
import useHomeSectionSpy from "./hook/useHomeSectionSpy";
import usePublicAttendanceSearch from "./hook/usePublicAttendanceSearch";
import HeroSection from "./components/HeroSection";
import VisiMisiSection from "./components/VisiMisiSection";
import KeunggulanSection from "./components/KeunggulanSection";
import AttendanceResultModal from "./components/AttendanceResultModal";
import HomeToast from "./components/HomeToast";

const Home: React.FC = () => {
  const activeSection = useHomeSectionSpy();
  const {
    nisnInput,
    setNisnInput,
    searching,
    searchError,
    searchResult,
    clearSearchResult,
    toast,
    dismissToast,
    handleQuickSearch,
  } = usePublicAttendanceSearch();

  return (
    <div className="bg-[#f8f9ff] dark:bg-[#071120] text-[#0b1c30] dark:text-[#eaf1ff] font-inter antialiased min-h-screen flex flex-col selection:bg-[#fdba45] selection:text-[#281900] transition-colors duration-300">
      <ScrollProgressBar />
      <StitchNavbar activeNav={activeSection} />

      <main className="flex-1">
        <HeroSection
          nisnInput={nisnInput}
          onNisnChange={setNisnInput}
          searching={searching}
          searchError={searchError}
          onSubmitSearch={handleQuickSearch}
        />
        <VisiMisiSection />
        <KeunggulanSection />
      </main>

      <StitchFooter activePortal="beranda" />

      <AttendanceResultModal result={searchResult} onClose={clearSearchResult} />
      <HomeToast toast={toast} onDismiss={dismissToast} />
    </div>
  );
};

export default Home;
