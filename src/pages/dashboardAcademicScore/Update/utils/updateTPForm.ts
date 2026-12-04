import type { UpdateLearningObjectiveRequest } from "@api/learningObjective/model";
import { zodResolver } from "@hookform/resolvers/zod";
import { TPFormSchema } from "../../Create/utils/createTPForm";

export const UpdateTPValidations = zodResolver(TPFormSchema);

export const formatUpdateTPPayload = (
  payload: UpdateLearningObjectiveRequest
): UpdateLearningObjectiveRequest => {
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
