import React from "react";
import { Box, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type { InternshipAttendanceSheetResponse } from "@api/internshipSupervisor/model";

interface AttendanceHeaderInfoProps {
    sheet: InternshipAttendanceSheetResponse;
}

export const AttendanceHeaderInfo: React.FC<AttendanceHeaderInfoProps> = ({ sheet }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    return (
        <Box
            sx={{
                p: 2.5,
                borderBottom: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                bgcolor: isDark ? "#18181b" : "#f8fafc",
            }}
        >
            <Typography
                variant="subtitle1"
                align="center"
                sx={{ mb: 2, letterSpacing: "0.04em", fontWeight: 900 }}
            >
                PRESENSI KEHADIRAN PESERTA PKL
            </Typography>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "210px 1fr" },
                    rowGap: 0.75,
                    columnGap: 1.5,
                    maxWidth: 720,
                }}
            >
                <Typography variant="body2" color="text.secondary">
                    Nama Peserta Didik
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 800 }}>
                    : {sheet.nama_peserta} ({sheet.kelas})
                </Typography>

                <Typography variant="body2" color="text.secondary">
                    Tempat PKL
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 800 }}>
                    : {sheet.tempat_pkl}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                    Nama Pembimbing IDUKA
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 800 }}>
                    : {sheet.nama_pembimbing_iduka}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                    Nama Guru Pembimbing
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 800 }}>
                    : {sheet.nama_guru_pembimbing}
                </Typography>
            </Box>
        </Box>
    );
};

export default AttendanceHeaderInfo;
