import React from "react";
import { Alert, Box, Card, CircularProgress, Stack } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { DashboardHeader } from "@components/Headers";
import { usePklAttendance } from "./hooks/usePklAttendance";
import { getEmptyRegistrationsMessage } from "./utils/attendanceHelpers";
import AttendanceToolbar from "./List/components/AttendanceToolbar";
import AttendanceHeaderInfo from "./List/components/AttendanceHeaderInfo";
import AttendanceTable from "./List/components/AttendanceTable";
import AddAttendanceDialog from "./Create/AddAttendanceDialog";
import SignatureCanvasDialog from "./Signature/SignatureCanvasDialog";
import LogbookFaceVerifyDialog from "../dashboardPklLogbook/Verify/LogbookFaceVerifyDialog";
import AttendanceLocationSettingDialog from "./Location/AttendanceLocationSettingDialog";

const DashboardPklAttendance: React.FC = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const {
        currentRole,
        isStudent,
        canSignConfirm,
        registrations,
        selectedRegId,
        sheet,
        editableRows,
        loadingRegs,
        loadingSheet,
        savingDate,
        exporting,
        signTarget,
        savingSign,
        lastSignature,
        addOpen,
        addingSave,
        checkoutRow,
        locationOpen,
        savingLocation,
        setSignTarget,
        setAddOpen,
        setCheckoutRow,
        setLocationOpen,
        handleRegChange,
        handleRowFieldChange,
        handleSaveRow,
        handleSaveSignature,
        handleExportDocx,
        handleAddAttendance,
        handleCheckoutVerified,
        handleSaveLocation,
    } = usePklAttendance();

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            <DashboardHeader
                title="Presensi Kehadiran Peserta PKL"
                description="Catat jam datang/pulang, keterangan tidak hadir, paraf konfirmasi digital Pembimbing IDUKA, serta ekspor dokumen Word."
            />

            <Stack spacing={2.5} sx={{ mt: 2 }}>
                <AttendanceToolbar
                    registrations={registrations}
                    selectedRegId={selectedRegId}
                    loadingRegs={loadingRegs}
                    exporting={exporting}
                    canManageLocation={!isStudent}
                    onRegChange={handleRegChange}
                    onOpenAdd={() => setAddOpen(true)}
                    onOpenLocation={() => setLocationOpen(true)}
                    onExportDocx={handleExportDocx}
                />

                {!loadingRegs && registrations.length === 0 && (
                    <Alert severity="info">{getEmptyRegistrationsMessage(currentRole)}</Alert>
                )}

                {isStudent && sheet?.today_is_holiday && (
                    <Alert severity="info">
                        Hari ini ({sheet.today_day_name || "Hari ini"}, {sheet.today_date}) adalah <strong>Hari Libur PKL</strong> sesuai jadwal {sheet.tempat_pkl}.
                    </Alert>
                )}

                {loadingSheet ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                        <CircularProgress size={32} />
                    </Box>
                ) : sheet ? (
                    <Card
                        variant="outlined"
                        sx={{
                            borderRadius: 2.5,
                            overflow: "hidden",
                            bgcolor: isDark ? "#09090b" : "#ffffff",
                            borderColor: isDark ? "#27272a" : "#cbd5e1",
                        }}
                    >
                        <AttendanceHeaderInfo sheet={sheet} />
                        <AttendanceTable
                            sheet={sheet}
                            editableRows={editableRows}
                            isStudent={isStudent}
                            canSignConfirm={canSignConfirm}
                            savingDate={savingDate}
                            onRowFieldChange={handleRowFieldChange}
                            onSaveRow={handleSaveRow}
                            onOpenSign={setSignTarget}
                            onOpenCheckout={setCheckoutRow}
                        />
                    </Card>
                ) : null}
            </Stack>

            <SignatureCanvasDialog
                open={Boolean(signTarget)}
                title={
                    signTarget?.mode === "footer"
                        ? "Tanda Tangan Digital Pembimbing IDUKA"
                        : `Paraf Konfirmasi Hari Ke-${signTarget?.row?.hari_ke || ""}`
                }
                subtitle={
                    signTarget?.mode === "footer"
                        ? `Dokumen Presensi PKL — ${sheet?.nama_peserta || ""}`
                        : signTarget?.row?.date_label
                }
                initialSignature={
                    signTarget?.mode === "footer"
                        ? sheet?.footer_paraf_signature
                        : signTarget?.row?.paraf_signature
                }
                savedSignature={lastSignature}
                loading={savingSign}
                onClose={() => setSignTarget(null)}
                onSave={handleSaveSignature}
            />

            <AddAttendanceDialog
                isOpen={addOpen}
                isStudent={isStudent}
                existingRows={editableRows}
                todayDate={sheet?.today_date}
                todayDayName={sheet?.today_day_name}
                todayIsHoliday={sheet?.today_is_holiday}
                todayScheduledMasuk={sheet?.today_scheduled_masuk}
                todayScheduledPulang={sheet?.today_scheduled_pulang}
                studentName={sheet?.nama_peserta}
                workplaceName={sheet?.tempat_pkl}
                workplaceLat={sheet?.workplace_latitude}
                workplaceLng={sheet?.workplace_longitude}
                radiusMeters={sheet?.radius_meters ?? 100}
                saving={addingSave}
                onClose={() => setAddOpen(false)}
                onSubmit={handleAddAttendance}
            />

            <LogbookFaceVerifyDialog
                open={Boolean(checkoutRow)}
                action="checkout"
                entryDate={checkoutRow?.date || ""}
                workplaceName={sheet?.tempat_pkl || "Tempat PKL"}
                workplaceLat={sheet?.workplace_latitude}
                workplaceLng={sheet?.workplace_longitude}
                radiusMeters={sheet?.radius_meters ?? 100}
                onClose={() => setCheckoutRow(null)}
                onSubmit={handleCheckoutVerified}
            />

            <AttendanceLocationSettingDialog
                isOpen={locationOpen}
                supervisorId={sheet?.id_internship_supervisor}
                workplaceName={sheet?.tempat_pkl}
                latitude={sheet?.workplace_latitude}
                longitude={sheet?.workplace_longitude}
                radiusMeters={sheet?.radius_meters ?? 100}
                saving={savingLocation}
                onClose={() => setLocationOpen(false)}
                onSave={handleSaveLocation}
            />
        </Box>
    );
};

export default DashboardPklAttendance;
