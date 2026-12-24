import React from "react";
import { Box, Chip, Grid, Stack, TextField, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type { InternshipGradeResponse } from "@api/internshipSupervisor/model";
import { getScorePredicateColor } from "../../utils/gradeHelpers";

interface GradesHeaderInfoProps {
    gradeData: InternshipGradeResponse;
    projectTitle: string;
    finalScore: number | null;
    canEdit: boolean;
    onProjectTitleChange: (val: string) => void;
}

export const GradesHeaderInfo: React.FC<GradesHeaderInfoProps> = ({
    gradeData,
    projectTitle,
    finalScore,
    canEdit,
    onProjectTitleChange,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const infoItems = [
        { label: "Nama Peserta Didik", value: `${gradeData.nama_peserta} (NIS: ${gradeData.nis})` },
        { label: "Kelas / Jurusan", value: `${gradeData.kelas || "-"} • ${gradeData.major_name || "-"}` },
        { label: "Tempat PKL", value: gradeData.tempat_pkl },
        { label: "Nama Pembimbing IDUKA", value: gradeData.nama_pembimbing_iduka },
        { label: "Nama Guru Pembimbing", value: gradeData.nama_guru_pembimbing },
    ];

    return (
        <Box
            sx={{
                p: { xs: 2, md: 3 },
                borderBottom: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                bgcolor: isDark ? "#111827" : "#f8fafc",
            }}
        >
            <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                sx={{ justifyContent: "space-between", alignItems: { md: "center" }, mb: 2 }}
            >
                <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 900, letterSpacing: 0.4 }}>
                        DAFTAR NILAI MURID MATA PELAJARAN PKL
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                        SMK XAVERIUS PALEMBANG • TAHUN {gradeData.periode}
                    </Typography>
                </Box>
                <Chip
                    color={getScorePredicateColor(finalScore)}
                    label={`Nilai Akhir PKL: ${finalScore !== null ? finalScore : "-"}`}
                    sx={{ fontWeight: 900, fontSize: "13px", height: 32, px: 1 }}
                />
            </Stack>

            <Grid container spacing={1.5}>
                {infoItems.map((item) => (
                    <Grid key={item.label} size={{ xs: 12, md: 6 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            {item.label}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {item.value || "-"}
                        </Typography>
                    </Grid>
                ))}
                <Grid size={{ xs: 12 }}>
                    <TextField
                        size="small"
                        fullWidth
                        disabled={!canEdit}
                        label="Pekerjaan / Proyek"
                        placeholder="Tuliskan pekerjaan atau proyek yang dikerjakan selama PKL..."
                        value={projectTitle}
                        onChange={(e) => onProjectTitleChange(e.target.value)}
                    />
                </Grid>
            </Grid>
        </Box>
    );
};

export default GradesHeaderInfo;
