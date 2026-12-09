import React, { useEffect } from "react";
import { Box, Button, FormControl, InputLabel, MenuItem, Paper, Select, Tooltip } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { DashboardHeader } from "@components/Headers";
import GuruPiketAndApprovalCard from "./components/GuruPiketAndApprovalCard";
import { useScheduleStore } from "./store/useScheduleStore";
import { useSchedulePermissions } from "./utils/permissions";

const JadwalPiketPage: React.FC = () => {
    const {
        schoolInformations,
        selectedSchoolInfoId,
        setSchoolInformationId,
        selectedSemester,
        setSelectedSemester,
        copyPiketFromSemester,
        loadScheduleFromDatabase,
    } = useScheduleStore();
    const { canEditSchedule } = useSchedulePermissions();

    useEffect(() => {
        loadScheduleFromDatabase();
    }, [loadScheduleFromDatabase]);

    return (
        <Box sx={{ p: { xs: 2, sm: 3 }, minHeight: "100vh" }}>
            <DashboardHeader
                title="Jadwal Guru Piket"
                description="Daftar jadwal guru pengawas piket harian, deteksi bentrok mengajar, dan ekspor jadwal piket."
            />

            <Paper variant="outlined" sx={{ p: 2, mb: 2.5, borderRadius: 2.5, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2 }}>
                <FormControl size="small" sx={{ minWidth: 240 }}>
                    <InputLabel>Tahun Ajaran</InputLabel>
                    <Select
                        value={selectedSchoolInfoId || ""}
                        label="Tahun Ajaran"
                        onChange={(e) => setSchoolInformationId(e.target.value)}
                    >
                        {schoolInformations.map((si) => (
                            <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                {si.periode} {si.status ? "(Aktif)" : ""}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 180 }}>
                    <InputLabel>Semester</InputLabel>
                    <Select
                        value={selectedSemester}
                        label="Semester"
                        onChange={(e) => setSelectedSemester(e.target.value as "Ganjil" | "Genap")}
                    >
                        <MenuItem value="Ganjil">Semester Ganjil</MenuItem>
                        <MenuItem value="Genap">Semester Genap</MenuItem>
                    </Select>
                </FormControl>

                {canEditSchedule && (
                    <Tooltip
                        title={`Salin daftar guru piket dari Semester ${
                            selectedSemester === "Genap" ? "Ganjil" : "Genap"
                        } ke Semester ${selectedSemester}`}
                    >
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<ContentCopyIcon />}
                            onClick={() =>
                                copyPiketFromSemester(selectedSemester === "Genap" ? "Ganjil" : "Genap")
                            }
                            sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, height: 40 }}
                        >
                            {selectedSemester === "Genap" ? "Salin Piket Ganjil" : "Salin Piket Genap"}
                        </Button>
                    </Tooltip>
                )}
            </Paper>

            <GuruPiketAndApprovalCard mode="piket-only" />
        </Box>
    );
};

export default JadwalPiketPage;
