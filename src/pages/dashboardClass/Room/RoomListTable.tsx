import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Avatar,
    Box,
    Button,
    Chip,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    TableCell,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import {
    CalendarMonth,
    ContentCopy,
    DeleteOutlined,
    Edit,
    Groups,
    Search,
    Visibility,
} from "@mui/icons-material";
import { BaseTable } from "@components/Table";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import TableBody from "@components/Table/TableBody";
import TableRow from "@components/Table/TableRow";
import type { TableHeaderType } from "@components/Table/TableBody";
import ClassService from "@api/class/service";
import type { ClassDetailModel, ClassResponseModel } from "@api/class/model";
import useDashboardClassStore from "../store";
import DetailClassCardDialog from "../Detail/DetailClassCardDialog";
import ManageClassStudentsDialog from "../ManageStudents/ManageClassStudentsDialog";
import RoomAssignmentDialog, { type RoomEditingTarget } from "./RoomAssignmentDialog";
import { snackbar } from "@utils/snackbar";

interface RoomRow {
    id_detail_kelas: string;
    id_class: string;
    id_school_information: string;
    id_class_guardian?: string | null;
    classItem: ClassResponseModel;
    detail: ClassDetailModel;
}

const ROOM_HEADERS: TableHeaderType[] = [
    { label: "Tingkat", width: "95px" },
    { label: "Nama Kelas", width: "170px" },
    { label: "Jurusan", width: "220px" },
    { label: "Lantai", width: "95px" },
    { label: "Periode", width: "150px" },
    { label: "Wali Kelas", width: "220px" },
];

interface RoomListTableProps {
    isCreateOpen: boolean;
    onCloseCreate: () => void;
}

