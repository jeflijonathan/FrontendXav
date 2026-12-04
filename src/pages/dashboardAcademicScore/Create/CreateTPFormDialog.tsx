import { DialogBody } from "@components/Dialog";
import {
  TextField,
  MenuItem,
  FormControlLabel,
  Switch,
  Button,
  IconButton,
  Typography,
  Box,
  Alert,
} from "@mui/material";
import { Add, DeleteOutlined } from "@mui/icons-material";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import type { CreateLearningObjectiveRequest } from "@api/learningObjective/model";
import useDashboardAcademicScoreStore from "../store";

const CreateTPFormDialog = () => {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext<CreateLearningObjectiveRequest>();
  const { state } = useDashboardAcademicScoreStore();
  const ctx = state.teachingContext;

  const hasSubAssessment = watch("has_sub_assessment");
  const selectedMapel = watch("id_mapel");
  const selectedPeriodId = watch("id_school_information");

  const activePeriodText = (() => {
    const found = (ctx?.school_informations || []).find(
      (si) => si.id_school_information === selectedPeriodId
    );
    return found?.periode || found?.name_school || "-";
  })();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "sub_objectives",
  });

  // Kelas hanya sesuai jadwal guru untuk mapel terpilih
  const availableClasses = (() => {
    if (!ctx) return [];
    if (!selectedMapel) return ctx.classes || [];
    const linkedIds = new Set(
      (ctx.subject_class_links || [])
        .filter((l) => l.id_subject === selectedMapel)
        .map((l) => l.id_class)
    );
    if (linkedIds.size === 0) return ctx.classes || [];
    return (ctx.classes || []).filter((c) => linkedIds.has(c.id_class));
  })();

  return (
    <DialogBody>
      <div className="space-y-4">
        {errors.root?.serverError?.message && (
          <Alert severity="error">{errors.root.serverError.message}</Alert>
        )}

        {/* Periode otomatis terpilih & ditampilkan sebagai teks */}
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700">
          <Typography variant="caption" color="text.secondary">
            Periode Mengajar
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {activePeriodText}
          </Typography>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Controller
            name="id_mapel"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label="Mata Pelajaran *"
                fullWidth
                size="small"
                error={!!errors.id_mapel}
                helperText={errors.id_mapel?.message}
              >
                {(ctx?.subjects || []).map((s) => (
                  <MenuItem key={s.id_subject} value={s.id_subject}>
                    {s.code_subject ? `[${s.code_subject}] ` : ""}
                    {s.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name="id_class"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                value={field.value || ""}
                select
                label="Kelas (Sesuai Jadwal)"
                fullWidth
                size="small"
                error={!!errors.id_class}
                helperText={errors.id_class?.message}
              >
                <MenuItem value="">Semua Kelas yang Diampu</MenuItem>
                {availableClasses.map((c) => (
                  <MenuItem key={c.id_class} value={c.id_class}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </div>

        <Controller
          name="lingkup_materi"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              value={field.value || ""}
              label="Lingkup Materi"
              placeholder="Contoh: Lingkup Materi 1"
              fullWidth
              size="small"
              error={!!errors.lingkup_materi}
              helperText={errors.lingkup_materi?.message}
            />
          )}
        />

        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Nama Tujuan Pembelajaran (TP) *"
              placeholder="Contoh: TP 1 - Memahami konsep dasar"
              fullWidth
              size="small"
              error={!!errors.name}
              helperText={errors.name?.message}
            />
          )}
        />

        <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700">
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Gunakan Sub Penilaian (Sub-TP)
          </Typography>
          <Controller
            name="has_sub_assessment"
            control={control}
            render={({ field }) => (
              <Switch
                checked={!!field.value}
                onChange={(e) => {
                  const checked = e.target.checked;
                  field.onChange(checked);
                  if (checked && fields.length === 0) {
                    append({ name: "", status: true });
                  }
                }}
                color="primary"
              />
            )}
          />
        </div>

        {hasSubAssessment && (
          <Box className="space-y-2.5 p-3 rounded-xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/40 dark:bg-blue-950/20">
            <div className="flex items-center justify-between">
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                Daftar Sub-TP ({fields.length})
              </Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Add />}
                onClick={() => append({ name: "", status: true })}
                sx={{ textTransform: "none", borderRadius: "8px" }}
              >
                Tambah Sub-TP
              </Button>
            </div>

            {errors.sub_objectives?.message && (
              <Typography variant="caption" color="error">
                {errors.sub_objectives.message}
              </Typography>
            )}

            <div className="space-y-2">
              {fields.map((item, idx) => (
                <div key={item.id} className="flex items-start gap-2">
                  <Controller
                    name={`sub_objectives.${idx}.name`}
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        fullWidth
                        placeholder={`Sub-TP ${idx + 1}`}
                        error={!!errors.sub_objectives?.[idx]?.name}
                        helperText={errors.sub_objectives?.[idx]?.name?.message}
                      />
                    )}
                  />
                  <IconButton
                    color="error"
                    size="small"
                    onClick={() => remove(idx)}
                    disabled={fields.length <= 1}
                    sx={{ mt: 0.5 }}
                  >
                    <DeleteOutlined fontSize="small" />
                  </IconButton>
                </div>
              ))}
            </div>
          </Box>
        )}

        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={
                <Switch
                  checked={!!field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                  color="success"
                />
              }
              label="Aktif (tampilkan di kolom matrix)"
            />
          )}
        />
      </div>
    </DialogBody>
  );
};

export default CreateTPFormDialog;
