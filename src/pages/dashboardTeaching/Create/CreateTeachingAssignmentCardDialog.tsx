import { useEffect } from "react";
import { BaseDialog, DialogHeader } from "@components/Dialog";
import { FormProvider } from "react-hook-form";
import useDashboardTeachingStore, { type TeachingAssignmentPreset } from "../store";
import useCreateTeachingAssignmentForm from "./hook/useCreateTeachingAssignmentForm";
import TeachingAssignmentFields from "../Form/TeachingAssignmentFields";
import CreateTeachingAssignmentFooterDialog from "./CreateTeachingAssignmentFooterDialog";
import { resolveFilterPeriodId } from "../List/utils/teachingHelper";

const CreateTeachingAssignmentCardDialog = ({
    isOpen,
    onClose,
    preset,
}: {
    isOpen: boolean;
    onClose: () => void;
    preset?: TeachingAssignmentPreset;
}) => {
    const { state } = useDashboardTeachingStore();
    const { createTeachingForm } = useCreateTeachingAssignmentForm(preset);

    useEffect(() => {
        if (!isOpen) return;
        const activePeriod =
            state.schoolInformations.find((school) => school.status) ||
            state.schoolInformations[0];
        const targetPeriod =
            preset?.id_school_information ||
            resolveFilterPeriodId(state.filters.periode, state.schoolInformations) ||
            activePeriod?.id_school_information ||
            "";
        if (targetPeriod) {
            createTeachingForm.setValue("id_school_information", targetPeriod, {
                shouldValidate: true,
            });
        }
    }, [isOpen, preset?.id_school_information, state.filters.periode, state.schoolInformations, createTeachingForm]);

    const handleClose = () => {
        createTeachingForm.reset();
        onClose();
    };

    return (
        <FormProvider {...createTeachingForm}>
            <BaseDialog isOpen={isOpen} onClose={handleClose} maxWidth="sm">
                <DialogHeader title="Tambah Penugasan Pengajar" onClose={handleClose} />
                <TeachingAssignmentFields />
                <CreateTeachingAssignmentFooterDialog onClose={handleClose} />
            </BaseDialog>
        </FormProvider>
    );
};

export default CreateTeachingAssignmentCardDialog;
