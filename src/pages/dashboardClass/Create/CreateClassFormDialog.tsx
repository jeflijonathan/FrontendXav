/**
 * CreateClassFormDialog — Representation Logic
 *
 * Form fields for creating a new class. All layout and field rendering only.
 * Business logic (auto-name generation, guardian assignment check) is delegated
 * to classNameHelper (Business Logic). Framework logic lives in useCreateClassForm.
 *
 * Layer: Representation Logic (JSX, styling, Controller wiring)
 */
import { MenuItem, TextField, Chip } from "@mui/material";
import { Controller, useFormContext } from "react-hook-form";
import { DialogBody } from "@components/Dialog";
import useDashboardClassStore from "../store";
import type { CreateClassRequestModel } from "@api/class/model";
import { generateClassName } from "../utils/classNameHelper";

const KELAS_OPTIONS = ["10", "11", "12"];

const CreateClassFormDialog = () => {
    const { control, formState: { errors }, setValue, watch } = useFormContext<CreateClassRequestModel>();
    // Server error is stored under root.serverError by useCreateClass hook
    const serverErrorMessage = (errors.root as { serverError?: { message?: string } } | undefined)
        ?.serverError?.message;

    const { state } = useDashboardClassStore();

    const currentKelas = watch("kelas");
    const currentMajorId = watch("id_major");
    const majorObj = state.majors.find((m) => m.id_major === currentMajorId);

    // Auto-generated class name (business logic via util)
    const autoName = majorObj
        ? generateClassName(currentKelas || "10", majorObj.name, state.data, majorObj.id_major)
        : currentKelas || "10";

    // Update name field when kelas or major changes
    const updateAutoName = (kelas: string, majorId: string) => {
        const major = state.majors.find((m) => m.id_major === majorId);
        if (major) {
            setValue("name", generateClassName(kelas, major.name, state.data, major.id_major));
        }
    };

    return (
        <DialogBody>
            <div className="flex flex-col gap-4">
                {/* Server Error Banner */}
                {serverErrorMessage && (
                    <div className="rounded-lg border-2 border-red-500 bg-red-50 dark:bg-red-950/40 dark:border-red-600 p-3 shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-red-700 dark:text-red-300 font-bold text-sm">
                                Gagal Menyimpan Data:
                            </span>
                        </div>
                        <ul className="list-disc list-inside space-y-1">
                            {serverErrorMessage.split("\n").map((msg, i) => (
                                <li key={i} className="text-xs sm:text-sm font-medium text-red-700 dark:text-red-200">
                                    {msg}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Master Kelas Info Banner */}
                <div className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 bg-gray-50/70 dark:bg-zinc-900/60 dark:border-zinc-700">
                    <div className="flex-1">
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                            Nama Kelas (Otomatis)
                        </p>
                        <p className="text-base font-bold text-primary-txt">{autoName}</p>
                    </div>
                    <Chip label="Master Kelas" color="info" size="small" variant="outlined" />
                </div>

                {/* Tingkat Kelas */}
                <Controller
                    name="kelas"
                    control={control}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            select
                            label="Tingkat Kelas"
                            fullWidth
                            size="small"
                            error={!!errors.kelas}
                            helperText={errors.kelas?.message}
                            onChange={(e) => {
                                field.onChange(e);
                                updateAutoName(e.target.value, currentMajorId);
                            }}
                        >
                            {KELAS_OPTIONS.map((opt) => (
                                <MenuItem key={opt} value={opt}>
                                    {opt}
                                </MenuItem>
                            ))}
                        </TextField>
                    )}
                />

                {/* Jurusan */}
                <Controller
                    name="id_major"
                    control={control}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            select
                            label="Jurusan"
                            fullWidth
                            size="small"
                            error={!!errors.id_major}
                            helperText={errors.id_major?.message}
                            onChange={(e) => {
                                field.onChange(e);
                                updateAutoName(currentKelas || "10", e.target.value);
                            }}
                        >
                            <MenuItem value="" disabled>
                                -- Pilih Jurusan --
                            </MenuItem>
                            {state.majors.map((m) => (
                                <MenuItem key={m.id_major} value={m.id_major}>
                                    {m.name}
                                </MenuItem>
                            ))}
                        </TextField>
                    )}
                />



                {/* Lantai (int) */}
                <Controller
                    name="floor"
                    control={control}
                    render={({ field }) => (
                        <TextField
                            label="Lantai"
                            type="number"
                            fullWidth
                            size="small"
                            placeholder="Contoh: 1, 2, 3"
                            value={field.value ?? ""}
                            onChange={(e) => {
                                const val = e.target.value;
                                field.onChange(val === "" ? null : parseInt(val, 10));
                            }}
                            slotProps={{ htmlInput: { min: 1, step: 1 } }}
                            error={!!errors.floor}
                            helperText={errors.floor?.message || "Opsional — lokasi lantai ruang kelas (angka bulat)"}
                        />
                    )}
                />

                {/* Status */}
                <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            select
                            label="Status"
                            fullWidth
                            size="small"
                            value={field.value ? "true" : "false"}
                            onChange={(e) => field.onChange(e.target.value === "true")}
                        >
                            <MenuItem value="true">Aktif</MenuItem>
                            <MenuItem value="false">Non Aktif</MenuItem>
                        </TextField>
                    )}
                />
            </div>
        </DialogBody>
    );
};

export default CreateClassFormDialog;
