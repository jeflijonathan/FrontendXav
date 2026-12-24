import React from "react";
import { Alert, Box, Card, CircularProgress, Stack } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { DashboardHeader } from "@components/Headers";
import { usePklGrades } from "./hooks/usePklGrades";
import { getEmptyRegistrationsMessage } from "../dashboardPklAttendance/utils/attendanceHelpers";
import GradesToolbar from "./List/components/GradesToolbar";
import GradesHeaderInfo from "./List/components/GradesHeaderInfo";
import GradesTpTable from "./List/components/GradesTpTable";

interface DashboardPklGradesProps {
    embedded?: boolean;
}

const DashboardPklGrades: React.FC<DashboardPklGradesProps> = ({ embedded = false }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const {
        currentRole,
        canEdit,
        registrations,
        selectedRegId,
        gradeData,
        projectTitle,
        notes,
        computedItems,
        finalScore,
        loadingRegs,
        loadingGrades,
        saving,
        exporting,
        exportingRapor,
        setProjectTitle,
        setNotes,
        handleRegChange,
        handleUpdateTpField,
        handleUpdateSubTpField,
        handleSaveGrades,
        handleExportDocx,
        handleExportRaporDocx,
    } = usePklGrades();

    return (
        <Box sx={embedded ? undefined : { p: { xs: 2, md: 3 } }}>
            {!embedded && (
                <DashboardHeader
                    title="Penilaian Peserta PKL (TP & Sub-TP)"
                    description="Input nilai ketercapaian Tujuan Pembelajaran (TP) dan Sub-TP peserta PKL, deskripsi capaian otomatis, serta ekspor dokumen Word."
                />
            )}

            <Stack spacing={2.5} sx={{ mt: embedded ? 0 : 2 }}>
                <GradesToolbar
                    registrations={registrations}
                    selectedRegId={selectedRegId}
                    loadingRegs={loadingRegs}
                    canEdit={canEdit}
                    saving={saving}
                    exporting={exporting}
                    exportingRapor={exportingRapor}
                    onRegChange={handleRegChange}
                    onSave={handleSaveGrades}
                    onExportDocx={handleExportDocx}
                    onExportRaporDocx={handleExportRaporDocx}
                />

                {!loadingRegs && registrations.length === 0 && (
                    <Alert severity="info">{getEmptyRegistrationsMessage(currentRole)}</Alert>
                )}

                {loadingGrades ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                        <CircularProgress size={32} />
                    </Box>
                ) : gradeData ? (
                    <Card
                        variant="outlined"
                        sx={{
                            borderRadius: 2.5,
                            overflow: "hidden",
                            bgcolor: isDark ? "#09090b" : "#ffffff",
                            borderColor: isDark ? "#27272a" : "#cbd5e1",
                        }}
                    >
                        <GradesHeaderInfo
                            gradeData={gradeData}
                            projectTitle={projectTitle}
                            finalScore={finalScore}
                            canEdit={canEdit}
                            onProjectTitleChange={setProjectTitle}
                        />
                        <GradesTpTable
                            gradeData={gradeData}
                            items={computedItems}
                            notes={notes}
                            canEdit={canEdit}
                            onNotesChange={setNotes}
                            onUpdateTpField={handleUpdateTpField}
                            onUpdateSubTpField={handleUpdateSubTpField}
                        />
                    </Card>
                ) : null}
            </Stack>
        </Box>
    );
};

export default DashboardPklGrades;
