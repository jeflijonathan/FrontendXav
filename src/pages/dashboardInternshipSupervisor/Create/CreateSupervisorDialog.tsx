import React from "react";
import { Button } from "@mui/material";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import SupervisorFormFields from "../components/SupervisorFormFields";
import usePembimbingEmployees from "../hook/usePembimbingEmployees";
import useCreateSupervisor from "./hook/useCreateSupervisor";

interface CreateSupervisorDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

const CreateSupervisorDialog: React.FC<CreateSupervisorDialogProps> = ({ isOpen, onClose }) => {
    const { pembimbingEmployees } = usePembimbingEmployees();
    const { form, setForm, submitting, resetForm, handleCreate } = useCreateSupervisor(onClose);

    const handleClose = () => {
        resetForm();
        onClose();
    };

    return (
        <BaseDialog isOpen={isOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogHeader
                title="Tambah Pembimbing Kerja Praktik"
                description="Identitas IDUKA beserta username/email dan password untuk login Portal PKL."
                onClose={handleClose}
            />
            <DialogBody>
                <SupervisorFormFields
                    form={form}
                    setForm={setForm}
                    pembimbingEmployees={pembimbingEmployees}
                />
            </DialogBody>
            <DialogFooter>
                <Button
                    variant="outlined"
                    onClick={handleClose}
                    disabled={submitting}
                    sx={{ textTransform: "none", borderRadius: 2 }}
                >
                    Batal
                </Button>
                <Button
                    variant="contained"
                    onClick={handleCreate}
                    disabled={submitting}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
                >
                    {submitting ? "Menyimpan..." : "Simpan"}
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default CreateSupervisorDialog;
