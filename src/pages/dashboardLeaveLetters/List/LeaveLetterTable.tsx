import React, { useState } from "react";
import {
    Box,
    Chip,
    IconButton,
    Menu,
    MenuItem,
    TableCell,
    Typography,
    type IconButtonProps,
} from "@mui/material";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import CancelIcon from "@mui/icons-material/Cancel";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { BaseTable, TableHeader } from "@components/Table";
import TableBody from "@components/Table/TableBody";
import TableRow from "@components/Table/TableRow";
import TableFooter from "@components/Table/TableFooter";
import TablePagination from "@components/Table/TablePagination";
import type { LeaveLetterItem, LeaveLetterStatus } from "@api/dailyAttendance/model";
import type { ProofDialogData } from "../Detail/DetailLeaveCardDialog";
import {
    LEAVE_PAGE_SIZE,
    LEAVE_SORT_OPTIONS,
    LEAVE_STATUS_CHIP_PROPS,
    LEAVE_TABLE_HEADERS,
} from "./utils/leaveLetterHelper";

interface LeaveLetterTableProps {
    letters: LeaveLetterItem[];
    isLoading: boolean;
    canVerify: boolean;
    isSiswa: boolean;
    verifyingId: string | null;
    searchQuery: string;
    onSearchChange: (val: string) => void;
    sortBy: string;
    onSortByChange: (val: string) => void;
    sortDir: "asc" | "desc";
    onSortDirChange: (val: "asc" | "desc") => void;
    page: number;
    totalPages: number;
    onPageChange: (newPage: number) => void;
    onViewDetail: (data: ProofDialogData) => void;
    onEdit: (lv: LeaveLetterItem) => void;
    onReject: (lv: LeaveLetterItem) => void;
    onCancel: (lv: LeaveLetterItem) => void;
    onQuickStatusChange: (lv: LeaveLetterItem, nextStatus: LeaveLetterStatus) => void;
}

