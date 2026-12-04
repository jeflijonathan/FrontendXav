import React, { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import SettingsIcon from "@mui/icons-material/Settings";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { DashboardHeader } from "@components/Headers";
import type { LeaveLetterItem } from "@api/dailyAttendance/model";
import { useLeaveLetterList } from "./List/hook/useLeaveLetterList";
import LeaveLetterTable from "./List/LeaveLetterTable";
import CreateLeaveCardDialog from "./Create/CreateLeaveCardDialog";
import UpdateLeaveCardDialog from "./Update/UpdateLeaveCardDialog";
import DetailLeaveCardDialog, { type ProofDialogData } from "./Detail/DetailLeaveCardDialog";
import RejectLeaveCardDialog from "./Components/RejectLeaveCardDialog";
import LetterTypeManagerCardDialog from "./Components/LetterTypeManagerCardDialog";

const DashboardLeaveLetters: React.FC = () => {
    const {
        state,
        setState,
        activeTodayLetters,
        paginatedLetters,
        totalPages,
        verifyingId,
        fetchLeaveLetters,
        cancelLeaveLetter,
        rejectLeaveLetter,
        changeStatus,
    } = useLeaveLetterList();

    const {
        schoolInfos,
        selectedSchoolInfoId,
        context,
        isLoading,
        filterClassId,
        filterStatus,
        filterDate,
        searchQuery,
        sortBy,
        sortDir,
        page,
    } = state;

    const [openCreate, setOpenCreate] = useState(false);
    const [editTarget, setEditTarget] = useState<LeaveLetterItem | null>(null);
    const [rejectTarget, setRejectTarget] = useState<LeaveLetterItem | null>(null);
    const [proofDialog, setProofDialog] = useState<ProofDialogData | null>(null);
    const [openTypeManager, setOpenTypeManager] = useState(false);

    return (
        <Box>
            <DashboardHeader
                title="Surat Izin Siswa"
                description="Pengajuan surat izin siswa & pengurus kelas; pengelolaan, edit, serta konfirmasi oleh Guru Piket."
            />

            <Stack spacing={2.5} sx={{ mt: 2 }}>
                {context?.is_siswa && activeTodayLetters.length > 0 && (
                    <Card sx={{ border: "1px solid", borderColor: "primary.main", bgcolor: "rgba(37, 99, 235, 0.04)" }}>
                        <CardContent>
                            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                                <EventAvailableIcon color="primary" />
                                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                                    Surat Izin Berlangsung Hari Ini ({context.today})
                                </Typography>
                            </Stack>
                            <Stack spacing={1}>
                                {activeTodayLetters.map((lv) => (
                                    <Alert
                                        key={lv.id_leave_letter}
                                        severity={lv.status === "Dikonfirmasi" ? "success" : "warning"}
                                        action={
                                            <Button
                                                size="small"
                                                startIcon={<VisibilityIcon />}
                                                onClick={() =>
                                                    setProofDialog({
                                                        studentName: lv.student_name,
                                                        letterTypeName: lv.letter_type_name,
                                                        startDate: lv.start_date,
                                                        endDate: lv.end_date,
                                                        proofFileUrl: lv.proof_file_id
                                                            ? `/api/upload/${lv.proof_file_id}`
                                                            : lv.proof_file_url,
                                                        verifiedByName: lv.verified_by_name,
                                                        reason: lv.reason,
                                                    })
                                                }
                                            >
                                                Lihat Surat
                                            </Button>
                                        }
                                    >
                                        <strong>{lv.letter_type_name}</strong> ({lv.start_date} s/d {lv.end_date}) — Status:{" "}
                                        <strong>{lv.status}</strong>
                                        {lv.status === "Menunggu" && " (Menunggu konfirmasi Guru Piket sebelum masuk ke absensi)"}
                                    </Alert>
                                ))}
                            </Stack>
                        </CardContent>
                    </Card>
                )}

                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: { xs: "column", lg: "row" },
                            gap: 1.5,
                            alignItems: { xs: "stretch", lg: "center" },
                            justifyContent: "space-between",
                        }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: 1.5,
                                alignItems: "center",
                                flex: 1,
                            }}
                        >
                            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 190 } }}>
                                <InputLabel>Tahun Ajaran</InputLabel>
                                <Select
                                    value={selectedSchoolInfoId}
                                    label="Tahun Ajaran"
                                    onChange={(e) =>
                                        setState({
                                            selectedSchoolInfoId: e.target.value,
                                            filterClassId: "",
                                            page: 1,
                                        })
                                    }
                                >
                                    {schoolInfos.map((si) => (
                                        <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                            {si.periode} {si.status ? "(Aktif)" : ""}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            {!context?.is_siswa && (
                                <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 185 } }}>
                                    <InputLabel>Filter Kelas</InputLabel>
                                    <Select
                                        value={filterClassId}
                                        label="Filter Kelas"
                                        onChange={(e) => setState({ filterClassId: e.target.value, page: 1 })}
                                    >
                                        <MenuItem value="">Semua Kelas yang Diampu</MenuItem>
                                        {(context?.classes || []).map((c) => (
                                            <MenuItem key={c.id_class} value={c.id_class}>
                                                {c.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            )}

                            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 160 } }}>
                                <InputLabel>Status</InputLabel>
                                <Select
                                    value={filterStatus}
                                    label="Status"
                                    onChange={(e) => setState({ filterStatus: e.target.value, page: 1 })}
                                >
                                    <MenuItem value="ALL">Semua Status</MenuItem>
                                    <MenuItem value="Menunggu">Menunggu</MenuItem>
                                    <MenuItem value="Dikonfirmasi">Dikonfirmasi</MenuItem>
                                    <MenuItem value="Ditolak">Ditolak</MenuItem>
                                    <MenuItem value="Dibatalkan">Dibatalkan</MenuItem>
                                </Select>
                            </FormControl>

                            <TextField
                                size="small"
                                type="date"
                                label="Tanggal Izin"
                                slotProps={{ inputLabel: { shrink: true } }}
                                value={filterDate}
                                onChange={(e) => setState({ filterDate: e.target.value, page: 1 })}
                                sx={{ minWidth: { xs: "100%", sm: 170 } }}
                            />
                        </Box>

                        <Stack
                            direction="row"
                            spacing={1.25}
                            justifyContent="flex-end"
                            sx={{ flexShrink: 0 }}
                        >
                            {context?.can_manage_types && (
                                <Button
                                    variant="outlined"
                                    startIcon={<SettingsIcon />}
                                    onClick={() => setOpenTypeManager(true)}
                                    sx={{
                                        whiteSpace: "nowrap",
                                        height: 40,
                                        px: 2,
                                        borderRadius: "8px",
                                        textTransform: "none",
                                        fontWeight: 600,
                                    }}
                                >
                                    Jenis Surat
                                </Button>
                            )}
                            {context?.can_submit && (
                                <Button
                                    variant="contained"
                                    disableElevation
                                    startIcon={<AddIcon />}
                                    onClick={() => setOpenCreate(true)}
                                    sx={{
                                        whiteSpace: "nowrap",
                                        height: 40,
                                        px: 2.25,
                                        borderRadius: "8px",
                                        textTransform: "none",
                                        fontWeight: 600,
                                    }}
                                >
                                    Ajukan Surat Izin
                                </Button>
                            )}
                        </Stack>
                    </Box>
                </Paper>

                {context?.is_pengurus_kelas && !context.can_verify && (
                    <Alert severity="info">
                        Anda login sebagai <strong>Pengurus Kelas</strong>. Anda hanya dapat mengajukan surat izin untuk teman
                        satu kelas ({context.detected_class?.name || "-"}) dan melihat riwayat kelas. Surat yang sudah diajukan
                        tidak dapat diedit; persetujuan dan pengeditan hanya dapat dilakukan oleh <strong>Guru Piket</strong>.
                    </Alert>
                )}
                {context?.is_guru_mapel && (
                    <Alert severity="info">
                        Anda login sebagai <strong>Guru Mata Pelajaran</strong>. Anda dapat memantau riwayat surat izin siswa;
                        surat yang berstatus <strong>Dikonfirmasi</strong> otomatis tampil di menu Kehadiran/Absensi pada tanggal terkait.
                    </Alert>
                )}

                <LeaveLetterTable
                    letters={paginatedLetters}
                    isLoading={isLoading}
                    canVerify={Boolean(context?.can_verify)}
                    isSiswa={Boolean(context?.is_siswa)}
                    verifyingId={verifyingId}
                    searchQuery={searchQuery}
                    onSearchChange={(val) => setState({ searchQuery: val, page: 1 })}
                    sortBy={sortBy}
                    onSortByChange={(val) => setState({ sortBy: val })}
                    sortDir={sortDir}
                    onSortDirChange={(val) => setState({ sortDir: val })}
                    page={page}
                    totalPages={totalPages}
                    onPageChange={(newPage) => setState({ page: newPage })}
                    onViewDetail={setProofDialog}
                    onEdit={setEditTarget}
                    onReject={setRejectTarget}
                    onCancel={cancelLeaveLetter}
                    onQuickStatusChange={changeStatus}
                />
            </Stack>

            <CreateLeaveCardDialog
                isOpen={openCreate}
                onClose={() => setOpenCreate(false)}
                onRefresh={fetchLeaveLetters}
            />

            <UpdateLeaveCardDialog
                target={editTarget}
                onClose={() => setEditTarget(null)}
                onRefresh={fetchLeaveLetters}
                onPreviewProof={setProofDialog}
            />

            <DetailLeaveCardDialog
                open={Boolean(proofDialog)}
                onClose={() => setProofDialog(null)}
                data={proofDialog}
            />

            <RejectLeaveCardDialog
                target={rejectTarget}
                onClose={() => setRejectTarget(null)}
                onConfirmReject={rejectLeaveLetter}
                submitting={Boolean(rejectTarget && verifyingId === rejectTarget.id_leave_letter)}
            />

            <LetterTypeManagerCardDialog
                isOpen={openTypeManager}
                onClose={() => setOpenTypeManager(false)}
            />
        </Box>
    );
};

export default DashboardLeaveLetters;
