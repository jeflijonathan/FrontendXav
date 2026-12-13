/**
 * ClassTable — Representation Logic
 *
 * Pure UI component. Renders the class list table with filters, pagination,
 * and action dialogs. All state management is delegated to useClassTable (Framework Logic).
 * All data transformations are delegated to classTableHelper (Business Logic).
 *
 * Layer: Representation Logic (JSX, styling, conditional rendering)
 */
import {
    Avatar,
    Box,
    Button,
    TableCell,
    Chip,
    IconButton,
    type IconButtonProps,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
} from "@mui/material";
import { DeleteOutlined, Edit, Visibility, Groups } from "@mui/icons-material";
import { useState } from "react";
import { BaseTable, TableHeader } from "@components/Table";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import ClassService from "@api/class/service";
import { snackbar } from "@utils/snackbar";
import TableBody from "@components/Table/TableBody";
import TableRow from "@components/Table/TableRow";
import TableFooter from "@components/Table/TableFooter";
import TablePagination from "@components/Table/TablePagination";

import useClassTable from "./hook/useClassTable";
import {
    resolveClassRow,
    resolveStatusChip,
    formatClassDate,
} from "./utils/classTableHelper";
import type { ClassResponseModel } from "@api/class/model";
import type { MajorResponseModel } from "@api/major/model";

import DetailClassCardDialog from "../Detail/DetailClassCardDialog";
import UpdateClassCardDialog from "../Update/UpdateClassCardDialog";
import ManageClassStudentsDialog from "../ManageStudents/ManageClassStudentsDialog";

// ─── Filter constants ─────────────────────────────────────────────────────────

const KELAS_FILTER_OPTIONS = [
    { label: "Semua Tingkat", value: "" },
    { label: "Kelas 10", value: "10" },
    { label: "Kelas 11", value: "11" },
    { label: "Kelas 12", value: "12" },
];

const STATUS_FILTER_OPTIONS = [
    { label: "Semua Status", value: "" },
    { label: "Aktif", value: "true" },
    { label: "Non Aktif", value: "false" },
];

// ─── Component ────────────────────────────────────────────────────────────────

