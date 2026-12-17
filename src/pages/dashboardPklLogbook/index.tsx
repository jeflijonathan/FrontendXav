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
import LogbookLocationCard from "./Location/LogbookLocationCard";
import LogbookEntryForm from "./Create/LogbookEntryForm";
import LogbookHistoryList from "./List/LogbookHistoryList";
import LogbookFaceVerifyDialog from "./Verify/LogbookFaceVerifyDialog";

const DashboardPklLogbook: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const {
        isStudent,
        canEditLocation,
        registrations,
        selectedRegId,
        logbookData,
        loadingRegs,
        loadingLogs,
        savingEntry,
        verifyModal,
        setVerifyModal,
        handleRegChange,
        handleSaveLocation,
        handleSaveHoliday,
        handleSaveWorkEntry,
        handleUpdateDescription,
        handleVerifyAttendanceSubmit,
    } = usePklLogbook();

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            <DashboardHeader
                title="Logbook Harian Peserta PKL"
                subtitle="Catat aktivitas harian PKL dengan validasi lokasi kerja (GPS) dan verifikasi wajah + liveness kamera langsung."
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
                        <LogbookLocationCard
                            supervisorId={logbookData.id_internship_supervisor}
                            workplaceName={logbookData.tempat_pkl}
                            latitude={logbookData.workplace_latitude}
                            longitude={logbookData.workplace_longitude}
                            radiusMeters={logbookData.radius_meters}
                            canEditLocation={canEditLocation}
                            onSaveLocation={handleSaveLocation}
                        />

                        <LogbookEntryForm
                            entries={logbookData.entries}
                            savingHoliday={savingEntry}
                            onSaveHoliday={handleSaveHoliday}
                            onSaveWorkEntry={handleSaveWorkEntry}
                            onOpenVerify={(action, entryDate, description) =>
                                setVerifyModal({ action, entryDate, description })
                            }
                        />

                        <LogbookHistoryList
                            entries={logbookData.entries}
                            onUpdateDescription={handleUpdateDescription}
                        />
                    </>
                ) : null}
            </Stack>

            {verifyModal && logbookData && (
                <LogbookFaceVerifyDialog
                    open={Boolean(verifyModal)}
                    action={verifyModal.action}
                    entryDate={verifyModal.entryDate}
                    workplaceName={logbookData.tempat_pkl}
                    workplaceLat={logbookData.workplace_latitude}
                    workplaceLng={logbookData.workplace_longitude}
                    radiusMeters={logbookData.radius_meters}
                    onClose={() => setVerifyModal(null)}
                    onSubmit={handleVerifyAttendanceSubmit}
                />
            )}
        </Box>
    );
};

export default DashboardPklLogbook;
