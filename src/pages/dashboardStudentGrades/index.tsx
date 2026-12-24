import React, { useState } from "react";
import { Box, Paper, Tab, Tabs } from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import WorkIcon from "@mui/icons-material/Work";
import { DashboardHeader } from "@components/Headers";
import RaporPage from "../dashboardRapor/RaporPage";
import DashboardPklGrades from "../dashboardPklGrades";

const DashboardStudentGrades: React.FC = () => {
    const [tab, setTab] = useState(0);

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            <DashboardHeader
                title="Nilai Akademik & Nilai PKL"
                description="Lihat rekap nilai akademik (rapor) dan penilaian Praktik Kerja Lapangan (PKL) Anda."
            />

            <Paper
                variant="outlined"
                sx={{ mt: 2, mb: 2.5, borderRadius: 2.5, overflow: "hidden" }}
            >
                <Tabs
                    value={tab}
                    onChange={(_, val) => setTab(val)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ px: 1 }}
                >
                    <Tab
                        icon={<SchoolIcon fontSize="small" />}
                        iconPosition="start"
                        label="Nilai Akademik"
                        sx={{ fontWeight: 700, textTransform: "none" }}
                    />
                    <Tab
                        icon={<WorkIcon fontSize="small" />}
                        iconPosition="start"
                        label="Nilai PKL"
                        sx={{ fontWeight: 700, textTransform: "none" }}
                    />
                </Tabs>
            </Paper>

            {tab === 0 ? <RaporPage embedded /> : <DashboardPklGrades embedded />}
        </Box>
    );
};

export default DashboardStudentGrades;
