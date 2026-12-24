import React from "react";
import { Button, Card, CircularProgress, MenuItem, Stack, TextField } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import SaveIcon from "@mui/icons-material/Save";
import DownloadIcon from "@mui/icons-material/Download";
import type { InternshipRegistrationModel } from "@api/internshipSupervisor/model";

interface GradesToolbarProps {
    registrations: InternshipRegistrationModel[];
    selectedRegId: string;
    loadingRegs: boolean;
    canEdit: boolean;
    saving: boolean;
    exporting: boolean;
    exportingRapor?: boolean;
    onRegChange: (regId: string) => void;
    onSave: () => void;
    onExportDocx: () => void;
    onExportRaporDocx?: () => void;
}

export const GradesToolbar: React.FC<GradesToolbarProps> = ({
    registrations,
    selectedRegId,
    loadingRegs,
    canEdit,
    saving,
    exporting,
    onRegChange,
    onSave,
    onExportDocx,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    return (
        <Card
            variant="outlined"
            sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: isDark ? "#18181b" : "#ffffff",
                borderColor: isDark ? "#27272a" : "#e2e8f0",
            }}
        >
            <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                sx={{
                    alignItems: { xs: "stretch", md: "center" },
                    justifyContent: "space-between",
                }}
            >
                <TextField
                    select
                    size="small"
                    label="Pilih Peserta Didik PKL"
                    value={selectedRegId}
                    onChange={(e) => onRegChange(e.target.value)}
                    disabled={loadingRegs || registrations.length === 0}
                    sx={{ minWidth: { xs: "100%", md: 380 } }}
                >
                    {registrations.map((reg) => (
                        <MenuItem key={reg.id} value={reg.id}>
                            {reg.student?.name || "-"} — {reg.supervisor?.nama_iduka || "-"} ({reg.periode})
                        </MenuItem>
                    ))}
                </TextField>

                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", alignItems: "center" }} useFlexGap>
                    {canEdit && (
                        <Button
                            size="small"
                            variant="contained"
                            color="success"
                            startIcon={
                                saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon fontSize="small" />
                            }
                            disabled={!selectedRegId || saving}
                            onClick={onSave}
                            sx={{ fontWeight: 700, fontSize: "12px", px: 1.5, py: 0.65, whiteSpace: "nowrap" }}
                        >
                            {saving ? "Menyimpan..." : "Simpan Nilai"}
                        </Button>
                    )}
                    <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        startIcon={
                            exporting ? <CircularProgress size={14} color="inherit" /> : <DownloadIcon fontSize="small" />
                        }
                        disabled={!selectedRegId || exporting}
                        onClick={onExportDocx}
                        sx={{ fontWeight: 700, fontSize: "12px", px: 1.5, py: 0.65, whiteSpace: "nowrap" }}
                    >
                        {exporting ? "Mengekspor..." : "Export Daftar Nilai (.docx)"}
                    </Button>
                </Stack>
            </Stack>
        </Card>
    );
};

export default GradesToolbar;
