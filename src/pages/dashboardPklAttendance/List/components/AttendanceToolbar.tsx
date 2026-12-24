import React from "react";
import { Button, Card, CircularProgress, MenuItem, Stack, TextField } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import DownloadIcon from "@mui/icons-material/Download";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import type { InternshipRegistrationModel } from "@api/internshipSupervisor/model";

interface AttendanceToolbarProps {
    registrations: InternshipRegistrationModel[];
    selectedRegId: string;
    loadingRegs: boolean;
    exporting: boolean;
    canManageLocation?: boolean;
    onRegChange: (regId: string) => void;
    onOpenAdd: () => void;
    onOpenLocation?: () => void;
    onExportDocx: () => void;
}

export const AttendanceToolbar: React.FC<AttendanceToolbarProps> = ({
    registrations,
    selectedRegId,
    loadingRegs,
    exporting,
    canManageLocation = false,
    onRegChange,
    onOpenAdd,
    onOpenLocation,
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
                    justifyContent: "space-between"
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
                            {reg.student?.name || "-"} — {reg.supervisor?.nama_iduka || "-"} (
                            {reg.periode})
                        </MenuItem>
                    ))}
                </TextField>

                <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap" }} useFlexGap>
                    <Button
                        variant="contained"
                        color="success"
                        startIcon={<AddIcon />}
                        disabled={!selectedRegId}
                        onClick={onOpenAdd}
                        sx={{ fontWeight: 800, whiteSpace: "nowrap" }}
                    >
                        Tambah Kehadiran
                    </Button>
                    {canManageLocation && onOpenLocation && (
                        <Button
                            variant="outlined"
                            color="warning"
                            startIcon={<LocationOnIcon />}
                            disabled={!selectedRegId}
                            onClick={onOpenLocation}
                            sx={{ fontWeight: 800, whiteSpace: "nowrap" }}
                        >
                            Setting Lokasi
                        </Button>
                    )}
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={
                            exporting ? (
                                <CircularProgress size={16} color="inherit" />
                            ) : (
                                <DownloadIcon />
                            )
                        }
                        disabled={!selectedRegId || exporting}
                        onClick={onExportDocx}
                        sx={{ fontWeight: 800, whiteSpace: "nowrap" }}
                    >
                        {exporting ? "Mengekspor..." : "Export Dokumen (.docx)"}
                    </Button>
                </Stack>
            </Stack>
        </Card >
    );
};

export default AttendanceToolbar;
