import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Collapse,
} from "@mui/material";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import FunctionsIcon from "@mui/icons-material/Functions";
import { DashboardHeader } from "@components/Headers";

import AllocationKpiCards from "./components/AllocationKpiCards";
import FormulaReferenceCard from "./components/FormulaReferenceCard";
import AllocationFilterBar from "./components/AllocationFilterBar";
import AllocationTable from "./List/AllocationTable";
import CreateAllocationCardDialog from "./Create/CreateAllocationCardDialog";
import { useAllocationList } from "./List/hook/useAllocationList";
import useDashboardEffectiveHoursStore from "./store";

const DashboardEffectiveHours: React.FC = () => {
  const {
    summaryStats,
    schoolInfoList,
    selectedSchoolInfoId,
    handleSelectSchoolInfo,
    fetchAllocationList,
    fetchSubjectOptions,
    fetchSchoolInfo,
    fetchMajors,
    exportSKDocument,
  } = useAllocationList();
  const { state } = useDashboardEffectiveHoursStore();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [showFormula, setShowFormula] = useState(false);

  useEffect(() => {
    fetchSchoolInfo();
    fetchSubjectOptions();
    fetchMajors();
  }, [fetchSchoolInfo, fetchSubjectOptions, fetchMajors]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 6 }}>
      {/* 1. Dashboard Header */}
      <DashboardHeader
        title="Alokasi Jam Pelajaran & Minggu Efektif"
        description={`Kalkulasi otomatis beban mengajar berdasarkan regulasi standar (36 minggu pembagi nasional) dan kalender operasional riil sekolah tahun ajaran ${state.academicYear}.`}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            color="secondary"
            onClick={() => setShowFormula((prev) => !prev)}
            startIcon={<FunctionsIcon />}
            sx={{
              borderRadius: 2,
              fontWeight: 700,
              textTransform: "none",
              px: 2,
              py: 0.9,
              whiteSpace: "nowrap",
            }}
          >
            {showFormula ? "Tutup Rujukan Formula" : "Rujukan Formula & Analisis"}
          </Button>

          <Button
            variant="outlined"
            color="primary"
            onClick={exportSKDocument}
            startIcon={<FileDownloadOutlinedIcon />}
            sx={{
              borderRadius: 2,
              fontWeight: 700,
              textTransform: "none",
              px: 2,
              py: 0.9,
              whiteSpace: "nowrap",
            }}
          >
            Ekspor SK & Dokumen
          </Button>
        </Box>
      </DashboardHeader>

      {/* Rujukan Formula & Analisis Waktu (Collapsible) */}
      <Collapse in={showFormula} timeout="auto" unmountOnExit>
        <Box sx={{ mb: 1 }}>
          <FormulaReferenceCard />
        </Box>
      </Collapse>

      {/* 2. 4 KPI Summary Cards (Termasuk Durasi JP yang terhubung ke Info Sekolah & bisa diedit langsung) */}
      <AllocationKpiCards summary={summaryStats} />

      {/* 3. Filter Bar (Pencarian, Tahun Ajaran, Tambah Mapel, Filter Kelas/Fase/Jurusan/Kategori) */}
      <AllocationFilterBar
        onRefresh={() => fetchAllocationList()}
        schoolInfoList={schoolInfoList}
        selectedSchoolInfoId={selectedSchoolInfoId}
        onSelectSchoolInfo={handleSelectSchoolInfo}
        onOpenCreate={() => setIsCreateOpen(true)}
      />

      {/* 4. Main Table (BaseTable Template) */}
      <AllocationTable />

      {/* 5. Create Modal Dialog */}
      <CreateAllocationCardDialog
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => {
          setIsCreateOpen(false);
          fetchAllocationList();
        }}
      />
    </Box>
  );
};

export default DashboardEffectiveHours;
