import React from "react";
import { Button, Card, CircularProgress, MenuItem, Stack, TextField } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import type { MajorResponseModel } from "@api/major/model";

interface TpToolbarProps {
    majors: MajorResponseModel[];
    selectedMajorId: string;
    loadingMajors: boolean;
    saving: boolean;
    onMajorChange: (majorId: string) => void;
    onAddTp: () => void;
    onSave: () => void;
}

export const TpToolbar: React.FC<TpToolbarProps> = ({
    majors,
    selectedMajorId,
    loadingMajors,
    saving,
    onMajorChange,
    onAddTp,
    onSave,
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
                    label="Pilih Jurusan"
                    value={selectedMajorId}
                    onChange={(e) => onMajorChange(e.target.value)}
                    disabled={loadingMajors || majors.length === 0}
                    sx={{ minWidth: { xs: "100%", md: 320 } }}
                >
                    {majors.map((m) => (
                        <MenuItem key={m.id_major} value={m.id_major}>
                            {m.name}
                        </MenuItem>
                    ))}
                </TextField>

                <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap" }} useFlexGap>
                    <Button
                        variant="outlined"
                        color="primary"
                        startIcon={<AddIcon />}
                        disabled={!selectedMajorId}
                        onClick={onAddTp}
                        sx={{ fontWeight: 700, whiteSpace: "nowrap" }}
                    >
                        Tambah TP
                    </Button>
                    <Button
                        variant="contained"
                        color="success"
                        startIcon={
                            saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />
                        }
                        disabled={!selectedMajorId || saving}
                        onClick={onSave}
                        sx={{ fontWeight: 800, whiteSpace: "nowrap" }}
                    >
                        {saving ? "Menyimpan..." : "Simpan TP Jurusan"}
                    </Button>
                </Stack>
            </Stack>
        </Card>
    );
};

export default TpToolbar;
