import { useEffect } from "react";
import { BaseDialog, DialogHeader } from "@components/Dialog";
import { FormProvider, type UseFormReturn } from "react-hook-form";
import type { UpdateLearningObjectiveRequest } from "@api/learningObjective/model";
import useUpdateTPForm from "./hook/useUpdateTPForm";
import useUpdateTP from "./hook/useUpdateTP";
import UpdateTPFormDialog from "./UpdateTPFormDialog";
import UpdateTPFooterDialog from "./UpdateTPFooterDialog";
import useDashboardAcademicScoreStore from "../store";

const UpdateTPCardDialog = ({
  id,
  isOpen,
  onClose,
}: {
  id: string;
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { updateTPForm } = useUpdateTPForm();
  return (
    <FormProvider {...updateTPForm}>
      <UpdateTPCardDialogContent
        id={id}
        isOpen={isOpen}
        onClose={onClose}
        form={updateTPForm}
      />
    </FormProvider>
  );
};

const UpdateTPCardDialogContent = ({
  id,
  isOpen,
  onClose,
  form,
}: {
  id: string;
  isOpen: boolean;
  onClose: () => void;
  form: UseFormReturn<UpdateLearningObjectiveRequest>;
}) => {
  const { fetchDetail } = useUpdateTP();
  const { state } = useDashboardAcademicScoreStore();
  const d = state.updateDetails;

  useEffect(() => {
    if (isOpen && id) {
      fetchDetail(id);
    }
  }, [isOpen, id]);

  useEffect(() => {
    if (!d || d.id !== id) return;
    form.reset({
      name: d.name || "",
      category: d.category || "FORMATIF",
      lingkup_materi: d.lingkup_materi || "",
      id_mapel: d.id_mapel || "",
      id_class: d.id_class || "",
      id_school_information: d.id_school_information || "",
      has_sub_assessment: !!d.has_sub_assessment,
      status: d.status ?? true,
      sub_objectives: (d.sub_objectives || []).map((s) => ({
        id: s.id,
        name: s.name,
        status: s.status ?? true,
      })),
    });
  }, [d?.id, d?.updated_at]);

  return (
    <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="md">
      <DialogHeader title="Edit Tujuan Pembelajaran (TP)" onClose={onClose} />
      <UpdateTPFormDialog />
      <UpdateTPFooterDialog id={id} onClose={onClose} />
    </BaseDialog>
  );
};

export default UpdateTPCardDialog;
