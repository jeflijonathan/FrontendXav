import React, { useState } from "react";
import { Chip, IconButton, TableCell, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { BaseTable, TableHeader } from "@components/Table";
import TableBody from "@components/Table/TableBody";
import TableRow from "@components/Table/TableRow";
import TableFooter from "@components/Table/TableFooter";
import TablePagination from "@components/Table/TablePagination";
import type { InternshipSupervisorModel } from "@api/internshipSupervisor/model";
import useSupervisorList from "./hook/useSupervisorList";
import DetailSupervisorDialog from "../Detail/DetailSupervisorDialog";
import UpdateSupervisorDialog from "../Update/UpdateSupervisorDialog";

const SupervisorTable: React.FC = () => {
    const {
        tableData,
        isLoading,
        searchValue,
        sortDir,
        pagination,
        supervisorHeaders,
        handleSearch,
        handleChangePage,
        handleSortDirChange,
    } = useSupervisorList();

    const [detailItem, setDetailItem] = useState<InternshipSupervisorModel | null>(null);
    const [editingItem, setEditingItem] = useState<InternshipSupervisorModel | null>(null);

    const renderActions = (item: InternshipSupervisorModel) => (
        <div style={{ display: "flex", gap: "4px", flexWrap: "nowrap", alignItems: "center" }}>
            <IconButton size="small" color="info" onClick={() => setDetailItem(item)} title="Detail">
                <VisibilityIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" color="primary" onClick={() => setEditingItem(item)} title="Edit">
                <EditIcon fontSize="small" />
            </IconButton>
        </div>
    );

    return (
        <>
            <TableHeader
                search={searchValue}
                onSearchChange={handleSearch}
                sortBy="created_at"
                onSortByChange={() => {}}
                sortOptions={[{ label: "Terbaru", value: "created_at" }]}
                sortDir={sortDir}
                onSortDirChange={handleSortDirChange}
            />

            <BaseTable breakpoint={1100}>
                <TableBody
                    header={supervisorHeaders}
                    isLoading={isLoading}
                    dataLength={tableData.length}
                    skeletonRows={3}
                >
                    {tableData.map((row, index) => (
                        <TableRow
                            key={row.id}
                            index={index}
                            header={supervisorHeaders}
                            actions={renderActions(row)}
                        >
                            <TableCell sx={{ py: 1.5, verticalAlign: "middle" }}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {row.nama_iduka}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {row.bidang_usaha}
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ py: 1.5, verticalAlign: "middle" }}>
                                <Chip label={row.username} size="small" variant="outlined" />
                                {row.email && (
                                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                                        {row.email}
                                    </Typography>
                                )}
                            </TableCell>
                            <TableCell sx={{ py: 1.5, verticalAlign: "middle" }}>
                                <Typography variant="body2">{row.nomor_telepon}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {row.alamat}
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ py: 1.5, verticalAlign: "middle" }}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    Pimpinan: {row.nama_pimpinan}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                    Pembimbing IDUKA: {row.pembimbing_iduka || row.nama_pembimbing_1 || "-"}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                    Guru Pembimbing: {row.guru_pembimbing_name || "-"}
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ py: 1.5, verticalAlign: "middle" }}>
                                <Chip
                                    size="small"
                                    label={row.status ? "Aktif" : "Nonaktif"}
                                    color={row.status ? "success" : "default"}
                                />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter>
                    <TablePagination
                        currentPage={pagination.page}
                        totalPage={pagination.total_pages}
                        onChange={handleChangePage}
                    />
                </TableFooter>
            </BaseTable>

            <DetailSupervisorDialog item={detailItem} onClose={() => setDetailItem(null)} />
            <UpdateSupervisorDialog item={editingItem} onClose={() => setEditingItem(null)} />
        </>
    );
};

export default SupervisorTable;
