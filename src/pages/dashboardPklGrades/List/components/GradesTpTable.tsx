import React from "react";
import {
    Box,
    Chip,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import SubdirectoryArrowRightIcon from "@mui/icons-material/SubdirectoryArrowRight";
import type {
    InternshipGradeResponse,
    InternshipGradeSubItemModel,
    InternshipGradeTpItemModel,
} from "@api/internshipSupervisor/model";
import { getScorePredicateColor } from "../../utils/gradeHelpers";

interface GradesTpTableProps {
    gradeData: InternshipGradeResponse;
    items: InternshipGradeTpItemModel[];
    notes: string;
    canEdit: boolean;
    onNotesChange: (val: string) => void;
    onUpdateTpField: (tpId: string, field: "ketercapaian" | "score", value: string) => void;
    onUpdateSubTpField: (
        tpId: string,
        subId: string,
        field: "ketercapaian" | "score",
        value: string
    ) => void;
}

export const GradesTpTable: React.FC<GradesTpTableProps> = ({
    gradeData,
    items,
    notes,
    canEdit,
    onNotesChange,
    onUpdateTpField,
    onUpdateSubTpField,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const renderSubRows = (
        tpId: string,
        sub: InternshipGradeSubItemModel,
        depth: number
    ): React.ReactNode => {
        const childSubs = sub.sub_items || [];
        const hasChildSubs = childSubs.length > 0;
        return (
            <React.Fragment key={sub.id}>
                <TableRow hover>
                    <TableCell sx={{ textAlign: "left", pl: 1 + depth * 2 }}>
                        <Stack direction="row" spacing={0.25} sx={{ alignItems: "center" }}>
                            <SubdirectoryArrowRightIcon
                                fontSize="small"
                                sx={{ color: "text.secondary", fontSize: 15 }}
                            />
                            <Chip
                                size="small"
                                variant="outlined"
                                color="primary"
                                label={sub.code}
                                sx={{ fontWeight: 800, height: 22, fontSize: "11px" }}
                            />
                        </Stack>
                    </TableCell>
                    <TableCell sx={{ pl: 1 + depth * 2 }}>
                        <Typography variant="body2" sx={{ fontWeight: hasChildSubs ? 600 : 400 }}>
                            {sub.title}
                        </Typography>
                    </TableCell>
                    <TableCell sx={{ textAlign: "center" }}>
                        {!hasChildSubs ? (
                            sub.ketercapaian ? (
                                <Chip
                                    size="small"
                                    color={sub.ketercapaian === "Ya" ? "success" : "error"}
                                    label={sub.ketercapaian}
                                    sx={{ fontWeight: 800, minWidth: 64 }}
                                />
                            ) : (
                                <Typography variant="caption" color="text.secondary">
                                    -
                                </Typography>
                            )
                        ) : null}
                    </TableCell>
                    <TableCell sx={{ textAlign: "center" }}>
                        {!hasChildSubs ? (
                            <TextField
                                type="number"
                                size="small"
                                disabled={!canEdit}
                                value={sub.score ?? ""}
                                onChange={(e) =>
                                    onUpdateSubTpField(tpId, sub.id, "score", e.target.value)
                                }
                                slotProps={{ htmlInput: { min: 0, max: 100, step: 0.5 } }}
                                sx={{ width: 95 }}
                            />
                        ) : (
                            <Chip
                                size="small"
                                color={getScorePredicateColor(sub.score)}
                                label={sub.score !== null && sub.score !== undefined ? sub.score : "-"}
                                sx={{ fontWeight: 700 }}
                            />
                        )}
                    </TableCell>
                </TableRow>
                {childSubs.map((child) => renderSubRows(tpId, child, depth + 1))}
            </React.Fragment>
        );
    };

    return (
        <>
            <TableContainer>
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f1f5f9" }}>
                            <TableCell sx={{ fontWeight: 900, textAlign: "center", width: 70 }}>
                                KODE
                            </TableCell>
                            <TableCell sx={{ fontWeight: 900, minWidth: 320 }}>
                                TUJUAN PEMBELAJARAN (TP) / SUB-TP
                            </TableCell>
                            <TableCell sx={{ fontWeight: 900, textAlign: "center", width: 150 }}>
                                KETERCAPAIAN
                            </TableCell>
                            <TableCell sx={{ fontWeight: 900, textAlign: "center", width: 120 }}>
                                NILAI (0-100)
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {items.map((tp) => {
                            const hasSubs = (tp.sub_items || []).length > 0;
                            const renderSubRows = (
        tpId: string,
        sub: InternshipGradeSubItemModel,
        depth: number
    ): React.ReactNode => {
        const childSubs = sub.sub_items || [];
        const hasChildSubs = childSubs.length > 0;
        return (
            <React.Fragment key={sub.id}>
                <TableRow hover>
                    <TableCell sx={{ textAlign: "left", pl: 1 + depth * 2 }}>
                        <Stack direction="row" spacing={0.25} sx={{ alignItems: "center" }}>
                            <SubdirectoryArrowRightIcon
                                fontSize="small"
                                sx={{ color: "text.secondary", fontSize: 15 }}
                            />
                            <Chip
                                size="small"
                                variant="outlined"
                                color="primary"
                                label={sub.code}
                                sx={{ fontWeight: 800, height: 22, fontSize: "11px" }}
                            />
                        </Stack>
                    </TableCell>
                    <TableCell sx={{ pl: 1 + depth * 2 }}>
                        <Typography variant="body2" sx={{ fontWeight: hasChildSubs ? 600 : 400 }}>
                            {sub.title}
                        </Typography>
                    </TableCell>
                    <TableCell sx={{ textAlign: "center" }}>
                        {!hasChildSubs ? (
                            sub.ketercapaian ? (
                                <Chip
                                    size="small"
                                    color={sub.ketercapaian === "Ya" ? "success" : "error"}
                                    label={sub.ketercapaian}
                                    sx={{ fontWeight: 800, minWidth: 64 }}
                                />
                            ) : (
                                <Typography variant="caption" color="text.secondary">
                                    -
                                </Typography>
                            )
                        ) : null}
                    </TableCell>
                    <TableCell sx={{ textAlign: "center" }}>
                        {!hasChildSubs ? (
                            <TextField
                                type="number"
                                size="small"
                                disabled={!canEdit}
                                value={sub.score ?? ""}
                                onChange={(e) =>
                                    onUpdateSubTpField(tpId, sub.id, "score", e.target.value)
                                }
                                slotProps={{ htmlInput: { min: 0, max: 100, step: 0.5 } }}
                                sx={{ width: 95 }}
                            />
                        ) : (
                            <Chip
                                size="small"
                                color={getScorePredicateColor(sub.score)}
                                label={sub.score !== null && sub.score !== undefined ? sub.score : "-"}
                                sx={{ fontWeight: 700 }}
                            />
                        )}
                    </TableCell>
                </TableRow>
                {childSubs.map((child) => renderSubRows(tpId, child, depth + 1))}
            </React.Fragment>
        );
    };

    return (
                                <React.Fragment key={tp.id}>
                                    {/* Parent TP Row */}
                                    <TableRow sx={{ bgcolor: isDark ? "rgba(59,130,246,0.06)" : "#f8fafc" }}>
                                        <TableCell sx={{ textAlign: "center", verticalAlign: "top", pt: 1.5 }}>
                                            <Chip
                                                size="small"
                                                color="primary"
                                                label={tp.code}
                                                sx={{ fontWeight: 900, minWidth: 28, height: 24 }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                {tp.title}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            {!hasSubs ? (
                                                tp.ketercapaian ? (
                                                    <Chip
                                                        size="small"
                                                        color={tp.ketercapaian === "Ya" ? "success" : "error"}
                                                        label={tp.ketercapaian}
                                                        sx={{ fontWeight: 800, minWidth: 64 }}
                                                    />
                                                ) : (
                                                    <Typography variant="caption" color="text.secondary">
                                                        -
                                                    </Typography>
                                                )
                                            ) : null}
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            {!hasSubs ? (
                                                <TextField
                                                    type="number"
                                                    size="small"
                                                    disabled={!canEdit}
                                                    value={tp.score ?? ""}
                                                    onChange={(e) => onUpdateTpField(tp.id, "score", e.target.value)}
                                                    slotProps={{ htmlInput: { min: 0, max: 100, step: 0.5 } }}
                                                    sx={{ width: 95 }}
                                                />
                                            ) : null}
                                        </TableCell>
                                    </TableRow>

                                    {/* Sub-TP Rows (Rekursif) */}
                                    {(tp.sub_items || []).map((sub) => renderSubRows(tp.id, sub, 1))}

                                    {/* SKOR Row per TP */}
                                    <TableRow sx={{ bgcolor: isDark ? "#18181b" : "#f1f5f9" }}>
                                        <TableCell />
                                        <TableCell sx={{ fontWeight: 900, fontSize: "12.5px" }}>
                                            SKOR TP {tp.code}
                                        </TableCell>
                                        <TableCell />
                                        <TableCell sx={{ textAlign: "center" }}>
                                            <Chip
                                                size="small"
                                                color={getScorePredicateColor(tp.score)}
                                                label={tp.score !== null && tp.score !== undefined ? tp.score : "-"}
                                                sx={{ fontWeight: 900, minWidth: 56 }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                </React.Fragment>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Rapor PKL (Tujuan Pembelajaran, Skor, Deskripsi, Catatan & Pengesahan) */}
            <Box sx={{ p: { xs: 2, md: 3 }, borderTop: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}` }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, mb: 1.5 }}>
                    Rapor PKL — Deskripsi Nilai Hasil Tujuan Pembelajaran (TP)
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                        <TableHead>
                            <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f8fafc" }}>
                                <TableCell sx={{ fontWeight: 800, minWidth: 260 }}>
                                    TUJUAN PEMBELAJARAN
                                </TableCell>
                                <TableCell sx={{ fontWeight: 800, width: 90, textAlign: "center" }}>
                                    SKOR
                                </TableCell>
                                <TableCell sx={{ fontWeight: 800 }}>DESKRIPSI</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {items.map((tp) => (
                                <TableRow key={`desc-${tp.id}`}>
                                    <TableCell>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            {tp.title}
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Chip
                                            size="small"
                                            color={getScorePredicateColor(tp.score)}
                                            label={tp.score !== null && tp.score !== undefined ? tp.score : "-"}
                                            sx={{ fontWeight: 800 }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">
                                            {tp.description || "Belum ada nilai untuk menghasilkan deskripsi."}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                <Box sx={{ mt: 2.5 }}>
                    <TextField
                        size="small"
                        fullWidth
                        multiline
                        minRows={2}
                        disabled={!canEdit}
                        label="Catatan Rapor PKL"
                        placeholder={`Contoh: Siswa telah memiliki Softskill, Hardskill, dan wawasan wirausaha bidang ${gradeData.major_name || "keahlian"} dengan sangat baik sesuai bidang usaha tempat praktik kerja lapangan.`}
                        value={notes}
                        onChange={(e) => onNotesChange(e.target.value)}
                    />
                </Box>

                {/* Ringkasan Kehadiran (Otomatis dari Presensi PKL) */}
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={3}
                    sx={{ mt: 3, justifyContent: "space-between", alignItems: { md: "flex-start" } }}
                >
                    <TableContainer component={Paper} variant="outlined" sx={{ maxWidth: 320 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: isDark ? "#1f2937" : "#f8fafc" }}>
                                    <TableCell colSpan={2} sx={{ fontWeight: 900 }}>
                                        Kehadiran (Rekap Presensi PKL)
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                <TableRow>
                                    <TableCell>Sakit</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>{gradeData.attendance_summary.sakit} Hari</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell>Izin</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>{gradeData.attendance_summary.izin} Hari</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell>Tanpa Keterangan</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>{gradeData.attendance_summary.alpa} Hari</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={5} sx={{ pr: 2 }}>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                Kepala Sekolah,
                            </Typography>
                            <Box sx={{ height: 48 }} />
                            <Typography variant="body2" sx={{ fontWeight: 800 }}>
                                {gradeData.kepala_sekolah?.name || "-"}
                            </Typography>
                            {gradeData.kepala_sekolah?.niy && (
                                <Typography variant="caption" color="text.secondary">
                                    NIY. {gradeData.kepala_sekolah.niy}
                                </Typography>
                            )}
                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                Pembimbing Dunia Kerja,
                            </Typography>
                            <Box sx={{ height: 48 }} />
                            <Typography variant="body2" sx={{ fontWeight: 800 }}>
                                {gradeData.nama_pembimbing_iduka || "-"}
                            </Typography>
                        </Box>
                    </Stack>
                </Stack>
            </Box>
        </>
    );
};

export default GradesTpTable;
