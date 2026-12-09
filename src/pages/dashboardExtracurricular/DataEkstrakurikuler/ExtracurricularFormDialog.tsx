import React, { useEffect, useState } from "react";
import {
    Autocomplete,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
} from "@mui/material";
import type { CategoryExtraResponseModel } from "@api/schedule/service";
import type { EmployeeResponseModel } from "@api/employee/model";
import type { SchoolInformationResponseModel } from "@api/schoolInformation/model";
import type {
    ExtracurricularCreateRequest,
    ExtracurricularResponseModel,
    ExtracurricularSemester,
    ExtracurricularStatus,
    ExtracurricularUpdateRequest,
} from "@api/extracurricular/model";

interface Props {
    open: boolean;
    onClose: () => void;
    editing: ExtracurricularResponseModel | null;
    schoolInformations: SchoolInformationResponseModel[];
    defaultSchoolInfoId: string;
    categoryExtras: CategoryExtraResponseModel[];
    employees: EmployeeResponseModel[];
    submitting: boolean;
    onSubmit: (payload: ExtracurricularCreateRequest | ExtracurricularUpdateRequest) => void;
}

export const ExtracurricularFormDialog: React.FC<Props> = ({
    open,
    onClose,
    editing,
    schoolInformations,
    defaultSchoolInfoId,
    categoryExtras,
    employees,
    submitting,
    onSubmit,
}) => {
    const [namaEkstra, setNamaEkstra] = useState("");
    const [idCategoryExtra, setIdCategoryExtra] = useState("");
    const [idSchoolInfo, setIdSchoolInfo] = useState("");
    const [semester, setSemester] = useState<ExtracurricularSemester>("ganjil");
    const [kuota, setKuota] = useState<string>("");
    const [deskripsi, setDeskripsi] = useState("");
    const [status, setStatus] = useState<ExtracurricularStatus>("aktif");
    const [selectedCoach, setSelectedCoach] = useState<EmployeeResponseModel | null>(null);

    useEffect(() => {
        if (!open) return;
        if (editing) {
            setNamaEkstra(editing.nama_ekstra);
            setIdCategoryExtra(editing.id_category_extra);
            setIdSchoolInfo(editing.id_school_information);
            setSemester(editing.semester);
            setKuota(editing.kuota !== null ? String(editing.kuota) : "");
            setDeskripsi(editing.deskripsi || "");
            setStatus(editing.status);
            const firstCoachId = editing.coaches[0]?.id_employee;
            setSelectedCoach(
                firstCoachId ? employees.find((e) => e.id === firstCoachId) || null : null
            );
        } else {
            setNamaEkstra("");
            setIdCategoryExtra(categoryExtras[0]?.id_category_extra || "");
            setIdSchoolInfo(defaultSchoolInfoId || schoolInformations[0]?.id_school_information || "");
            setSemester("ganjil");
            setKuota("");
            setDeskripsi("");
            setStatus("aktif");
            setSelectedCoach(null);
        }
    }, [open, editing, categoryExtras, defaultSchoolInfoId, schoolInformations, employees]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!namaEkstra.trim() || !idCategoryExtra || !idSchoolInfo) return;
        const parsedKuota = kuota.trim() ? Number(kuota) : null;
        onSubmit({
            nama_ekstra: namaEkstra.trim(),
            id_category_extra: idCategoryExtra,
            id_school_information: idSchoolInfo,
            semester,
            kuota: parsedKuota,
            clear_kuota: editing ? parsedKuota === null : undefined,
            deskripsi: deskripsi.trim() || null,
            status,
            coach_ids: selectedCoach ? [selectedCoach.id] : [],
        });
    };

    return (
        <Dialog open={open} onClose={() => !submitting && onClose()} maxWidth="sm" fullWidth>
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ fontWeight: 700 }}>
                    {editing ? "Edit Data Ekstrakurikuler" : "Tambah Ekstrakurikuler Baru"}
                </DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={2} sx={{ pt: 0.5 }}>
                        <TextField
                            label="Nama Ekstrakurikuler"
                            required
                            fullWidth
                            size="small"
                            value={namaEkstra}
                            onChange={(e) => setNamaEkstra(e.target.value)}
                            placeholder="Contoh: Pramuka, Bola Voli, Paskibra"
                        />

                        <FormControl fullWidth size="small" required>
                            <InputLabel>Jenis Ekstra (Relasi Jadwal)</InputLabel>
                            <Select
                                label="Jenis Ekstra (Relasi Jadwal)"
                                value={idCategoryExtra}
                                onChange={(e) => setIdCategoryExtra(e.target.value)}
                            >
                                {categoryExtras.map((cat) => (
                                    <MenuItem key={cat.id_category_extra} value={cat.id_category_extra}>
                                        {cat.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <FormControl fullWidth size="small" required>
                                <InputLabel>Tahun Ajaran</InputLabel>
                                <Select
                                    label="Tahun Ajaran"
                                    value={idSchoolInfo}
                                    onChange={(e) => setIdSchoolInfo(e.target.value)}
                                >
                                    {schoolInformations.map((si) => (
                                        <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                            TP {si.periode}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <FormControl fullWidth size="small" required>
                                <InputLabel>Semester</InputLabel>
                                <Select
                                    label="Semester"
                                    value={semester}
                                    onChange={(e) => setSemester(e.target.value as ExtracurricularSemester)}
                                >
                                    <MenuItem value="ganjil">Ganjil</MenuItem>
                                    <MenuItem value="genap">Genap</MenuItem>
                                </Select>
                            </FormControl>
                        </Stack>

                        <Autocomplete
                            options={employees}
                            value={selectedCoach}
                            onChange={(_, val) => setSelectedCoach(val)}
                            getOptionLabel={(opt) =>
                                opt.formatted_name || `${opt.first_name} ${opt.last_name || ""}`.trim()
                            }
                            isOptionEqualToValue={(opt, val) => opt.id === val.id}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    size="small"
                                    label="Guru Pembina"
                                    placeholder="Pilih guru pembina..."
                                />
                            )}
                        />

                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <TextField
                                label="Kuota (Kosongkan = Tidak Dibatasi)"
                                type="number"
                                fullWidth
                                size="small"
                                value={kuota}
                                onChange={(e) => setKuota(e.target.value)}
                                slotProps={{ htmlInput: { min: 1 } }}
                            />
                            <FormControl fullWidth size="small">
                                <InputLabel>Status</InputLabel>
                                <Select
                                    label="Status"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as ExtracurricularStatus)}
                                >
                                    <MenuItem value="aktif">Aktif</MenuItem>
                                    <MenuItem value="nonaktif">Nonaktif</MenuItem>
                                </Select>
                            </FormControl>
                        </Stack>

                        <TextField
                            label="Deskripsi (Opsional)"
                            fullWidth
                            multiline
                            rows={2}
                            size="small"
                            value={deskripsi}
                            onChange={(e) => setDeskripsi(e.target.value)}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={onClose} disabled={submitting} sx={{ textTransform: "none" }}>
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={submitting}
                        sx={{ textTransform: "none", fontWeight: 600 }}
                    >
                        {submitting ? "Menyimpan..." : "Simpan"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};
