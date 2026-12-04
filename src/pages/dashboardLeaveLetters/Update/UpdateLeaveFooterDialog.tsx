import React from "react";
import { Button } from "@mui/material";
import { DialogFooter } from "@components/Dialog";

interface UpdateLeaveFooterDialogProps {
    onClose: () => void;
    onSave: () => void;
    saving: boolean;
    uploadingProof: boolean;
}

const UpdateLeaveFooterDialog: React.FC<UpdateLeaveFooterDialogProps> = ({
    onClose,
    onSave,
    saving,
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
                disabled={saving || uploadingProof}
                onClick={onSave}
                sx={{ borderRadius: "8px", textTransform: "none", px: 3 }}
            >
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
        </DialogFooter>
    );
};

export default UpdateLeaveFooterDialog;
