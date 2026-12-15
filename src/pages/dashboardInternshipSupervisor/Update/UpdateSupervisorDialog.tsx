import React from "react";
import { Button } from "@mui/material";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import type { InternshipSupervisorModel } from "@api/internshipSupervisor/model";
import SupervisorFormFields from "../components/SupervisorFormFields";
import usePembimbingEmployees from "../hook/usePembimbingEmployees";
import useUpdateSupervisor from "./hook/useUpdateSupervisor";

interface UpdateSupervisorDialogProps {
    item: InternshipSupervisorModel | null;
    onClose: () => void;
}

const UpdateSupervisorDialog: React.FC<UpdateSupervisorDialogProps> = ({ item, onClose }) => {
    const { pembimbingEmployees } = usePembimbingEmployees();
    const { form, setForm, submitting, handleUpdate } = useUpdateSupervisor(item, onClose);

    return (
        <BaseDialog isOpen={Boolean(item)} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogHeader
                title="Edit Pembimbing Kerja Praktik"
                description="Identitas IDUKA beserta username/email dan password untuk login Portal PKL."
                onClose={onClose}
            />
            <DialogBody>
                <SupervisorFormFields
                    form={form}
                    setForm={setForm}
                    pembimbingEmployees={pembimbingEmployees}
                    isEdit
                />
            </DialogBody>
            <DialogFooter>
                <Button
                    variant="outlined"
                    onClick={onClose}
                    disabled={submitting}
                    sx={{ textTransform: "none", borderRadius: 2 }}
                >
                    Batal
                </Button>
                <Button
                    variant="contained"
                    onClick={handleUpdate}
                    disabled={submitting}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                >
                    {submitting ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default UpdateSupervisorDialog;