const ClassTable = () => {
    const {
        state,
        tableData,
        statusData,
        classHeaders,
        sortOptions,
        handleChangePage,
        handleSearch,
        handleSort,
        handleOrder,
        handleFilterKelas,
        handleFilterMajor,
        handleFilterStatus,
        handleFilterLimit,
        updateId,
        detailId,
        isDialogOpen,
        manageStudentsClass,
        isManageStudentsOpen,
        openDetailDialog,
        closeDetailDialog,
        openUpdateDialog,
        closeUpdateDialog,
        openManageStudentsDialog,
        closeManageStudentsDialog,
        refresh,
    } = useClassTable();

    const [deleteTarget, setDeleteTarget] = useState<ClassResponseModel | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        const svc = new ClassService();
        await svc.delete(deleteTarget.id_class || deleteTarget.id || "", {
            onSuccess: () => {
                snackbar.success(`Master kelas "${deleteTarget.name}" berhasil dihapus`);
                setDeleteTarget(null);
                refresh();
            },
            onError: (err: any) => {
                snackbar.error(err?.message || "Gagal menghapus master kelas");
            },
            onFullfilled: () => setIsDeleting(false),
        });
    };

    // Action buttons config per row
    const ListActions: Array<{
        label: string;
        icon: React.ReactNode;
        color: IconButtonProps["color"];
        onClick: (item: ClassResponseModel) => void;
    }> = [
        {
            label: "Detail",
            icon: <Visibility fontSize="small" />,
            color: "info",
            onClick: openDetailDialog,
        },
        {
            label: "Kelola Siswa",
            icon: <Groups fontSize="small" />,
            color: "primary",
            onClick: openManageStudentsDialog,
        },
        {
            label: "Edit",
            icon: <Edit fontSize="small" />,
            color: "primary",
            onClick: openUpdateDialog,
        },
        {
            label: "Hapus",
            icon: <DeleteOutlined fontSize="small" />,
            color: "error",
            onClick: (item) => setDeleteTarget(item),
        },
    ];

    const renderActions = (item: ClassResponseModel) => (
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
            {ListActions.map((action, index) => (
                <IconButton
                    key={index}
                    size="small"
                    color={action.color}
                    onClick={() => action.onClick(item)}
                    title={action.label}
                >
                    {action.icon}
                </IconButton>
            ))}
        </div>
    );

    return (
        <div className="flex flex-col gap-4">
            {/* Filter Bar: Periode, Tingkat, Jurusan, Status */}
            <div className="bg-theme-secondary/40 border border-light-dark p-3.5 rounded-xl flex flex-wrap items-center gap-3">
                {/* Filter Tingkat */}
                <FormControl size="small" sx={{ minWidth: 140, flex: { xs: "1 1 auto", sm: "0 0 auto" } }}>
                    <InputLabel id="filter-tingkat-label">Tingkat</InputLabel>
                    <Select
                        labelId="filter-tingkat-label"
                        label="Tingkat"
                        value={state.filters.kelas}
                        onChange={(e) => handleFilterKelas(e.target.value)}
                        sx={{ borderRadius: "8px" }}
                    >
                        {KELAS_FILTER_OPTIONS.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>
                                {opt.label}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                {/* Filter Jurusan */}
                <FormControl size="small" sx={{ minWidth: 160, flex: { xs: "1 1 auto", sm: "0 0 auto" } }}>
                    <InputLabel id="filter-major-label">Jurusan</InputLabel>
                    <Select
                        labelId="filter-major-label"
                        label="Jurusan"
                        value={state.filters.id_major}
                        onChange={(e) => handleFilterMajor(e.target.value)}
                        sx={{ borderRadius: "8px" }}
                    >
                        <MenuItem value="">Semua Jurusan</MenuItem>
                        {state.majors.map((m: MajorResponseModel) => (
                            <MenuItem key={m.id_major} value={m.id_major}>
                                {m.name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                {/* Filter Status */}
                <FormControl size="small" sx={{ minWidth: 130, flex: { xs: "1 1 auto", sm: "0 0 auto" } }}>
                    <InputLabel id="filter-status-label">Status</InputLabel>
                    <Select
                        labelId="filter-status-label"
                        label="Status"
                        value={state.filters.status}
                        onChange={(e) => handleFilterStatus(e.target.value)}
                        sx={{ borderRadius: "8px" }}
                    >
                        {STATUS_FILTER_OPTIONS.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>
                                {opt.label}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </div>

            {/* Table Header: Search, Sort, Order */}
            <TableHeader
                search={state.search.value}
                onSearchChange={handleSearch}
                sortBy={state.filters.sort}
                onSortByChange={handleSort}
                sortOptions={sortOptions}
                sortDir={(state.filters.order_by as "asc" | "desc") || "desc"}
                onSortDirChange={handleOrder}
            />

            {/* Data Table */}
            <BaseTable breakpoint={1200}>
                <TableBody
                    header={classHeaders}
                    isLoading={state.isLoading}
                    dataLength={tableData.length}
                    skeletonRows={5}
                >
                    {tableData.map((row, index) => {
                        // Business logic resolved via pure helper
                        const { major } = resolveClassRow(
                            row,
                            state.majors,
                            state.employees,
                            state.schoolInformations
                        );
                        const statusChip = resolveStatusChip(row.status, statusData);

                        return (
                            <TableRow
                                key={row.id_class || row.id || index}
                                index={index}
                                header={classHeaders}
                                actions={renderActions(row)}
                            >
                                {/* Tingkat */}
                                <TableCell sx={{ py: 1 }}>
                                    <Chip
                                        label={row.kelas ? `Kelas ${row.kelas}` : "-"}
                                        size="small"
                                        variant="outlined"
                                        color="primary"
                                        sx={{ fontWeight: 600 }}
                                    />
                                </TableCell>

                                {/* Nama Kelas */}
                                <TableCell sx={{ py: 1, fontWeight: 600 }}>
                                    {row.name || "-"}
                                </TableCell>

                                {/* Lantai */}
                                <TableCell sx={{ py: 1 }}>
                                    {row.floor != null ? (
                                        <Chip
                                            label={`Lantai ${row.floor}`}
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

                                {/* Jurusan */}
                                <TableCell sx={{ py: 1 }}>
                                    {major?.name ? (
                                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                            {major.name}
                                        </Typography>
                                    ) : (
                                        row.id_major || "-"
                                    )}
                                </TableCell>

                                {/* Status */}
                                <TableCell sx={{ py: 1 }}>
                                    <Chip
                                        label={statusChip.label}
                                        color={statusChip.color}
                                        size="small"
                                    />
                                </TableCell>

                                {/* Dibuat Pada */}
                                <TableCell sx={{ py: 1 }}>
                                    {formatClassDate(row.created_at)}
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
                <TableFooter>
                    <TablePagination
                        currentPage={state.pagination.page}
                        totalPage={state.pagination.total_pages}
                        totalData={state.pagination.total_data}
                        limit={state.pagination.limit}
                        onLimitChange={handleFilterLimit}
                        onChange={handleChangePage}
                    />
                </TableFooter>
            </BaseTable>

            {/* Update Dialog */}
            {updateId && isDialogOpen.update && (
                <UpdateClassCardDialog
                    id={updateId}
                    isOpen={isDialogOpen.update}
                    onClose={closeUpdateDialog}
                />
            )}

            {/* Detail Dialog */}
            {detailId && isDialogOpen.detail && (
                <DetailClassCardDialog
                    id={detailId}
                    isOpen={isDialogOpen.detail}
                    onClose={closeDetailDialog}
                />
            )}

            {/* Manage Students Dialog */}
            {manageStudentsClass && isManageStudentsOpen && (
                <ManageClassStudentsDialog
                    classItem={manageStudentsClass}
                    isOpen={isManageStudentsOpen}
                    onClose={closeManageStudentsDialog}
                    onClassUpdated={refresh}
                />
            )}

            {/* Konfirmasi Hapus Master Kelas */}
            <BaseDialog
                isOpen={Boolean(deleteTarget)}
                onClose={() => !isDeleting && setDeleteTarget(null)}
                maxWidth="xs"
            >
                <DialogHeader
                    title="Konfirmasi Hapus Master Kelas"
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
                            Hapus Master Kelas?
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Apakah Anda yakin ingin menghapus master kelas{" "}
                            <strong>"{deleteTarget?.name || "-"}"</strong>? Data ruang kelas terkait juga akan ikut terhapus.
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
                        onClick={handleConfirmDelete}
                        disabled={isDeleting}
                        sx={{ borderRadius: "8px", textTransform: "none", px: 2.5, fontWeight: 600 }}
                    >
                        {isDeleting ? "Menghapus..." : "Ya, Hapus"}
                    </Button>
                </DialogFooter>
            </BaseDialog>
        </div>
    );
};

export default ClassTable;
