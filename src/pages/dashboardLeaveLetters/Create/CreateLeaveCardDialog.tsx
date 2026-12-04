import React from "react";
import { BaseDialog, DialogHeader } from "@components/Dialog";
import { useCreateLeave } from "./hook/useCreateLeave";
import CreateLeaveFormDialog from "./CreateLeaveFormDialog";
import CreateLeaveFooterDialog from "./CreateLeaveFooterDialog";

interface CreateLeaveCardDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onRefresh: () => Promise<void>;
}

const CreateLeaveCardDialog: React.FC<CreateLeaveCardDialogProps> = ({
    isOpen,
    onClose,
    onRefresh,
}) => {
    const form = useCreateLeave(isOpen, onClose, onRefresh);

    return (
        <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="md">
            <DialogHeader title="Ajukan Surat Izin Siswa" onClose={onClose} />
            <CreateLeaveFormDialog
                context={form.context}
                letterTypes={form.letterTypes}
                classStudents={form.classStudents}
                classId={form.classId}
                onClassChange={form.setClassId}
                studentId={form.studentId}
                onStudentChange={form.setStudentId}
                letterTypeId={form.letterTypeId}
                onLetterTypeChange={form.setLetterTypeId}
                startDate={form.startDate}
                onStartDateChange={form.setStartDate}
                endDate={form.endDate}
                onEndDateChange={form.setEndDate}
                reason={form.reason}
                onReasonChange={form.setReason}
                proofFile={form.proofFile}
                onProofFileChange={form.setProofFile}
            />
            <CreateLeaveFooterDialog
                onClose={onClose}
                onSubmit={form.handleSubmit}
                submitting={form.submitting}
                uploadingProof={false}
            />
        </BaseDialog>
    );
};

export default CreateLeaveCardDialog;
