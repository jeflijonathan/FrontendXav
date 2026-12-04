import { useEffect } from "react";
import { BaseDialog, DialogHeader } from "@components/Dialog";
import { FormProvider } from "react-hook-form";
import useCreateTPForm from "./hook/useCreateTPForm";
import CreateTPFormDialog from "./CreateTPFormDialog";
import CreateTPFooterDialog from "./CreateTPFooterDialog";
import useDashboardAcademicScoreStore from "../store";

const CreateTPCardDialog = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { createTPForm } = useCreateTPForm();
  const { state } = useDashboardAcademicScoreStore();

  useEffect(() => {
    if (isOpen) {
      createTPForm.reset({
        name: "",
        category: (state.filters.category as any) || "FORMATIF",
        lingkup_materi: "",
        id_mapel: state.filters.id_mapel || state.teachingContext?.subjects?.[0]?.id_subject || "",
        id_class: state.filters.id_class || "",
        id_school_information:
          state.filters.id_school_information ||
          state.teachingContext?.active_school_information_id ||
          "",
        has_sub_assessment: false,
        status: true,
        sub_objectives: [],
      });
    }
  }, [isOpen]);

  return (
    <FormProvider {...createTPForm}>
      <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="md">
        <DialogHeader title="Tambah Tujuan Pembelajaran (TP)" onClose={onClose} />
        <CreateTPFormDialog />
        <CreateTPFooterDialog onClose={onClose} />
      </BaseDialog>
    </FormProvider>
  );
};

export default CreateTPCardDialog;