const RoomListTable = ({ isCreateOpen, onCloseCreate }: RoomListTableProps) => {
    const { state } = useDashboardClassStore();
    const [masterClasses, setMasterClasses] = useState<ClassResponseModel[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const [selectedPeriod, setSelectedPeriod] = useState<string>("");
    const [kelasFilter, setKelasFilter] = useState<string>("");
    const [majorFilter, setMajorFilter] = useState<string>("");
    const [searchText, setSearchText] = useState<string>("");

    const [detailId, setDetailId] = useState<string | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [manageStudentsClass, setManageStudentsClass] = useState<ClassResponseModel | null>(null);
    const [isManageStudentsOpen, setIsManageStudentsOpen] = useState(false);
    const [editingTarget, setEditingTarget] = useState<RoomEditingTarget | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<RoomRow | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const [isCopyOpen, setIsCopyOpen] = useState(false);
    const [sourcePeriodId, setSourcePeriodId] = useState<string>("");
    const [isCopying, setIsCopying] = useState(false);

    const handleOpenCopy = () => {
        const otherPeriod = state.schoolInformations.find(
            (s) => s.id_school_information !== selectedPeriod
        );
        setSourcePeriodId(otherPeriod?.id_school_information || "");
        setIsCopyOpen(true);
    };

    const handleConfirmCopyPeriod = async () => {
        if (!selectedPeriod || !sourcePeriodId || sourcePeriodId === selectedPeriod) {
            snackbar.error("Pilih periode sumber yang berbeda dari periode tujuan.");
            return;
        }
        const sourceItems: Array<{ id_class: string; id_class_guardian?: string | null }> = [];
        for (const cls of masterClasses) {
            const srcDet = (cls.details || []).find(
                (d) => d.id_school_information === sourcePeriodId
            );
            const alreadyInTarget = (cls.details || []).some(
                (d) => d.id_school_information === selectedPeriod
            );
            if (srcDet && !alreadyInTarget) {
                sourceItems.push({
                    id_class: cls.id_class,
                    id_class_guardian: srcDet.id_class_guardian || null,
                });
            }
        }
        if (sourceItems.length === 0) {
            snackbar.info("Semua kelas dari periode sumber sudah ada di periode ini (atau periode sumber kosong).");
            setIsCopyOpen(false);
            return;
        }
        setIsCopying(true);
        const service = new ClassService();
        let successCount = 0;
        for (const item of sourceItems) {
            await service.upsertDetail(
                item.id_class,
                {
                    id_school_information: selectedPeriod,
                    id_class_guardian: item.id_class_guardian,
                },
                {
                    onSuccess: () => {
                        successCount++;
                    },
                    onError: () => {},
                }
            );
        }
        setIsCopying(false);
        setIsCopyOpen(false);
        fetchAllMasterClasses();
        snackbar.success(`${successCount} ruang kelas berhasil disalin ke periode ini.`);
    };

    // Default period to active school information
    useEffect(() => {
        if (!selectedPeriod && state.schoolInformations.length > 0) {
            const active = state.schoolInformations.find((s) => s.status) || state.schoolInformations[0];
            if (active) setSelectedPeriod(active.id_school_information);
        }
    }, [state.schoolInformations, selectedPeriod]);

    const fetchAllMasterClasses = useCallback(async () => {
        setIsLoading(true);
        const service = new ClassService();
        await service.getAll(
            {
                onSuccess: (res) => {
                    setMasterClasses(res.data || []);
                },
                onError: (err) => {
                    snackbar.error(err?.message || "Gagal memuat data ruang kelas");
                },
                onFullfilled: () => setIsLoading(false),
            },
            { params: { page: 1, limit: 500, sort: "name", order_by: "asc" } }
        );
    }, []);

    useEffect(() => {
        fetchAllMasterClasses();
    }, [fetchAllMasterClasses]);

    const roomRows = useMemo<RoomRow[]>(() => {
        const rows: RoomRow[] = [];
        for (const cls of masterClasses) {
            const details = cls.details || [];
            for (const det of details) {
                if (selectedPeriod && det.id_school_information !== selectedPeriod) continue;
                if (kelasFilter && cls.kelas !== kelasFilter) continue;
                if (majorFilter && cls.id_major !== majorFilter) continue;

                const guardianObj =
                    state.employees.find((e) => e.id === det.id_class_guardian) ||
                    det.class_guardian;
                const guardianName = guardianObj
                    ? `${guardianObj.first_name} ${guardianObj.last_name || ""}`.toLowerCase()
                    : "";

                if (searchText.trim()) {
                    const q = searchText.trim().toLowerCase();
                    const matchesClass = cls.name?.toLowerCase().includes(q);
                    const matchesGuardian = guardianName.includes(q);
                    if (!matchesClass && !matchesGuardian) continue;
                }

                rows.push({
                    id_detail_kelas: det.id_detail_kelas,
                    id_class: cls.id_class,
                    id_school_information: det.id_school_information,
                    id_class_guardian: det.id_class_guardian,
                    classItem: cls,
                    detail: det,
                });
            }
        }
        return rows;
    }, [masterClasses, selectedPeriod, kelasFilter, majorFilter, searchText, state.employees]);

    const handleConfirmDeleteRoom = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        const service = new ClassService();
        await service.deleteDetail(deleteTarget.id_detail_kelas, {
            onSuccess: () => {
                snackbar.success(`Ruang kelas "${deleteTarget.classItem.name}" dihapus dari periode ini`);
                setDeleteTarget(null);
                fetchAllMasterClasses();
            },
            onError: (err) => {
                snackbar.error(err?.message || "Gagal menghapus ruang kelas");
            },
            onFullfilled: () => setIsDeleting(false),
        });
    };

    const renderActions = (row: RoomRow) => (
        <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
            <Tooltip title="Detail Kelas">
                <IconButton
                    size="small"
                    color="info"
                    onClick={() => {
                        setDetailId(row.id_class);
                        setIsDetailOpen(true);
                    }}
                >
                    <Visibility fontSize="small" />
                </IconButton>
            </Tooltip>
            <Tooltip title="Kelola Siswa">
                <IconButton
                    size="small"
                    color="primary"
                    onClick={() => {
                        setManageStudentsClass(row.classItem);
                        setIsManageStudentsOpen(true);
                    }}
                >
                    <Groups fontSize="small" />
                </IconButton>
            </Tooltip>
            <Tooltip title="Edit Wali Kelas">
                <IconButton
                    size="small"
                    color="primary"
                    onClick={() =>
                        setEditingTarget({
                            id_class: row.id_class,
                            id_school_information: row.id_school_information,
                            id_class_guardian: row.id_class_guardian,
                        })
                    }
                >
                    <Edit fontSize="small" />
                </IconButton>
            </Tooltip>
            <Tooltip title="Hapus dari Periode">
                <IconButton
                    size="small"
                    color="error"
                    onClick={() => setDeleteTarget(row)}
                >
                    <DeleteOutlined fontSize="small" />
                </IconButton>
            </Tooltip>
        </div>
    );

    return (
        <div className="w-full space-y-4">
            {/* Filter Bar */}
            <div className="bg-theme-secondary/40 border border-light-dark p-3.5 rounded-xl flex flex-wrap items-center gap-3">
                <FormControl size="small" sx={{ minWidth: 210, flex: { xs: "1 1 100%", sm: "0 0 auto" } }}>
                    <InputLabel id="room-periode-label">Periode</InputLabel>
                    <Select
                        labelId="room-periode-label"
                        label="Periode"
                        value={selectedPeriod}
                        onChange={(e) => setSelectedPeriod(e.target.value)}
                        sx={{ borderRadius: "8px", fontWeight: 600 }}
                        startAdornment={<CalendarMonth sx={{ color: "primary.main", mr: 1, fontSize: 20 }} />}
                    >
                        <MenuItem value="">
                            <em>Semua Periode</em>
                        </MenuItem>
                        {state.schoolInformations.map((si) => (
                            <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                {si.periode || "Periode"} {si.status ? "(Aktif)" : ""}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 140 }}>
                    <InputLabel id="room-tingkat-label">Tingkat</InputLabel>
                    <Select
                        labelId="room-tingkat-label"
                        label="Tingkat"
                        value={kelasFilter}
                        onChange={(e) => setKelasFilter(e.target.value)}
                        sx={{ borderRadius: "8px" }}
                    >
                        <MenuItem value="">Semua Tingkat</MenuItem>
                        <MenuItem value="10">Kelas 10</MenuItem>
                        <MenuItem value="11">Kelas 11</MenuItem>
                        <MenuItem value="12">Kelas 12</MenuItem>
                    </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 180 }}>
                    <InputLabel id="room-major-label">Jurusan</InputLabel>
                    <Select
                        labelId="room-major-label"
                        label="Jurusan"
                        value={majorFilter}
                        onChange={(e) => setMajorFilter(e.target.value)}
                        sx={{ borderRadius: "8px" }}
                    >
                        <MenuItem value="">Semua Jurusan</MenuItem>
                        {state.majors.map((m) => (
                            <MenuItem key={m.id_major} value={m.id_major}>
                                {m.name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <TextField
                    size="small"
                    placeholder="Cari kelas / wali kelas..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    sx={{ minWidth: 220, flex: 1 }}
                    slotProps={{
                        input: {
                            startAdornment: <Search sx={{ color: "text.secondary", mr: 1, fontSize: 18 }} />,
                        },
                    }}
                />

                {selectedPeriod && state.schoolInformations.length > 1 && (
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<ContentCopy fontSize="small" />}
                        onClick={handleOpenCopy}
                        sx={{ textTransform: "none", borderRadius: "8px", fontWeight: 600 }}
                    >
                        Salin dari Periode Lain
                    </Button>
                )}
            </div>

            {/* Table */}
            <BaseTable breakpoint={1200}>
                <TableBody
                    header={ROOM_HEADERS}
                    isLoading={isLoading}
                    dataLength={roomRows.length}
                    skeletonRows={5}
                >
                    {roomRows.map((row, index) => {
                        const major =
                            state.majors.find((m) => m.id_major === row.classItem.id_major) ||
                            row.classItem.major;
                        const guardian =
                            state.employees.find((e) => e.id === row.id_class_guardian) ||
                            row.detail.class_guardian;
                        const period =
                            state.schoolInformations.find(
                                (s) => s.id_school_information === row.id_school_information
                            ) || row.detail.school_information;

                        return (
                            <TableRow
                                key={row.id_detail_kelas}
                                index={index}
                                header={ROOM_HEADERS}
                                actions={renderActions(row)}
                            >
                                <TableCell sx={{ py: 1 }}>
                                    <Chip
                                        label={row.classItem.kelas ? `Kelas ${row.classItem.kelas}` : "-"}
                                        size="small"
                                        variant="outlined"
                                        color="primary"
                                        sx={{ fontWeight: 600 }}
                                    />
                                </TableCell>

                                <TableCell sx={{ py: 1, fontWeight: 700 }}>
                                    {row.classItem.name || "-"}
                                </TableCell>

                                <TableCell sx={{ py: 1 }}>
                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                        {major?.name || "-"}
                                    </Typography>
                                </TableCell>

                                <TableCell sx={{ py: 1 }}>
                                    {row.classItem.floor != null ? (
                                        <Chip
                                            label={`Lantai ${row.classItem.floor}`}
                                            size="small"
                                            variant="outlined"
                                            sx={{ fontWeight: 600 }}
                                        />
                                    ) : (
                                        <Typography variant="caption" color="text.disabled">
                                            -
                                        </Typography>
                                    )}
                                </TableCell>

                                <TableCell sx={{ py: 1 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        {period?.periode || "-"}
                                    </Typography>
                                </TableCell>

                                <TableCell sx={{ py: 1 }}>
                                    {guardian ? (
                                        <div>
                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                {guardian.first_name} {guardian.last_name || ""}
                                            </Typography>
                                            {guardian.niy && (
                                                <Typography variant="caption" color="text.secondary">
                                                    NIY: {guardian.niy}
                                                </Typography>
                                            )}
                                        </div>
                                    ) : (
                                        <Typography variant="caption" color="text.disabled">
                                            Belum ditentukan
                                        </Typography>
                                    )}
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </BaseTable>

            {/* Dialog Tambah / Edit Ruang Kelas */}
            <RoomAssignmentDialog
                isOpen={isCreateOpen || Boolean(editingTarget)}
                onClose={() => {
                    onCloseCreate();
                    setEditingTarget(null);
                }}
                onSaved={fetchAllMasterClasses}
                masterClasses={masterClasses}
                defaultPeriodId={selectedPeriod}
                editingTarget={editingTarget}
            />

            {/* Detail Kelas Dialog */}
            <DetailClassCardDialog
                isOpen={isDetailOpen}
                onClose={() => {
                    setDetailId(null);
                    setIsDetailOpen(false);
                }}
                id={detailId}
            />

            {/* Kelola Siswa Dialog */}
            <ManageClassStudentsDialog
                isOpen={isManageStudentsOpen}
                onClose={() => {
                    setManageStudentsClass(null);
                    setIsManageStudentsOpen(false);
                }}
                classItem={manageStudentsClass}
                onSuccess={fetchAllMasterClasses}
            />

            {/* Konfirmasi Hapus Ruang Kelas */}
            <BaseDialog
                isOpen={Boolean(deleteTarget)}
                onClose={() => !isDeleting && setDeleteTarget(null)}
                maxWidth="xs"
            >
                <DialogHeader
                    title="Konfirmasi Hapus Ruang Kelas"
                    onClose={() => !isDeleting && setDeleteTarget(null)}
                />
                <DialogBody>
                    <Box sx={{ textAlign: "center", py: 2 }}>
                        <Avatar
                            sx={{
                                width: 56,
                                height: 56,
                                bgcolor: "rgba(239, 68, 68, 0.1)",
                                color: "error.main",
                                mx: "auto",
                                mb: 2,
                                border: "1.5px solid",
                                borderColor: "error.light",
                            }}
                        >
                            <DeleteOutlined sx={{ fontSize: 30 }} />
                        </Avatar>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }} gutterBottom>
                            Hapus Ruang Kelas dari Periode?
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Apakah Anda yakin ingin menghapus ruang kelas{" "}
                            <strong>"{deleteTarget?.classItem.name || "-"}"</strong> dari periode{" "}
                            <strong>
                                {state.schoolInformations.find(
                                    (s) => s.id_school_information === deleteTarget?.id_school_information
                                )?.periode ||
                                    deleteTarget?.detail.school_information?.periode ||
                                    "ini"}
                            </strong>
                            ? Master kelas tidak akan terhapus.
                        </Typography>
                    </Box>
                </DialogBody>
                <DialogFooter>
                    <Button
                        onClick={() => setDeleteTarget(null)}
                        color="inherit"
                        disabled={isDeleting}
                        sx={{ textTransform: "none", borderRadius: "8px" }}
                    >
                        Batal
                    </Button>
                    <Button
                        variant="contained"
                        color="error"
                        onClick={handleConfirmDeleteRoom}
                        disabled={isDeleting}
                        sx={{ borderRadius: "8px", textTransform: "none", px: 2.5, fontWeight: 600 }}
                    >
                        {isDeleting ? "Menghapus..." : "Ya, Hapus"}
                    </Button>
                </DialogFooter>
            </BaseDialog>

            {/* Konfirmasi Salin Ruang Kelas dari Periode Lain */}
            <BaseDialog
                isOpen={isCopyOpen}
                onClose={() => !isCopying && setIsCopyOpen(false)}
                maxWidth="xs"
            >
                <DialogHeader
                    title="Salin Ruang Kelas dari Periode Lain"
                    onClose={() => !isCopying && setIsCopyOpen(false)}
                />
                <DialogBody>
                    <div className="flex flex-col gap-3 py-1">
                        <Typography variant="body2" color="text.secondary">
                            Pilih periode sumber untuk menyalin daftar kelas (id_class) &amp; wali kelas ke periode{" "}
                            <strong>
                                {state.schoolInformations.find(
                                    (s) => s.id_school_information === selectedPeriod
                                )?.periode || "tujuan"}
                            </strong>
                            . Kelas yang sudah ada tidak akan diduplikasi.
                        </Typography>
                        <TextField
                            select
                            label="Periode Sumber"
                            fullWidth
                            size="small"
                            value={sourcePeriodId}
                            onChange={(e) => setSourcePeriodId(e.target.value)}
                        >
                            {state.schoolInformations
                                .filter((s) => s.id_school_information !== selectedPeriod)
                                .map((si) => (
                                    <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                        {si.periode || "Periode"} {si.status ? "(Aktif)" : ""}
                                    </MenuItem>
                                ))}
                        </TextField>
                    </div>
                </DialogBody>
                <DialogFooter>
                    <Button
                        onClick={() => setIsCopyOpen(false)}
                        color="inherit"
                        disabled={isCopying}
                        sx={{ textTransform: "none", borderRadius: "8px" }}
                    >
                        Batal
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleConfirmCopyPeriod}
                        disabled={isCopying || !sourcePeriodId}
                        sx={{ borderRadius: "8px", textTransform: "none", px: 2.5, fontWeight: 600 }}
                    >
                        {isCopying ? "Menyalin..." : "Salin Ruang Kelas"}
                    </Button>
                </DialogFooter>
            </BaseDialog>
        </div>
    );
};

export default RoomListTable;