const LeaveLetterTable: React.FC<LeaveLetterTableProps> = ({
    letters,
    isLoading,
    canVerify,
    isSiswa,
    verifyingId,
    searchQuery,
    onSearchChange,
    sortBy,
    onSortByChange,
    sortDir,
    onSortDirChange,
    page,
    totalPages,
    onPageChange,
    onViewDetail,
    onEdit,
    onReject,
    onCancel,
    onQuickStatusChange,
}) => {
    const [statusMenuAnchor, setStatusMenuAnchor] = useState<HTMLElement | null>(null);
    const [statusMenuTarget, setStatusMenuTarget] = useState<LeaveLetterItem | null>(null);

    const handleSelectStatus = (nextStatus: LeaveLetterStatus) => {
        const target = statusMenuTarget;
        setStatusMenuAnchor(null);
        setStatusMenuTarget(null);
        if (!target || target.status === nextStatus) return;
        if (nextStatus === "Ditolak") {
            onReject(target);
            return;
        }
        onQuickStatusChange(target, nextStatus);
    };

    const renderActions = (lv: LeaveLetterItem) => {
        const actions: Array<{
            label: string;
            icon: React.ReactNode;
            color: IconButtonProps["color"];
            onClick: () => void;
            disabled?: boolean;
        }> = [
            {
                label: "Detail & Bukti Surat",
                icon: <VisibilityIcon fontSize="small" />,
                color: "info",
                onClick: () =>
                    onViewDetail({
                        studentName: lv.student_name,
                        letterTypeName: lv.letter_type_name,
                        startDate: lv.start_date,
                        endDate: lv.end_date,
                        proofFileUrl: lv.proof_file_id ? `/api/upload/${lv.proof_file_id}` : lv.proof_file_url,
                        verifiedByName: lv.verified_by_name,
                        reason: lv.reason,
                    }),
            },
        ];

        if (canVerify) {
            actions.push({
                label: "Edit & Kelola Surat (Guru Piket)",
                icon: <EditIcon fontSize="small" />,
                color: "primary",
                onClick: () => onEdit(lv),
                disabled: verifyingId === lv.id_leave_letter,
            });
        }

        if (lv.status === "Menunggu" && isSiswa) {
            actions.push({
                label: "Batalkan Surat",
                icon: <CancelIcon fontSize="small" />,
                color: "warning",
                onClick: () => onCancel(lv),
                disabled: verifyingId === lv.id_leave_letter,
            });
        }

        return (
            <div style={{ display: "flex", gap: "4px", flexWrap: "nowrap", alignItems: "center" }}>
                {actions.map((action, index) => (
                    <IconButton
                        key={index}
                        size="small"
                        color={action.color}
                        onClick={action.onClick}
                        title={action.label}
                        disabled={action.disabled}
                    >
                        {action.icon}
                    </IconButton>
                ))}
            </div>
        );
    };

    return (
        <>
            <TableHeader
                search={searchQuery}
                onSearchChange={onSearchChange}
                sortBy={sortBy}
                onSortByChange={onSortByChange}
                sortOptions={LEAVE_SORT_OPTIONS}
                sortDir={sortDir}
                onSortDirChange={onSortDirChange}
            />

            <BaseTable breakpoint={1200}>
                <TableBody
                    header={LEAVE_TABLE_HEADERS}
                    isLoading={isLoading}
                    dataLength={letters.length}
                    skeletonRows={3}
                >
                    {letters.map((lv, index) => (
                        <TableRow
                            key={lv.id_leave_letter}
                            index={(page - 1) * LEAVE_PAGE_SIZE + index}
                            header={LEAVE_TABLE_HEADERS}
                            actions={renderActions(lv)}
                        >
                            <TableCell sx={{ py: 1 }}>{lv.student_nis}</TableCell>
                            <TableCell sx={{ py: 1 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary" }}>
                                    {lv.student_name}
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ py: 1 }}>{lv.class_name}</TableCell>
                            <TableCell sx={{ py: 1 }}>
                                <Chip size="small" variant="outlined" color="primary" label={lv.letter_type_name} />
                            </TableCell>
                            <TableCell sx={{ py: 1 }}>{lv.submission_date}</TableCell>
                            <TableCell sx={{ py: 1 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {lv.start_date} s/d {lv.end_date}
                                </Typography>
                                {lv.is_active_today && (
                                    <Chip
                                        size="small"
                                        color="info"
                                        label="Hari-H Berlangsung"
                                        sx={{ mt: 0.5, height: 20, fontSize: "10px" }}
                                    />
                                )}
                            </TableCell>
                            <TableCell sx={{ py: 1, maxWidth: 240 }}>
                                <Box
                                    sx={{ fontSize: "12px", "& p": { m: 0 } }}
                                    dangerouslySetInnerHTML={{ __html: lv.reason }}
                                />
                                {lv.rejection_reason && (
                                    <Typography variant="caption" color="error" sx={{ display: "block", mt: 0.5 }}>
                                        Alasan ditolak: {lv.rejection_reason}
                                    </Typography>
                                )}
                            </TableCell>
                            <TableCell sx={{ py: 1 }}>
                                {canVerify ? (
                                    <Chip
                                        size="small"
                                        color={LEAVE_STATUS_CHIP_PROPS[lv.status]?.color || "default"}
                                        label={lv.status}
                                        deleteIcon={<ArrowDropDownIcon />}
                                        onDelete={(e) => {
                                            setStatusMenuAnchor(e.currentTarget as HTMLElement);
                                            setStatusMenuTarget(lv);
                                        }}
                                        onClick={(e) => {
                                            setStatusMenuAnchor(e.currentTarget as HTMLElement);
                                            setStatusMenuTarget(lv);
                                        }}
                                        sx={{ cursor: "pointer", fontWeight: 700 }}
                                    />
                                ) : (
                                    <Chip
                                        size="small"
                                        color={LEAVE_STATUS_CHIP_PROPS[lv.status]?.color || "default"}
                                        label={lv.status}
                                    />
                                )}
                                {lv.verified_by_name && (
                                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
                                        Oleh: {lv.verified_by_name}
                                    </Typography>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter>
                    <TablePagination currentPage={page} totalPage={totalPages} onChange={onPageChange} />
                </TableFooter>
            </BaseTable>

            <Menu
                anchorEl={statusMenuAnchor}
                open={Boolean(statusMenuAnchor)}
                onClose={() => {
                    setStatusMenuAnchor(null);
                    setStatusMenuTarget(null);
                }}
            >
                {(["Menunggu", "Dikonfirmasi", "Ditolak", "Dibatalkan"] as LeaveLetterStatus[]).map((st) => (
                    <MenuItem
                        key={st}
                        selected={statusMenuTarget?.status === st}
                        onClick={() => handleSelectStatus(st)}
                    >
                        <Chip
                            size="small"
                            color={LEAVE_STATUS_CHIP_PROPS[st]?.color || "default"}
                            label={st}
                            sx={{ mr: 1, pointerEvents: "none" }}
                        />
                        {st === "Dikonfirmasi" ? "(Masuk Absensi & Buku Induk)" : ""}
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
};

export default LeaveLetterTable;
