import { useEffect, useState } from "react";
import { BaseTable, TableHeader } from "@components/Table";
import TableBody from "@components/Table/TableBody";
import TableRow from "@components/Table/TableRow";
import TableFooter from "@components/Table/TableFooter";
import TablePagination from "@components/Table/TablePagination";
import { TableCell, Chip, IconButton, Box, Typography, type IconButtonProps } from "@mui/material";
import { Edit, Visibility, Delete } from "@mui/icons-material";
import { useSnackbar } from "notistack";
import useParentList from "./hook/useParentList";
import useDashboardParentStore from "../store";
import type { ParentAccountResponseModel } from "@api/parent/model";
import ParentService from "@api/parent/service";
import DetailParentDialog from "../Detail/DetailParentDialog";
import UpdateParentDialog from "../Update/UpdateParentDialog";

const ParentTable = () => {
    const { enqueueSnackbar } = useSnackbar();
    const { state } = useDashboardParentStore();
    const { tableData, parentHeaders, fetchParentList, handleChangePage, handleSearch } = useParentList();

    const [selectedParent, setSelectedParent] = useState<ParentAccountResponseModel | null>(null);
    const [dialogOpen, setDialogOpen] = useState({ update: false, detail: false });

    const refresh = () =>
        fetchParentList({
            page: state.filters.page,
            limit: state.filters.limit,
            value: state.search.value || undefined,
        });

    useEffect(() => {
        refresh();
    }, [state.filters.page, state.search.value]);

    const actions: Array<{
        label: string;
        icon: React.ReactNode;
        color: IconButtonProps["color"];
        onClick: (item: ParentAccountResponseModel) => void;
    }> = [
        {
            label: "Detail",
            icon: <Visibility fontSize="small" />,
            color: "info",
            onClick: (item) => {
                setSelectedParent(item);
                setDialogOpen({ detail: true, update: false });
            },
        },
        {
            label: "Edit",
            icon: <Edit fontSize="small" />,
            color: "primary",
            onClick: (item) => {
                setSelectedParent(item);
                setDialogOpen({ detail: false, update: true });
            },
        },
        {
            label: "Hapus",
            icon: <Delete fontSize="small" />,
            color: "error",
            onClick: (item) => {
                if (!window.confirm(`Yakin ingin menghapus akun orang tua "${item.name}"?`)) return;
                const service = new ParentService();
                service.delete(item.id, {
                    onSuccess: () => {
                        enqueueSnackbar("Akun orang tua berhasil dihapus", { variant: "success" });
                        refresh();
                    },
                    onError: (err: any) => {
                        enqueueSnackbar(err?.message || "Gagal menghapus akun orang tua", { variant: "error" });
                    },
                });
            },
        },
    ];

    const renderActions = (item: ParentAccountResponseModel) => (
        <div style={{ display: "flex", gap: "4px", flexWrap: "nowrap", alignItems: "center" }}>
            {actions.map((action, index) => (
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
        <>
            <TableHeader
                search={state.search.value}
                onSearchChange={handleSearch}
                sortBy="created_at"
                onSortByChange={() => {}}
                sortOptions={[{ label: "Terbaru", value: "created_at" }]}
                sortDir="desc"
                onSortDirChange={() => {}}
            />

            <BaseTable breakpoint={1100}>
                <TableBody
                    header={parentHeaders}
                    isLoading={state.isLoading}
                    dataLength={tableData.length}
                    skeletonRows={3}
                >
                    {tableData.map((row, index) => (
                        <TableRow key={row.id} index={index} header={parentHeaders} actions={renderActions(row)}>
                            <TableCell sx={{ py: 1.5, verticalAlign: "middle" }}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {row.name}
                                </Typography>
                                {row.nik && (
                                    <Typography variant="caption" color="text.secondary">
                                        NIK: {row.nik}
                                    </Typography>
                                )}
                            </TableCell>
                            <TableCell sx={{ py: 1.5, verticalAlign: "middle" }}>
                                <Chip label={row.username} size="small" variant="outlined" />
                            </TableCell>
                            <TableCell sx={{ py: 1.5, verticalAlign: "middle" }}>
                                <Typography variant="body2">{row.phone_number || "-"}</Typography>
                                {row.email && (
                                    <Typography variant="caption" color="text.secondary">
                                        {row.email}
                                    </Typography>
                                )}
                            </TableCell>
                            <TableCell sx={{ py: 1.5, verticalAlign: "middle" }}>
                                {row.occupation || "-"}
                            </TableCell>
                            <TableCell sx={{ py: 1.5, verticalAlign: "middle" }}>
                                {row.students && row.students.length > 0 ? (
                                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                                        {row.students.map((s) => (
                                            <Chip
                                                key={s.id}
                                                label={`${[s.first_name, s.last_name].filter(Boolean).join(" ")} (${s.nis})`}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                            />
                                        ))}
                                    </Box>
                                ) : (
                                    <Typography variant="caption" color="text.secondary">
                                        Belum ada siswa terkait
                                    </Typography>
                                )}
                            </TableCell>
                            <TableCell sx={{ py: 1.5, verticalAlign: "middle" }}>
                                {row.created_at ? new Date(row.created_at).toLocaleDateString("id-ID") : "-"}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter>
                    <TablePagination
                        currentPage={state.pagination.page}
                        totalPage={state.pagination.total_pages || 1}
                        onChange={handleChangePage}
                    />
                </TableFooter>
            </BaseTable>

            {selectedParent && dialogOpen.update && (
                <UpdateParentDialog
                    parent={selectedParent}
                    isOpen={dialogOpen.update}
                    onClose={() => {
                        setSelectedParent(null);
                        setDialogOpen({ detail: false, update: false });
                    }}
                />
            )}

            {selectedParent && dialogOpen.detail && (
                <DetailParentDialog
                    parent={selectedParent}
                    isOpen={dialogOpen.detail}
                    onClose={() => {
                        setSelectedParent(null);
                        setDialogOpen({ detail: false, update: false });
                    }}
                />
            )}
        </>
    );
};

export default ParentTable;
