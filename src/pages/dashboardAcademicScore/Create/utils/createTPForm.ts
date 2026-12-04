import type { CreateLearningObjectiveRequest } from "@api/learningObjective/model";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

export const CreateTPDefaultValues: CreateLearningObjectiveRequest = {
  name: "",
  category: "FORMATIF",
  lingkup_materi: "",
  id_mapel: "",
  id_class: "",
  id_school_information: "",
  has_sub_assessment: false,
  is_optional: false,
  status: true,
  sub_objectives: [],
};

export const TPFormSchema = z
  .object({
    name: z.string().min(2, { message: "Nama Tujuan Pembelajaran minimal 2 karakter" }),
    category: z.enum(["FORMATIF", "SUMATIF_LM", "SUMATIF_AS"]).default("FORMATIF"),
    lingkup_materi: z.string().optional(),
    id_mapel: z.string().min(1, { message: "Mata Pelajaran wajib dipilih" }),
    id_class: z.string().optional(),
    id_school_information: z.string().min(1, { message: "Periode / Tahun Ajaran wajib dipilih" }),
    has_sub_assessment: z.boolean().default(false),
    is_optional: z.boolean().default(false),
    status: z.boolean().default(true),
    sub_objectives: z
      .array(
        z.object({
          id: z.string().optional(),
          name: z.string().min(1, { message: "Nama Sub-TP tidak boleh kosong" }),
          is_optional: z.boolean().optional(),
          status: z.boolean().optional(),
        })
      )
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (val.has_sub_assessment && (!val.sub_objectives || val.sub_objectives.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["sub_objectives"],
        message: "Minimal 1 Sub Tujuan Pembelajaran harus ditambahkan jika Sub Penilaian aktif",
      });
    }
  });

export const CreateTPValidations = zodResolver(TPFormSchema);

export const formatTPPayload = (
  payload: CreateLearningObjectiveRequest
): CreateLearningObjectiveRequest => {
  return {
    ...payload,
    lingkup_materi: payload.lingkup_materi?.trim() || undefined,
    id_class: payload.id_class?.trim() || undefined,
    sub_objectives: payload.has_sub_assessment
      ? (payload.sub_objectives || [])
          .filter((s) => s.name && s.name.trim() !== "")
          .map((s) => ({
            id: s.id,
            name: s.name.trim(),
            status: s.status ?? true,
          }))
      : [],
  };
};
