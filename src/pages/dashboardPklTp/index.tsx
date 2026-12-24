import React, { useState } from "react";
import { Alert, Box, Card, CircularProgress, Stack } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { DashboardHeader } from "@components/Headers";
import { usePklTp } from "./hooks/usePklTp";
import TpToolbar from "./List/components/TpToolbar";
import TpTreeTable from "./List/components/TpTreeTable";

const DashboardPklTp: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const [addingTpDraft, setAddingTpDraft] = useState(false);

    const {
        majors,
        selectedMajorId,
        majorName,
        items,
        loadingMajors,
        loadingTp,
        saving,
        handleMajorChange,
        handleAddTp,
        handleAddChildNode,
        handleRemoveNode,
        handleUpdateNodeTitle,
        handleReorderNode,
        handleSaveTp,
    } = usePklTp();

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            <DashboardHeader
                title="Master Tujuan Pembelajaran (TP) PKL per Jurusan"
                description="Atur daftar Tujuan Pembelajaran (TP) dan Sub-TP PKL untuk masing-masing jurusan (khusus Kaprodi). Daftar ini otomatis digunakan pada menu Nilai PKL."
            />

            <Stack spacing={2.5} sx={{ mt: 2 }}>
                <TpToolbar
                    majors={majors}
                    selectedMajorId={selectedMajorId}
                    loadingMajors={loadingMajors}
                    saving={saving}
                    onMajorChange={handleMajorChange}
                    onAddTp={() => setAddingTpDraft(true)}
                    onSave={handleSaveTp}
                />

                {!loadingMajors && majors.length === 0 && (
                    <Alert severity="info">Belum ada data jurusan terdaftar.</Alert>
                )}

                {loadingTp ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                        <CircularProgress size={32} />
                    </Box>
                ) : selectedMajorId ? (
                    <Card
                        variant="outlined"
                        sx={{
                            borderRadius: 2.5,
                            overflow: "hidden",
                            bgcolor: isDark ? "#09090b" : "#ffffff",
                            borderColor: isDark ? "#27272a" : "#cbd5e1",
                        }}
                    >
                        <TpTreeTable
                            majorName={majorName}
                            items={items}
                            addingTpDraft={addingTpDraft}
                            onCancelAddTpDraft={() => setAddingTpDraft(false)}
                            onConfirmAddTp={(title) => {
                                handleAddTp(title);
                                setAddingTpDraft(false);
                            }}
                            onAddChildNode={handleAddChildNode}
                            onRemoveNode={handleRemoveNode}
                            onUpdateNodeTitle={handleUpdateNodeTitle}
                            onReorderNode={handleReorderNode}
                        />
                    </Card>
                ) : null}
            </Stack>
        </Box>
    );
};

export default DashboardPklTp;
