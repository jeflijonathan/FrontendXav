import React, { useEffect, useState } from "react";
import { Button, TextField, Typography } from "@mui/material";
import { BaseDialog, DialogHeader, DialogBody, DialogFooter } from "@components/Dialog";
import type { LeaveLetterItem } from "@api/dailyAttendance/model";

interface RejectLeaveCardDialogProps {
    target: LeaveLetterItem | null;
    onClose: () => void;
    onConfirmReject: (idLeaveLetter: string, rejectionReason?: string) => Promise<void>;
    submitting: boolean;
}

const RejectLeaveCardDialog: React.FC<RejectLeaveCardDialogProps> = ({
    target,
    onClose,
    onConfirmReject,
    submitting,
}) => {
    const [reason, setReason] = useState("");

    useEffect(() => {
        if (target) {
            setReason(target.rejection_reason || "");
        }
    }, [target]);

    const handleSubmit = async () => {
        if (!target) return;
        await onConfirmReject(target.id_leave_letter, reason || undefined);
        onClose();
    };

    return (
        <BaseDialog isOpen={Boolean(target)} onClose={onClose} maxWidth="xs">
            <DialogHeader title="Tolak Surat Izin" onClose={onClose} />
            <DialogBody>
                <Typography variant="body2" sx={{ mb: 1.5 }}>
                    Tolak pengajuan surat izin <strong>{target?.student_name}</strong>?
                </Typography>
                <TextField
                    fullWidth
                    multiline
                    rows={3}
                    size="small"
                    label="Alasan Penolakan (opsional)"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                />
            </DialogBody>
            <DialogFooter>
                <Button onClick={onClose} sx={{ textTransform: "none" }}>
                    Batal
                </Button>
                <Button
                    color="error"
                    variant="contained"
                    disableElevation
                    disabled={submitting}
                    onClick={handleSubmit}
                    sx={{ borderRadius: "8px", textTransform: "none", px: 3 }}
                >
                    Tolak Surat
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default RejectLeaveCardDialog;
