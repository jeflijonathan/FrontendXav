import { useEffect, useState } from "react";
import {
    Autocomplete,
    Button,
    Chip,
    MenuItem,
    TextField,
} from "@mui/material";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import useDashboardClassStore from "../store";
import ClassService from "@api/class/service";
import type { ClassResponseModel } from "@api/class/model";
import { snackbar } from "@utils/snackbar";

export interface RoomEditingTarget {
    id_class: string;
    id_school_information: string;
    id_class_guardian?: string | null;
}

interface RoomAssignmentDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSaved: () => void;
    masterClasses: ClassResponseModel[];
    defaultPeriodId: string;
    editingTarget?: RoomEditingTarget | null;
}

const RoomAssignmentDialog = ({
    isOpen,
    onClose,
    onSaved,
    masterClasses,
    defaultPeriodId,
    editingTarget,
}: RoomAssignmentDialogProps) => {
    const { state } = useDashboardClassStore();
    const isEdit = Boolean(editingTarget);

    const [idSchoolInfo, setIdSchoolInfo] = useState<string>(defaultPeriodId);
    const [idClass, setIdClass] = useState<string>("");
    const [idGuardian, setIdGuardian] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string>("");

    useEffect(() => {
        if (!isOpen) return;
        setErrorMsg("");
        if (editingTarget) {
            setIdSchoolInfo(editingTarget.id_school_information);
            setIdClass(editingTarget.id_class);
            setIdGuardian(editingTarget.id_class_guardian || null);
        } else {
            const fallbackPeriod =
                defaultPeriodId ||
                state.schoolInformations.find((s) => s.status)?.id_school_information ||
                state.schoolInformations[0]?.id_school_information ||
                "";
            setIdSchoolInfo(fallbackPeriod);
            setIdClass("");
            setIdGuardian(null);
        }
    }, [isOpen, editingTarget, defaultPeriodId, state.schoolInformations]);

    const isClassAlreadyInPeriod = (cls: ClassResponseModel, periodId: string) => {
        if (!periodId) return false;
        return (cls.details || []).some((d) => d.id_school_information === periodId);
    };

    const findGuardianConflict = (empId: string, periodId: string, excludeClassId?: string) => {
        if (!empId || !periodId) return null;
        for (const cls of masterClasses) {
            if (cls.id_class === excludeClassId) continue;
            const det = (cls.details || []).find(
                (d) => d.id_school_information === periodId && d.id_class_guardian === empId
            );
            if (det) return cls.name || `Kelas ${cls.kelas}`;
        }
        return null;
    };

    const handleSubmit = async () => {
        setErrorMsg("");
        if (!idSchoolInfo) {
            setErrorMsg("Periode sekolah wajib dipilih.");
            return;
        }
        if (!idClass) {
            setErrorMsg("Silakan pilih kelas dari Master Kelas.");
            return;
        }
        if (!isEdit) {
            const selectedCls = masterClasses.find((c) => c.id_class === idClass);
            if (selectedCls && isClassAlreadyInPeriod(selectedCls, idSchoolInfo)) {
                setErrorMsg(`Kelas "${selectedCls.name}" sudah terdaftar pada periode ini.`);
                return;
            }
        }
        if (idGuardian) {
            const conflictClass = findGuardianConflict(idGuardian, idSchoolInfo, idClass);
            if (conflictClass) {
                const emp = state.employees.find((e) => e.id === idGuardian);
                const empName = emp ? `${emp.first_name} ${emp.last_name || ""}`.trim() : "Guru ini";
                setErrorMsg(
                    `${empName} sudah menjadi wali kelas untuk ${conflictClass} pada periode ini.`
                );
                return;
            }
        }

        setIsSaving(true);
        const service = new ClassService();
        await service.upsertDetail(
            idClass,
            {
                id_school_information: idSchoolInfo,
                id_class_guardian: idGuardian || null,
            },
            {
                onSuccess: () => {
                    snackbar.success(
                        isEdit
                            ? "Wali kelas ruang belajar berhasil diperbarui"
                            : "Ruang kelas berhasil ditambahkan ke periode"
                    );
                    onSaved();
                    onClose();
                },
                onError: (err) => {
                    const msg = err?.message || "Gagal menyimpan ruang kelas";
                    setErrorMsg(msg);
                    snackbar.error(msg);
                },
                onFullfilled: () => setIsSaving(false),
            }
        );
    };

    const selectedClassObj = masterClasses.find((c) => c.id_class === idClass) || null;
    const selectedEmpObj = state.employees.find((e) => e.id === idGuardian) || null;

    return (
        <BaseDialog isOpen={isOpen} onClose={onClose}>
            <DialogHeader
                title={isEdit ? "Edit Wali Kelas (Ruang Kelas)" : "Tambah Ruang Kelas"}
                onClose={onClose}
            />
            <DialogBody>
                <div className="flex flex-col gap-4">
                    {errorMsg && (
                        <div className="rounded-lg border border-red-400 bg-red-50 dark:bg-red-950/40 dark:border-red-700 p-3 text-xs sm:text-sm font-medium text-red-700 dark:text-red-300">
                            {errorMsg}
                        </div>
                    )}

                    {/* Periode Sekolah */}
                    <TextField
                        select
                        label="Periode Sekolah"
                        fullWidth
                        size="small"
                        disabled={isEdit}
                        value={idSchoolInfo}
                        onChange={(e) => {
                            setIdSchoolInfo(e.target.value);
                            if (!isEdit) setIdClass("");
                        }}
                    >
                        {state.schoolInformations.map((si) => (
                            <MenuItem key={si.id_school_information} value={si.id_school_information}>
                                {si.periode || "Periode"} {si.status ? "(Aktif)" : ""}
                            </MenuItem>
                        ))}
                    </TextField>

                    {/* Pilih Master Kelas (id_class) */}
                    <Autocomplete
                        options={masterClasses}
                        disabled={isEdit}
                        value={selectedClassObj}
                        onChange={(_, newVal) => setIdClass(newVal ? newVal.id_class : "")}
                        getOptionLabel={(opt) => {
                            const majorName =
                                state.majors.find((m) => m.id_major === opt.id_major)?.name ||
                                opt.major?.name ||
                                "";
                            return majorName ? `${opt.name} — ${majorName}` : opt.name;
                        }}
                        getOptionDisabled={(opt) => !isEdit && isClassAlreadyInPeriod(opt, idSchoolInfo)}
                        isOptionEqualToValue={(opt, val) => opt.id_class === val.id_class}
                        renderOption={(props, opt) => {
                            const alreadyExists = !isEdit && isClassAlreadyInPeriod(opt, idSchoolInfo);
                            const majorName =
                                state.majors.find((m) => m.id_major === opt.id_major)?.name ||
                                opt.major?.name ||
                                "-";
                            return (
                                <li {...props} key={opt.id_class}>
                                    <div className="flex items-center justify-between w-full gap-2 py-0.5">
                                        <div>
                                            <div className="text-sm font-semibold">{opt.name}</div>
                                            <div className="text-xs text-slate-500 dark:text-zinc-400">
                                                Tingkat {opt.kelas || "-"} • {majorName}
                                                {opt.floor != null ? ` • Lantai ${opt.floor}` : ""}
                                            </div>
                                        </div>
                                        {alreadyExists && (
                                            <Chip
                                                size="small"
                                                label="Sudah ada"
                                                color="default"
                                                variant="outlined"
                                                sx={{ fontSize: "0.7rem", height: 20 }}
                                            />
                                        )}
                                    </div>
                                </li>
                            );
                        }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Pilih Kelas (Master Kelas)"
                                placeholder="Cari nama kelas atau jurusan..."
                                size="small"
                                fullWidth
                                helperText={
                                    isEdit
                                        ? "Master kelas tidak dapat diubah pada mode edit wali kelas"
                                        : "Pilih dari daftar Master Kelas agar tidak terjadi duplikasi"
                                }
                            />
                        )}
                    />

                    {/* Info Lantai & Jurusan jika kelas dipilih */}
                    {selectedClassObj && (
                        <div className="p-3 rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/20 flex items-center justify-between text-xs">
                            <div>
                                <span className="text-slate-500 dark:text-zinc-400">ID Kelas: </span>
                                <span className="font-mono font-semibold text-slate-700 dark:text-zinc-200">
                                    {selectedClassObj.id_class}
                                </span>
                            </div>
                            <Chip
                                size="small"
                                color="primary"
                                variant="outlined"
                                label={
                                    selectedClassObj.floor != null
                                        ? `Lantai ${selectedClassObj.floor}`
                                        : "Lantai -"
                                }
                            />
                        </div>
                    )}

                    {/* Wali Kelas */}
                    <Autocomplete
                        options={state.employees}
                        getOptionLabel={(option) =>
                            `${option.first_name} ${option.last_name || ""} (${option.niy || "-"})`
                        }
                        value={selectedEmpObj}
                        onChange={(_, newVal) => setIdGuardian(newVal ? newVal.id : null)}
                        isOptionEqualToValue={(opt, val) => opt.id === val.id}
                        renderOption={(props, option) => {
                            const conflictClass = findGuardianConflict(
                                option.id,
                                idSchoolInfo,
                                idClass
                            );
                            return (
                                <li {...props} key={option.id}>
                                    <div className="flex items-center justify-between w-full py-0.5">
                                        <span>
                                            {option.first_name} {option.last_name || ""} ({option.niy || "-"})
                                        </span>
                                        {conflictClass && (
                                            <Chip
                                                size="small"
                                                color="warning"
                                                variant="outlined"
                                                label={`Wali ${conflictClass}`}
                                                sx={{ fontSize: "0.7rem", height: 20 }}
                                            />
                                        )}
                                    </div>
                                </li>
                            );
                        }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Wali Kelas"
                                placeholder="Pilih atau cari nama guru..."
                                size="small"
                                fullWidth
                                helperText="Opsional — dapat diisi atau diubah kapan saja"
                            />
                        )}
                    />
                </div>
            </DialogBody>
            <DialogFooter>
                <Button
                    variant="outlined"
                    onClick={onClose}
                    disabled={isSaving}
                    sx={{ textTransform: "none", borderRadius: "10px" }}
                >
                    Batal
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={isSaving}
                    sx={{ textTransform: "none", borderRadius: "10px", fontWeight: 600 }}
                >
                    {isSaving ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambahkan Ruang Kelas"}
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default RoomAssignmentDialog;
