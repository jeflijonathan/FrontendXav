import { useEffect, useMemo } from "react";
import { useFormContext, Controller } from "react-hook-form";
import {
    Autocomplete,
    Box,
    Chip,
    Divider,
    MenuItem,
    TextField,
    Typography,
} from "@mui/material";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import ClassOutlinedIcon from "@mui/icons-material/ClassOutlined";
import { DialogBody } from "@components/Dialog";
import { MAX_SUBJECTS_PER_TEACHER } from "@api/teaching/model";
import useDashboardTeachingStore from "../store";
import {
    getSubjectJpFromEffectiveWeeks,
    formatJpLabel,
    calculateTeacherTotalJp,
} from "../utils/teachingBusinessLogic";
import { resolveFilterPeriodId } from "../List/utils/teachingHelper";
import type { TeachingAssignmentFormValues } from "./utils/teachingAssignmentForm";

const TeachingAssignmentFields = () => {
    const {
        control,
        formState: { errors },
        setValue,
        watch,
    } = useFormContext<TeachingAssignmentFormValues>();
    const { state } = useDashboardTeachingStore();

    const serverErrorMessage = (
        errors.root as { serverError?: { message?: string } } | undefined
    )?.serverError?.message;

    const selectedTeacherId = watch("id_teacher");
    const selectedSubjectId = watch("id_subject");
    const selectedSubjectIds = watch("id_subjects") || [];
    const selectedClassIds = watch("id_classes") || [];
    const selectedPeriodId = watch("id_school_information");

    // Pastikan Periode tidak pernah kosong/null: ikuti filter luar, atau periode aktif, atau periode terbaru
    useEffect(() => {
        if (selectedPeriodId || state.schoolInformations.length === 0) return;
        const activePeriod =
            state.schoolInformations.find((school) => school.status) ||
            state.schoolInformations[0];
        const fallbackPeriodId =
            resolveFilterPeriodId(state.filters.periode, state.schoolInformations) ||
            activePeriod?.id_school_information ||
            "";
        if (fallbackPeriodId) {
            setValue("id_school_information", fallbackPeriodId, { shouldValidate: true });
        }
    }, [selectedPeriodId, state.filters.periode, state.schoolInformations, setValue]);

    const selectedTeacher =
        state.employees.find((employee) => employee.id === selectedTeacherId) || null;

    const teacherMap = useMemo(() => {
        const map = new Map<string, (typeof state.data)[number]>();
        (state.allTeachers || []).forEach((g) => {
            if (g.id_teacher) map.set(g.id_teacher, g);
        });
        (state.data || []).forEach((g) => {
            if (g.id_teacher) map.set(g.id_teacher, g);
        });
        return map;
    }, [state.allTeachers, state.data]);

    const teacherGroup = selectedTeacherId ? teacherMap.get(selectedTeacherId) : undefined;
    const teacherExistingSubjects = teacherGroup?.subjects || [];
    const teacherCurrentTotalJp =
        teacherGroup?.total_jp ?? calculateTeacherTotalJp(teacherExistingSubjects);

    // Filter available subjects: HANYA mata pelajaran yang sudah terdaftar di alokasi minggu efektif!
    const availableSubjects = useMemo(() => {
        const subjectsWithAllocation = new Set(
            state.effectiveWeeks
                .filter(
                    (ew) =>
                        !selectedPeriodId ||
                        !ew.id_school_information ||
                        ew.id_school_information === selectedPeriodId
                )
                .map((ew) => ew.id_subject)
        );

        return state.subjects.filter((s) => {
            const id = s.id_subject || s.id;
            return subjectsWithAllocation.has(id);
        });
    }, [state.subjects, state.effectiveWeeks, selectedPeriodId]);

    // Multiple subjects resolution
    const activeSelectedSubjectIds = useMemo(() => {
        if (selectedSubjectIds.length > 0) return selectedSubjectIds;
        if (selectedSubjectId) return [selectedSubjectId];
        return [];
    }, [selectedSubjectIds, selectedSubjectId]);

    const selectedSubjectsObjects = useMemo(() => {
        return state.subjects.filter((s) => {
            const id = s.id_subject || s.id;
            return activeSelectedSubjectIds.includes(id);
        });
    }, [state.subjects, activeSelectedSubjectIds]);

    // Helper normalisasi tingkat kelas & kecocokan jurusan terhadap Alokasi Minggu Efektif
    const classMatchesAlloc = (cls: any, alloc: any): boolean => {
        const normGrade = (v?: string | null) => {
            const raw = (v || "").trim().toUpperCase().replace(/KELAS/g, "").trim();
            const first = raw.split(/\s+/)[0] || "";
            if (first === "10" || first === "X") return "X";
            if (first === "11" || first === "XI") return "XI";
            if (first === "12" || first === "XII") return "XII";
            return first;
        };

        const clsGrade = normGrade(cls.kelas || cls.name);
        const allocGradeRaw = (alloc?.kelas || alloc?.subject?.kelas || "").trim().toUpperCase();
        if (allocGradeRaw && allocGradeRaw !== "SEMUA") {
            const allocGrade = normGrade(allocGradeRaw);
            if (clsGrade && allocGrade && clsGrade !== allocGrade) return false;
        }

        // Cek kecocokan id_major / id_majors dari alokasi
        const allocMajorIds: string[] = [];
        if (Array.isArray(alloc?.id_majors)) {
            alloc.id_majors.forEach((m: any) => {
                if (m) allocMajorIds.push(String(m).trim());
            });
        }
        if (allocMajorIds.length === 0 && alloc?.id_major) {
            allocMajorIds.push(String(alloc.id_major).trim());
        }

        // Jika alokasi spesifik ke jurusan tertentu, kelas harus cocok jurusannya
        if (allocMajorIds.length > 0) {
            const clsMajorId = String(cls.id_major || cls.major?.id_major || cls.major?.id || "").trim();
            if (clsMajorId && allocMajorIds.includes(clsMajorId)) return true;

            // Fallback cek nama jurusan
            const genericLabels = new Set(["GENERAL (ALL MAJORS)", "UMUM", "SEMUA", "ALL"]);
            const allocMajorNames = (Array.isArray(alloc?.major_names) ? alloc.major_names : [])
                .map((m: any) => String(m || "").trim().toUpperCase())
                .filter((m: string) => m && !genericLabels.has(m));
            const clsMajorName = String(cls.major?.name || "").trim().toUpperCase();
            if (allocMajorNames.length > 0 && clsMajorName) {
                return allocMajorNames.some(
                    (am: string) => am === clsMajorName || am.includes(clsMajorName) || clsMajorName.includes(am)
                );
            }
            return false;
        }

        return true;
    };

    // Filter daftar kelas sesuai Alokasi Minggu Efektif (tingkat & jurusan) dari mapel yang dipilih
    const availableClasses = useMemo(() => {
        const periodClasses = state.classes.filter(
            (c) =>
                !selectedPeriodId ||
                !c.id_school_information ||
                c.id_school_information === selectedPeriodId
        );

        if (activeSelectedSubjectIds.length === 0) return [];

        const relevantAllocs = state.effectiveWeeks.filter(
            (ew) =>
                activeSelectedSubjectIds.includes(ew.id_subject) &&
                (!selectedPeriodId ||
                    !ew.id_school_information ||
                    ew.id_school_information === selectedPeriodId)
        );

        if (relevantAllocs.length === 0) return periodClasses;

        return periodClasses.filter((cls) =>
            relevantAllocs.some((alloc) => classMatchesAlloc(cls, alloc))
        );
    }, [state.classes, state.effectiveWeeks, activeSelectedSubjectIds, selectedPeriodId]);

    // Bersihkan pilihan kelas yang sudah tidak cocok saat mapel / periode berubah
    useEffect(() => {
        if (selectedClassIds.length === 0) return;
        const validIds = new Set(availableClasses.map((c) => c.id_class));
        const filtered = selectedClassIds.filter((id) => validIds.has(id));
        if (filtered.length !== selectedClassIds.length) {
            setValue("id_classes", filtered, { shouldValidate: true });
            setValue("id_class", filtered[0] || "", { shouldValidate: true });
        }
    }, [availableClasses, selectedClassIds, setValue]);

    // Calculate details for each selected subject (JP is auto from allocation, rounded to integer)
    const subjectJpDetails = useMemo(() => {
        return selectedSubjectsObjects.map((subject) => {
            const id = subject.id_subject || subject.id;
            const rawJp = getSubjectJpFromEffectiveWeeks(
                state.effectiveWeeks,
                id,
                selectedPeriodId
            );
            const jp = Math.round(Number(rawJp) || 0);

            // Cari kelas-kelas yang cocok untuk mapel ini
            const matchingAllocs = state.effectiveWeeks.filter(
                (ew) =>
                    ew.id_subject === id &&
                    (!selectedPeriodId ||
                        !ew.id_school_information ||
                        ew.id_school_information === selectedPeriodId)
            );

            const registeredClasses = Array.from(
                new Set(
                    matchingAllocs
                        .map((a) => `Kelas ${a.kelas || "X"}${a.major_name && !a.major_name.toLowerCase().includes("general") ? ` (${a.major_name})` : ""}`)
                        .filter(Boolean)
                )
            );

            return {
                subject,
                id,
                name: subject.name,
                code: subject.code_subject,
                jp,
                classes: registeredClasses,
            };
        });
    }, [selectedSubjectsObjects, state.effectiveWeeks, selectedPeriodId]);

    const totalJpSelected = useMemo(() => {
        const classMultiplier = Math.max(1, selectedClassIds.length);
        const sum = subjectJpDetails.reduce((acc, curr) => acc + (Number(curr.jp) || 0), 0);
        return Math.round(sum * classMultiplier);
    }, [subjectJpDetails, selectedClassIds.length]);

    // Total JP akumulasi guru setelah penugasan ini
    const totalAccumulatedJp = Math.round(teacherCurrentTotalJp + totalJpSelected);

    // Sync total JP ke form value jp_amount
    useEffect(() => {
        setValue("jp_amount", totalJpSelected, { shouldValidate: true });
    }, [totalJpSelected, setValue]);

    return (
        <DialogBody>
            <div className="flex flex-col gap-4">
                {serverErrorMessage && (
                    <div className="rounded-lg border-2 border-red-500 bg-red-50 dark:bg-red-950/40 dark:border-red-600 p-3 shadow-sm">
                        <p className="text-red-700 dark:text-red-300 font-bold text-sm mb-1">
                            Gagal Menyimpan Data:
                        </p>
                        <ul className="list-disc list-inside space-y-1">
                            {serverErrorMessage.split("\n").map((msg, i) => (
                                <li
                                    key={i}
                                    className="text-xs sm:text-sm font-medium text-red-700 dark:text-red-200"
                                >
                                    {msg}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* 1. Guru */}
                <Controller
                    name="id_teacher"
                    control={control}
                    render={({ field }) => (
                        <Autocomplete
                            options={state.employees}
                            getOptionLabel={(option) =>
                                `${option.first_name} ${option.last_name || ""} (${
                                    option.niy || "-"
                                })`
                            }
                            value={selectedTeacher}
                            onChange={(_, newValue) => {
                                field.onChange(newValue ? newValue.id : "");
                            }}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            renderOption={(props, option) => {
                                const { key, ...restProps } = props as any;
                                const info = teacherMap.get(option.id);
                                const subs = info?.subjects || [];
                                const totalJp = info?.total_jp ?? calculateTeacherTotalJp(subs);
                                const summaryText = subs
                                    .map((s) => {
                                        const clsList = Array.from(
                                            new Set(
                                                (s.classes || [])
                                                    .map((c) => c.class_name || (c.kelas ? `Kls ${c.kelas}` : ""))
                                                    .filter(Boolean)
                                            )
                                        );
                                        return clsList.length > 0
                                            ? `${s.subject_name} (${clsList.join(", ")})`
                                            : s.subject_name;
                                    })
                                    .join(" • ");

                                return (
                                    <Box
                                        component="li"
                                        key={key}
                                        {...restProps}
                                        sx={{
                                            display: "flex !important",
                                            flexDirection: "column",
                                            alignItems: "flex-start !important",
                                            py: 0.75,
                                            borderBottom: "1px dashed",
                                            borderColor: "divider",
                                        }}
                                    >
                                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", gap: 1 }}>
                                            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.82rem" }}>
                                                {option.first_name} {option.last_name || ""} ({option.niy || "-"})
                                            </Typography>
                                            <Box sx={{ display: "flex", gap: 0.5, flexShrink: 0 }}>
                                                <Chip
                                                    label={subs.length > 0 ? `${subs.length}/${MAX_SUBJECTS_PER_TEACHER} Mapel` : "Belum ada mapel"}
                                                    size="small"
                                                    color={subs.length >= MAX_SUBJECTS_PER_TEACHER ? "warning" : subs.length > 0 ? "info" : "default"}
                                                    sx={{ height: 18, fontSize: "0.65rem", fontWeight: 700 }}
                                                />
                                                {subs.length > 0 && (
                                                    <Chip
                                                        label={formatJpLabel(totalJp)}
                                                        size="small"
                                                        color="success"
                                                        variant="outlined"
                                                        sx={{ height: 18, fontSize: "0.65rem", fontWeight: 700 }}
                                                    />
                                                )}
                                            </Box>
                                        </Box>
                                        {summaryText && (
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                sx={{ fontSize: "0.7rem", mt: 0.2, lineHeight: 1.3 }}
                                            >
                                                {summaryText}
                                            </Typography>
                                        )}
                                    </Box>
                                );
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Guru"
                                    placeholder="Cari nama atau NIY guru"
                                    size="small"
                                    fullWidth
                                    error={!!errors.id_teacher}
                                    helperText={errors.id_teacher?.message}
                                />
                            )}
                        />
                    )}
                />

                {/* 1b. Ringkasan Penugasan yang Sudah Diampu Guru Terpilih */}
                {selectedTeacher && (
                    <Box
                        sx={{
                            p: 1.5,
                            borderRadius: 2,
                            border: "1px solid",
                            borderColor: teacherExistingSubjects.length > 0 ? "info.200" : "divider",
                            bgcolor: (theme) =>
                                teacherExistingSubjects.length > 0
                                    ? theme.palette.mode === "dark"
                                        ? "rgba(2, 132, 199, 0.1)"
                                        : "#f0f9ff"
                                    : theme.palette.mode === "dark"
                                        ? "rgba(255,255,255,0.03)"
                                        : "#f8fafc",
                            display: "flex",
                            flexDirection: "column",
                            gap: 1,
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: "text.primary", fontSize: "0.75rem" }}>
                                Penugasan Saat Ini — {selectedTeacher.first_name} {selectedTeacher.last_name || ""}
                            </Typography>
                            <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
                                <Chip
                                    label={`${teacherExistingSubjects.length}/${MAX_SUBJECTS_PER_TEACHER} Mapel`}
                                    size="small"
                                    color={teacherExistingSubjects.length >= MAX_SUBJECTS_PER_TEACHER ? "warning" : "info"}
                                    sx={{ height: 20, fontSize: "0.68rem", fontWeight: 700 }}
                                />
                                <Chip
                                    label={`Total ${formatJpLabel(teacherCurrentTotalJp)}`}
                                    size="small"
                                    variant="outlined"
                                    color="primary"
                                    sx={{ height: 20, fontSize: "0.68rem", fontWeight: 700 }}
                                />
                            </Box>
                        </Box>

                        {teacherExistingSubjects.length === 0 ? (
                            <Typography variant="caption" color="text.secondary">
                                Guru ini belum memiliki penugasan mata pelajaran.
                            </Typography>
                        ) : (
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
                                {teacherExistingSubjects.map((subj) => {
                                    const classNames = Array.from(
                                        new Set(
                                            (subj.classes || [])
                                                .map((c) => c.class_name || (c.kelas ? `Kelas ${c.kelas}` : ""))
                                                .filter(Boolean)
                                        )
                                    );
                                    return (
                                        <Box
                                            key={subj.id_teacher_subject || subj.id_subject}
                                            sx={{
                                                px: 1.25,
                                                py: 0.85,
                                                borderRadius: 1.5,
                                                bgcolor: (theme) =>
                                                    theme.palette.mode === "dark" ? "grey.900" : "#ffffff",
                                                border: "1px solid",
                                                borderColor: "divider",
                                                display: "flex",
                                                flexWrap: "wrap",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                gap: 0.75,
                                            }}
                                        >
                                            <Box sx={{ minWidth: 0 }}>
                                                <Typography variant="caption" sx={{ fontWeight: 700, display: "block", fontSize: "0.76rem" }}>
                                                    {subj.subject_name}
                                                    {subj.code_subject ? ` (${subj.code_subject})` : ""}
                                                </Typography>
                                                {classNames.length > 0 && (
                                                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 0.4 }}>
                                                        {classNames.map((cn) => (
                                                            <Chip
                                                                key={cn}
                                                                label={cn}
                                                                size="small"
                                                                variant="outlined"
                                                                sx={{ height: 18, fontSize: "0.65rem", fontWeight: 600 }}
                                                            />
                                                        ))}
                                                    </Box>
                                                )}
                                            </Box>
                                            <Chip
                                                label={formatJpLabel(subj.jp_amount)}
                                                size="small"
                                                color="success"
                                                variant="outlined"
                                                sx={{ height: 20, fontSize: "0.68rem", fontWeight: 800 }}
                                            />
                                        </Box>
                                    );
                                })}
                            </Box>
                        )}
                    </Box>
                )}

                {/* 2. Periode */}
                <Controller
                    name="id_school_information"
                    control={control}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            select
                            label="Periode"
                            fullWidth
                            size="small"
                            error={!!errors.id_school_information}
                            helperText={errors.id_school_information?.message}
                            onChange={(event) => {
                                field.onChange(event.target.value);
                            }}
                        >
                            <MenuItem value="" disabled>
                                -- Pilih Periode --
                            </MenuItem>
                            {state.schoolInformations.map((school) => (
                                <MenuItem
                                    key={school.id_school_information}
                                    value={school.id_school_information}
                                >
                                    {school.periode || "Tanpa periode"}
                                    {school.name_school ? ` — ${school.name_school}` : ""}
                                    {school.status ? " (Aktif)" : ""}
                                </MenuItem>
                            ))}
                        </TextField>
                    )}
                />

                {/* 3. Mata Pelajaran (Multi-select: Hanya mapel yang sudah diinput di alokasi) */}
                <Controller
                    name="id_subjects"
                    control={control}
                    render={({ field }) => (
                        <Autocomplete
                            multiple
                            options={availableSubjects}
                            getOptionLabel={(option) =>
                                `${option.name}${
                                    option.code_subject ? ` (${option.code_subject})` : ""
                                }`
                            }
                            value={selectedSubjectsObjects}
                            isOptionEqualToValue={(option, val) =>
                                (option.id_subject || option.id) ===
                                (val.id_subject || val.id)
                            }
                            onChange={(_, newValues) => {
                                if (newValues.length > MAX_SUBJECTS_PER_TEACHER) {
                                    return; // Batasi maksimal 4 mata pelajaran
                                }
                                const ids = newValues.map((v) => v.id_subject || v.id);
                                field.onChange(ids);
                                setValue("id_subject", ids[0] || "");
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Mata Pelajaran (Maksimal 4)"
                                    placeholder={
                                        selectedSubjectsObjects.length < MAX_SUBJECTS_PER_TEACHER
                                            ? "Pilih mata pelajaran yang sudah ada di alokasi..."
                                            : ""
                                    }
                                    size="small"
                                    error={!!errors.id_subject || !!errors.id_subjects}
                                    helperText={
                                        errors.id_subject?.message ||
                                        errors.id_subjects?.message ||
                                        (availableSubjects.length === 0
                                            ? "Belum ada mata pelajaran yang dialokasikan pada periode ini."
                                            : `Maksimal 4 mata pelajaran. Terpilih: ${selectedSubjectsObjects.length}/4 mapel.`)
                                    }
                                />
                            )}
                        />
                    )}
                />

                {/* 3b. Pilih Kelas yang Diampu (terfilter otomatis sesuai Alokasi Minggu Efektif & Jurusan) */}
                <Controller
                    name="id_classes"
                    control={control}
                    render={({ field }) => (
                        <Autocomplete
                            multiple
                            options={availableClasses}
                            disabled={activeSelectedSubjectIds.length === 0}
                            noOptionsText={
                                activeSelectedSubjectIds.length === 0
                                    ? "Pilih mata pelajaran terlebih dahulu"
                                    : "Tidak ada kelas yang cocok dengan tingkat & jurusan alokasi mapel ini"
                            }
                            getOptionLabel={(option) =>
                                `${option.name || option.kelas}${option.major?.name ? ` — ${option.major.name}` : ""}`
                            }
                            value={availableClasses.filter((c) =>
                                (field.value || []).includes(c.id_class)
                            )}
                            isOptionEqualToValue={(option, val) => option.id_class === val.id_class}
                            onChange={(_, newValues) => {
                                const ids = newValues.map((c) => c.id_class);
                                field.onChange(ids);
                                setValue("id_class", ids[0] || "", { shouldValidate: true });
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Kelas yang Diampu (Sesuai Alokasi Minggu Efektif)"
                                    placeholder={
                                        activeSelectedSubjectIds.length === 0
                                            ? "Pilih mata pelajaran dulu..."
                                            : "Pilih 1 atau lebih kelas..."
                                    }
                                    size="small"
                                    error={!!errors.id_classes || !!errors.id_class}
                                    helperText={
                                        activeSelectedSubjectIds.length === 0
                                            ? "Daftar kelas otomatis difilter sesuai tingkat kelas & jurusan dari Alokasi Minggu Efektif."
                                            : `Tersedia ${availableClasses.length} kelas yang cocok dengan alokasi mapel terpilih.`
                                    }
                                />
                            )}
                        />
                    )}
                />

                {/* 4. Detail Alokasi JP & Kelas Terdaftar (Read-Only dari Hasil Alokasi Waktu) */}
                {subjectJpDetails.length > 0 && (
                    <Box
                        sx={{
                            p: 2,
                            borderRadius: 2,
                            border: "1px solid",
                            borderColor: "primary.200",
                            backgroundColor: (theme) =>
                                theme.palette.mode === "dark" ? "grey.900" : "#f0fdf4",
                            display: "flex",
                            flexDirection: "column",
                            gap: 1.5,
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <CalculateOutlinedIcon sx={{ color: "primary.main", fontSize: 20 }} />
                                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "text.primary" }}>
                                    Detail Alokasi JP (Hasil Alokasi Minggu Efektif)
                                </Typography>
                            </Box>
                            <Chip
                                icon={<CheckCircleOutlinedIcon sx={{ fontSize: 14 }} />}
                                label="Otomatis dari Alokasi"
                                size="small"
                                color="success"
                                sx={{ fontSize: "0.68rem", fontWeight: 700, height: 22 }}
                            />
                        </Box>

                        <Divider />

                        {/* List per subject */}
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
                            {subjectJpDetails.map((item) => (
                                <Box
                                    key={item.id}
                                    sx={{
                                        display: "flex",
                                        flexDirection: { xs: "column", sm: "row" },
                                        alignItems: { xs: "flex-start", sm: "center" },
                                        justifyContent: "space-between",
                                        p: 1.25,
                                        borderRadius: 1.5,
                                        backgroundColor: (theme) =>
                                            theme.palette.mode === "dark" ? "grey.800" : "#ffffff",
                                        border: "1px solid #e2e8f0",
                                        gap: 1,
                                    }}
                                >
                                    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                                        <MenuBookIcon sx={{ color: "primary.main", fontSize: 20, mt: 0.3 }} />
                                        <Box>
                                            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.84rem" }}>
                                                {item.name}
                                            </Typography>
                                            {item.code && (
                                                <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.7rem", mr: 1 }}>
                                                    Kode: {item.code}
                                                </Typography>
                                            )}

                                            {/* Kelas yang terdaftar dari hasil alokasi */}
                                            {item.classes.length > 0 && (
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexWrap: "wrap", mt: 0.5 }}>
                                                    <ClassOutlinedIcon sx={{ fontSize: 13, color: "text.secondary" }} />
                                                    <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.7rem", fontWeight: 600 }}>
                                                        Kelas:
                                                    </Typography>
                                                    {item.classes.map((cls) => (
                                                        <Chip
                                                            key={cls}
                                                            label={cls}
                                                            size="small"
                                                            variant="outlined"
                                                            color="primary"
                                                            sx={{ height: 18, fontSize: "0.65rem", fontWeight: 700 }}
                                                        />
                                                    ))}
                                                </Box>
                                            )}
                                        </Box>
                                    </Box>

                                    {/* Non-editable JP Display */}
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, alignSelf: { xs: "flex-end", sm: "center" } }}>
                                        <Chip
                                            label={`${item.jp} JP / Minggu`}
                                            color="primary"
                                            variant="filled"
                                            size="small"
                                            sx={{ fontWeight: 800, fontSize: "0.78rem", height: 26 }}
                                        />
                                    </Box>
                                </Box>
                            ))}
                        </Box>

                        <Divider />

                        {/* Total Summary */}
                        <Box
                            sx={{
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1,
                                pt: 0.5,
                            }}
                        >
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                                    Total JP yang Diambil:
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 800, color: "primary.main", lineHeight: 1.1 }}>
                                    {formatJpLabel(totalJpSelected)}
                                </Typography>
                            </Box>

                            {selectedTeacher && (
                                <Box sx={{ textAlign: "right" }}>
                                    <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                                        Total JP Terakhir Diampu Guru:
                                    </Typography>
                                    <Chip
                                        label={`${teacherCurrentTotalJp} JP + ${totalJpSelected} JP = ${totalAccumulatedJp} JP`}
                                        size="small"
                                        color="primary"
                                        variant="filled"
                                        sx={{ fontWeight: 800, fontSize: "0.74rem" }}
                                    />
                                </Box>
                            )}
                        </Box>
                    </Box>
                )}

                {/* 5. Status */}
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
                            onChange={(event) =>
                                field.onChange(event.target.value === "true")
                            }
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

export default TeachingAssignmentFields;
