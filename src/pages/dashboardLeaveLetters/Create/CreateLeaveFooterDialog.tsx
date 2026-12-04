import React from "react";
import { Button } from "@mui/material";
import { DialogFooter } from "@components/Dialog";

interface CreateLeaveFooterDialogProps {
    onClose: () => void;
    onSubmit: () => void;
    submitting: boolean;
    uploadingProof: boolean;
}

const CreateLeaveFooterDialog: React.FC<CreateLeaveFooterDialogProps> = ({
    onClose,
    onSubmit,
    submitting,
    uploadingProof,
}) => {
    return (
        <DialogFooter>
            <Button onClick={onClose} sx={{ textTransform: "none" }}>
                Batal
            </Button>
            <Button
                variant="contained"
                disableElevation
                disabled={submitting || uploadingProof}
                onClick={onSubmit}
                sx={{ borderRadius: "8px", textTransform: "none", px: 3 }}
            >
                {submitting ? "Mengirim..." : "Kirim Surat Izin"}
            </Button>
        </DialogFooter>
    );
};

export default CreateLeaveFooterDialog;
