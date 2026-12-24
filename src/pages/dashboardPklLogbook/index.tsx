import React from "react";
import {
    Alert,
    Box,
    Card,
    CircularProgress,
    MenuItem,
    Stack,
    TextField,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { DashboardHeader } from "@components/Headers";
import { usePklLogbook } from "./hooks/usePklLogbook";
import { getEmptyLogbookRegMessage } from "./utils/logbookHelpers";
import LogbookEntryForm from "./Create/LogbookEntryForm";
import LogbookHistoryList from "./List/LogbookHistoryList";

const DashboardPklLogbook: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const {
        isStudent,
        registrations,
        selectedRegId,
        logbookData,
        loadingRegs,
        loadingLogs,
        savingEntry,
        handleRegChange,
        handleSaveWorkEntry,
        handleUpdateDescription,
    } = usePklLogbook();

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            <DashboardHeader
                title="Logbook Harian Peserta PKL"
                subtitle="Catat agenda dan keterangan kegiatan harian PKL sesuai tanggal kehadiran yang sudah tercatat di Presensi Peserta PKL."
            />

            <Stack spacing={2.5} sx={{ mt: 2 }}>
                {!isStudent && (
                    <Card
                        variant="outlined"
                        sx={{
                            p: 2,
                            borderRadius: 2.5,
                            bgcolor: isDark ? "#18181b" : "#ffffff",
                            borderColor: isDark ? "#27272a" : "#e2e8f0",
                        }}
                    >
                        <TextField
                            select
                            size="small"
                            label="Pilih Peserta Didik PKL"
                            value={selectedRegId}
                            onChange={(e) => handleRegChange(e.target.value)}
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
                    </Card>
                )}

                {!loadingRegs && registrations.length === 0 && (
                    <Alert severity="info">{getEmptyLogbookRegMessage(isStudent)}</Alert>
                )}

                {loadingLogs ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                        <CircularProgress size={32} />
                    </Box>
                ) : logbookData ? (
                    <>
                        <LogbookEntryForm
                            attendanceDates={logbookData.attendance_dates || []}
                            entries={logbookData.entries}
                            saving={savingEntry}
                            onSaveAgenda={handleSaveWorkEntry}
                        />

                        <LogbookHistoryList
                            entries={logbookData.entries}
                            onUpdateDescription={handleUpdateDescription}
                        />
                    </>
                ) : null}
            </Stack>
        </Box>
    );
};

export default DashboardPklLogbook;
