import React from "react";
import { BaseDialog, DialogHeader } from "@components/Dialog";
import type { LeaveLetterItem } from "@api/dailyAttendance/model";
import type { ProofDialogData } from "../Detail/DetailLeaveCardDialog";
import { useUpdateLeave } from "./hook/useUpdateLeave";
import UpdateLeaveFormDialog from "./UpdateLeaveFormDialog";
import UpdateLeaveFooterDialog from "./UpdateLeaveFooterDialog";

interface UpdateLeaveCardDialogProps {
    target: LeaveLetterItem | null;
    onClose: () => void;
    onRefresh: () => Promise<void>;
    onPreviewProof?: (data: ProofDialogData) => void;
}

const UpdateLeaveCardDialog: React.FC<UpdateLeaveCardDialogProps> = ({
    target,
    onClose,
    onRefresh,
}) => {
    const form = useUpdateLeave(target, onClose, onRefresh);

    return (
        <BaseDialog isOpen={Boolean(target)} onClose={onClose} maxWidth="md">
            <DialogHeader
                title={`Edit & Kelola Surat Izin — ${target?.student_name || ""}`}
                onClose={onClose}
            />
            {target && (
                <UpdateLeaveFormDialog
                    target={target}
                    letterTypes={form.letterTypes}
                    letterTypeId={form.letterTypeId}
                    onLetterTypeChange={form.setLetterTypeId}
                    startDate={form.startDate}
                    onStartDateChange={form.setStartDate}
                    endDate={form.endDate}
                    onEndDateChange={form.setEndDate}
                    reason={form.reason}
                    onReasonChange={form.setReason}
                    status={form.status}
                    onStatusChange={form.setStatus}
                    rejectionReason={form.rejectionReason}
                    onRejectionReasonChange={form.setRejectionReason}
                    proofFile={form.proofFile}
                    onProofFileChange={form.setProofFile}
                    initialProofUrl={form.initialProofUrl}
                />
            )}
            <UpdateLeaveFooterDialog
                onClose={onClose}
                onSave={form.handleSave}
                saving={form.saving}
                uploadingProof={false}
            />
        </BaseDialog>
    );
};

export default UpdateLeaveCardDialog;
