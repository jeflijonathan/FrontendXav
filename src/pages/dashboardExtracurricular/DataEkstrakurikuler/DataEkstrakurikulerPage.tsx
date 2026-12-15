import React, { useState } from "react";
import {
    Box,
    Button,
    Chip,
    CircularProgress,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Paper,
    Select,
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
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from "@mui/icons-material/Search";
import { DashboardHeader } from "@components/Headers";
import { ScheduleDetailButton } from "../components/ScheduleDetailButton";
import { useExtracurricularList } from "../hook/useExtracurricularList";
import { useExtracurricularForm } from "../hook/useExtracurricularForm";
import { ExtracurricularFormDialog } from "./ExtracurricularFormDialog";
import type { ExtracurricularResponseModel, ExtracurricularSemester } from "@api/extracurricular/model";

const DataEkstrakurikulerPage: React.FC = () => {
    const {
        schoolInformations,
        selectedSchoolInfoId,
        setSelectedSchoolInfoId,
        selectedSemester,
        setSelectedSemester,
        search,
        setSearch,
        items,
        loading,
        errorMessage,
        refetch,
    } = useExtracurricularList();

    const { categoryExtras, employees, submitting, saveExtracurricular, deleteExtracurricular } =
        useExtracurricularForm();

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<ExtracurricularResponseModel | null>(null);

    return (
        <Box>
            <DashboardHeader
                title="Data Ekstrakurikuler"
                subtitle="Kelola master ekstrakurikuler, jenis ekstra, kuota, dan guru pembina"
                hideSchoolInfo
                breadcrumbs={[
                    { title: "Dashboard", path: "/dashboard" },
                    { title: "Ekstrakurikuler", path: "/ekstrakurikuler/data" },
                    { title: "Data Ekstrakurikuler", path: "/ekstrakurikuler/data" },
                ]}
            />

            <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2}
                    alignItems={{ xs: "stretch", md: "center" }}
                    justifyContent="space-between"
                >
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} flex={1}>
                        <FormControl size="small" sx={{ minWidth: 180 }}>
                            <InputLabel>Tahun Ajaran</InputLabel>
                            <Select
                                label="Tahun Ajaran"
                                value={selectedSchoolInfoId}
                                onChange={(e) => setSelectedSchoolInfoId(e.target.value)}
                            >
                                {schoolInformations.map((si) => (
                                    <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                        TP {si.periode}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <InputLabel>Semester</InputLabel>
                            <Select
                                label="Semester"
                                value={selectedSemester}
                                onChange={(e) => setSelectedSemester(e.target.value as ExtracurricularSemester | "")}
                            >
                                <MenuItem value="">Semua</MenuItem>
                                <MenuItem value="ganjil">Ganjil</MenuItem>
                                <MenuItem value="genap">Genap</MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            size="small"
                            placeholder="Cari nama ekstra..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && refetch()}
                            slotProps={{
                                input: {
                                    startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />,
                                },
                            }}
                        />
                    </Stack>

                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => {
                            setEditing(null);
                            setDialogOpen(true);
                        }}
                        sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                    >
                        Tambah Ekstrakurikuler
                    </Button>
                </Stack>
            </Paper>

            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 700 }}>Nama Ekstra</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Jenis Ekstra</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Semester</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Jadwal</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Pembina</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Peserta / Kuota</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                            <TableCell sx={{ fontWeight: 700, textAlign: "center" }}>Aksi</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                                    <CircularProgress size={28} />
                                </TableCell>
                            </TableRow>
                        ) : items.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                                    <Typography color="text.secondary">
                                        {errorMessage || "Belum ada data ekstrakurikuler."}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((item) => (
                                <TableRow key={item.id_extracurricular} hover>
                                    <TableCell sx={{ fontWeight: 600 }}>{item.nama_ekstra}</TableCell>
                                    <TableCell>{item.category_extra_name}</TableCell>
                                    <TableCell sx={{ textTransform: "capitalize" }}>{item.semester}</TableCell>
                                    <TableCell>
                                        <ScheduleDetailButton
                                            jadwal={item.jadwal}
                                            namaEkstra={item.nama_ekstra}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {item.coaches.length > 0
                                            ? item.coaches.map((c) => c.name).join(", ")
                                            : "-"}
                                    </TableCell>
                                    <TableCell>
                                        {item.jumlah_peserta} / {item.kuota !== null ? item.kuota : "∞"}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            size="small"
                                            label={item.status === "aktif" ? "Aktif" : "Nonaktif"}
                                            color={item.status === "aktif" ? "success" : "default"}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Tooltip title="Edit">
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                onClick={() => {
                                                    setEditing(item);
                                                    setDialogOpen(true);
                                                }}
                                            >
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Hapus">
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() => {
                                                    if (window.confirm(`Hapus ekstrakurikuler "${item.nama_ekstra}"?`)) {
                                                        deleteExtracurricular(item.id_extracurricular, refetch);
                                                    }
                                                }}
                                            >
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <ExtracurricularFormDialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                editing={editing}
                schoolInformations={schoolInformations}
                defaultSchoolInfoId={selectedSchoolInfoId}
                categoryExtras={categoryExtras}
                employees={employees}
                submitting={submitting}
                onSubmit={(payload) =>
                    saveExtracurricular(editing, payload, () => {
                        setDialogOpen(false);
                        refetch();
                    })
                }
            />
        </Box>
    );
};

export default DataEkstrakurikulerPage;
