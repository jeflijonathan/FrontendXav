import React, { useState } from "react";
import {
    Box,
    Chip,
    IconButton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import RemoveCircleIcon from "@mui/icons-material/RemoveCircle";
import SubdirectoryArrowRightIcon from "@mui/icons-material/SubdirectoryArrowRight";
import type {
    InternshipGradeSubItemModel,
    InternshipGradeTpItemModel,
} from "@api/internshipSupervisor/model";

interface TpTreeTableProps {
    majorName: string;
    items: InternshipGradeTpItemModel[];
    addingTpDraft: boolean;
    onCancelAddTpDraft: () => void;
    onConfirmAddTp: (title: string) => void;
    onAddChildNode: (parentId: string, title: string) => void;
    onRemoveNode: (nodeId: string) => void;
    onUpdateNodeTitle: (nodeId: string, title: string) => void;
    onReorderNode: (sourceId: string, targetId: string) => void;
}

export const TpTreeTable: React.FC<TpTreeTableProps> = ({
    majorName,
    items,
    addingTpDraft,
    onCancelAddTpDraft,
    onConfirmAddTp,
    onAddChildNode,
    onRemoveNode,
    onUpdateNodeTitle,
    onReorderNode,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const [dragSourceId, setDragSourceId] = useState<string | null>(null);
    const [dragOverId, setDragOverId] = useState<string | null>(null);
    const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
    const [newTpTitle, setNewTpTitle] = useState<string>("");
    const [draftParentId, setDraftParentId] = useState<string | null>(null);
    const [newChildTitle, setNewChildTitle] = useState<string>("");

    const toggleCollapse = (nodeId: string) => {
        setCollapsedIds((prev) => ({ ...prev, [nodeId]: !prev[nodeId] }));
    };

    const handleConfirmNewTp = () => {
        if (!newTpTitle.trim()) return;
        onConfirmAddTp(newTpTitle.trim());
        setNewTpTitle("");
    };

    const handleCancelNewTp = () => {
        setNewTpTitle("");
        onCancelAddTpDraft();
    };

    const handleOpenChildDraft = (parentId: string) => {
        setCollapsedIds((prev) => ({ ...prev, [parentId]: false }));
        setDraftParentId(parentId);
        setNewChildTitle("");
    };

    const handleConfirmChild = (parentId: string) => {
        if (!newChildTitle.trim()) return;
        onAddChildNode(parentId, newChildTitle.trim());
        setNewChildTitle("");
        setDraftParentId(null);
    };

    const handleCancelChild = () => {
        setNewChildTitle("");
        setDraftParentId(null);
    };

    const renderDraftChildRow = (parent: InternshipGradeSubItemModel, depth: number) => {
        const nextCode = `${parent.code}.${(parent.sub_items || []).length + 1}`;
        return (
            <TableRow
                key={`draft-${parent.id}`}
                sx={{ bgcolor: isDark ? "rgba(34,197,94,0.08)" : "#f0fdf4" }}
            >
                <TableCell sx={{ pl: 1.5 + depth * 2.5 }}>
                    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                        <Box sx={{ width: 18 }} />
                        <SubdirectoryArrowRightIcon
                            fontSize="small"
                            sx={{ color: "success.main", fontSize: 15 }}
                        />
                        <Chip
                            size="small"
                            variant="outlined"
                            color="success"
                            label={nextCode}
                            sx={{ fontWeight: 800, height: 22, fontSize: "11px" }}
                        />
                    </Stack>
                </TableCell>
                <TableCell sx={{ pl: 1 + depth * 1.5 }}>
                    <TextField
                        size="small"
                        fullWidth
                        autoFocus
                        placeholder={`Tulis rumusan Sub-TP ${nextCode}...`}
                        value={newChildTitle}
                        onChange={(e) => setNewChildTitle(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                handleConfirmChild(parent.id);
                            } else if (e.key === "Escape") {
                                handleCancelChild();
                            }
                        }}
                    />
                </TableCell>
                <TableCell sx={{ textAlign: "center" }}>
                    <Stack direction="row" spacing={0.5} sx={{ justifyContent: "center" }}>
                        <Tooltip title={`Tambahkan ${nextCode}`}>
                            <span>
                                <IconButton
                                    size="small"
                                    color="success"
                                    disabled={!newChildTitle.trim()}
                                    onClick={() => handleConfirmChild(parent.id)}
                                >
                                    <CheckIcon fontSize="small" />
                                </IconButton>
                            </span>
                        </Tooltip>
                        <Tooltip title="Batal">
                            <IconButton size="small" color="inherit" onClick={handleCancelChild}>
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </TableCell>
            </TableRow>
        );
    };

    const renderNodeRows = (node: InternshipGradeSubItemModel, depth: number): React.ReactNode => {
        const children = node.sub_items || [];
        const hasChildren = children.length > 0;
        const isCollapsed = Boolean(collapsedIds[node.id]);
        const isOver = dragOverId === node.id;
        const isRoot = depth === 0;

        return (
            <React.Fragment key={node.id}>
                <TableRow
                    hover={!isRoot}
                    draggable
                    onDragStart={(e) => {
                        e.stopPropagation();
                        setDragSourceId(node.id);
                    }}
                    onDragOver={(e) => {
                        if (dragSourceId && dragSourceId !== node.id) {
                            e.preventDefault();
                            e.stopPropagation();
                            setDragOverId(node.id);
                        }
                    }}
                    onDragLeave={() => setDragOverId(null)}
                    onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDragOverId(null);
                        if (dragSourceId && dragSourceId !== node.id) {
                            onReorderNode(dragSourceId, node.id);
                        }
                        setDragSourceId(null);
                    }}
                    onDragEnd={() => {
                        setDragSourceId(null);
                        setDragOverId(null);
                    }}
                    sx={{
                        bgcolor: isOver
                            ? isDark
                                ? "rgba(59,130,246,0.18)"
                                : "#dbeafe"
                            : isRoot
                            ? isDark
                                ? "rgba(59,130,246,0.06)"
                                : "#f8fafc"
                            : undefined,
                        transition: "background-color 0.15s ease",
                    }}
                >
                    <TableCell sx={{ pl: 1.5 + depth * 2.5, verticalAlign: "middle" }}>
                        <Stack direction="row" spacing={0.25} sx={{ alignItems: "center" }}>
                            <DragIndicatorIcon
                                fontSize="small"
                                sx={{
                                    cursor: "grab",
                                    color: "text.disabled",
                                    fontSize: isRoot ? 18 : 16,
                                }}
                            />
                            {hasChildren ? (
                                <IconButton
                                    size="small"
                                    onClick={() => toggleCollapse(node.id)}
                                    sx={{ p: 0.25 }}
                                >
                                    {isCollapsed ? (
                                        <KeyboardArrowDownIcon fontSize="small" />
                                    ) : (
                                        <KeyboardArrowUpIcon fontSize="small" />
                                    )}
                                </IconButton>
                            ) : !isRoot ? (
                                <SubdirectoryArrowRightIcon
                                    fontSize="small"
                                    sx={{ color: "text.secondary", fontSize: 15, mx: 0.25 }}
                                />
                            ) : (
                                <Box sx={{ width: 22 }} />
                            )}
                            <Chip
                                size="small"
                                variant={isRoot ? "filled" : "outlined"}
                                color="primary"
                                label={node.code}
                                sx={{
                                    fontWeight: isRoot ? 900 : 800,
                                    minWidth: isRoot ? 28 : undefined,
                                    height: isRoot ? 24 : 22,
                                    fontSize: isRoot ? "12px" : "11px",
                                }}
                            />
                        </Stack>
                    </TableCell>
                    <TableCell sx={{ pl: 1 + depth * 1.5 }}>
                        <TextField
                            variant="standard"
                            fullWidth
                            multiline
                            value={node.title}
                            onChange={(e) => onUpdateNodeTitle(node.id, e.target.value)}
                            slotProps={{
                                input: {
                                    disableUnderline: true,
                                    sx: {
                                        fontWeight: isRoot ? 700 : 400,
                                        fontSize: isRoot ? "14px" : "13.5px",
                                    },
                                },
                            }}
                        />
                    </TableCell>
                    <TableCell sx={{ textAlign: "center" }}>
                        <Stack direction="row" spacing={0.5} sx={{ justifyContent: "center", alignItems: "center" }}>
                            <Tooltip title={`Tambah Sub di bawah ${node.code}`}>
                                <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={() => handleOpenChildDraft(node.id)}
                                >
                                    <AddCircleIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title={`Hapus ${node.code}`}>
                                <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => onRemoveNode(node.id)}
                                >
                                    <RemoveCircleIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    </TableCell>
                </TableRow>

                {!isCollapsed && children.map((child) => renderNodeRows(child, depth + 1))}
                {!isCollapsed && draftParentId === node.id && renderDraftChildRow(node, depth + 1)}
            </React.Fragment>
        );
    };

    return (
        <Box>
            <Box
                sx={{
                    px: 2.5,
                    py: 1.75,
                    borderBottom: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
                    bgcolor: isDark ? "#111827" : "#f8fafc",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 1,
                }}
            >
                <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                    Daftar TP &amp; Sub-TP PKL — Jurusan {majorName || "-"}
                </Typography>
                <Chip
                    size="small"
                    color="primary"
                    variant="outlined"
                    label={`${items.length} Tujuan Pembelajaran`}
                    sx={{ fontWeight: 700 }}
                />
            </Box>

            <TableContainer>
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f1f5f9" }}>
                            <TableCell sx={{ fontWeight: 900, width: 170 }}>
                                KODE
                            </TableCell>
                            <TableCell sx={{ fontWeight: 900 }}>
                                RUMUSAN TUJUAN PEMBELAJARAN (SERET UNTUK PINDAH • KLIK TEKS UNTUK EDIT)
                            </TableCell>
                            <TableCell sx={{ fontWeight: 900, textAlign: "center", width: 100 }}>
                                AKSI
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {items.map((tp) => renderNodeRows(tp, 0))}
                        {addingTpDraft && (
                            <TableRow sx={{ bgcolor: isDark ? "rgba(34,197,94,0.08)" : "#f0fdf4" }}>
                                <TableCell sx={{ pl: 1.5 }}>
                                    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                        <Box sx={{ width: 42 }} />
                                        <Chip
                                            size="small"
                                            color="success"
                                            label={String(items.length + 1)}
                                            sx={{ fontWeight: 900, minWidth: 28, height: 24 }}
                                        />
                                    </Stack>
                                </TableCell>
                                <TableCell>
                                    <TextField
                                        size="small"
                                        fullWidth
                                        autoFocus
                                        placeholder="Tulis rumusan Tujuan Pembelajaran (TP) baru..."
                                        value={newTpTitle}
                                        onChange={(e) => setNewTpTitle(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault();
                                                handleConfirmNewTp();
                                            } else if (e.key === "Escape") {
                                                handleCancelNewTp();
                                            }
                                        }}
                                    />
                                </TableCell>
                                <TableCell sx={{ textAlign: "center" }}>
                                    <Stack direction="row" spacing={0.5} sx={{ justifyContent: "center" }}>
                                        <Tooltip title="Tambahkan TP">
                                            <span>
                                                <IconButton
                                                    size="small"
                                                    color="success"
                                                    disabled={!newTpTitle.trim()}
                                                    onClick={handleConfirmNewTp}
                                                >
                                                    <CheckIcon fontSize="small" />
                                                </IconButton>
                                            </span>
                                        </Tooltip>
                                        <Tooltip title="Batal">
                                            <IconButton size="small" color="inherit" onClick={handleCancelNewTp}>
                                                <CloseIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </Stack>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default TpTreeTable;
