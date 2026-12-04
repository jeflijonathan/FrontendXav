import React from "react";
import { Button } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { BaseDialog, DialogHeader, DialogBody, DialogFooter } from "@components/Dialog";
import DetailLeaveContentDialog, { type ProofDialogData } from "./DetailLeaveContentDialog";
import { resolveProofUrl } from "../List/utils/leaveLetterHelper";

export type { ProofDialogData };

interface DetailLeaveCardDialogProps {
    open: boolean;
    onClose: () => void;
    data: ProofDialogData | null;
}

const DetailLeaveCardDialog: React.FC<DetailLeaveCardDialogProps> = ({
    open,
    onClose,
    data,
}) => {
    const resolvedUrl = resolveProofUrl(data?.proofFileUrl);

    return (
        <BaseDialog isOpen={open} onClose={onClose} maxWidth="md">
            <DialogHeader
                title={`Detail & Bukti Surat Izin — ${data?.studentName || "-"}`}
                onClose={onClose}
            />
            <DialogBody>
                {data && <DetailLeaveContentDialog data={data} />}
            </DialogBody>
            <DialogFooter>
                {resolvedUrl && (
                    <Button
                        component="a"
                        href={resolvedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        startIcon={<OpenInNewIcon />}
                        sx={{ textTransform: "none" }}
                    >
                        Buka di Tab Baru
                    </Button>
                )}
                <Button
                    onClick={onClose}
                    variant="contained"
                    disableElevation
                    sx={{ borderRadius: "8px", textTransform: "none", px: 3 }}
                >
                    Tutup
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default DetailLeaveCardDialog;
