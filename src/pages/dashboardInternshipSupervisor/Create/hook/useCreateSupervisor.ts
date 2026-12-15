import { useMemo, useState } from "react";
import InternshipSupervisorService from "@api/internshipSupervisor/service";
import { snackbar } from "@utils/snackbar";
import useSupervisorList from "../../List/hook/useSupervisorList";
import {
    buildCreateSupervisorPayload,
    EMPTY_SUPERVISOR_FORM,
    type SupervisorFormState,
    validateSupervisorForm,
} from "../../utils/supervisorForm";

const useCreateSupervisor = (onClose: () => void) => {
    const service = useMemo(() => new InternshipSupervisorService(), []);
    const { fetchSupervisorList, searchValue, handleChangePage } = useSupervisorList();

    const [form, setForm] = useState<SupervisorFormState>(EMPTY_SUPERVISOR_FORM);
    const [submitting, setSubmitting] = useState(false);

    const resetForm = () => setForm(EMPTY_SUPERVISOR_FORM);

    const handleCreate = async () => {
        const validationError = validateSupervisorForm(form, false);
        if (validationError) {
            snackbar.error(validationError);
            return;
        }

        setSubmitting(true);
        await service.create(buildCreateSupervisorPayload(form), {
            onSuccess: () => {
                snackbar.success("Akun pembimbing kerja praktik berhasil ditambahkan.");
                resetForm();
                onClose();
                handleChangePage(1);
                fetchSupervisorList(1, searchValue);
            },
            onError: (err) => snackbar.error(err.message || "Gagal menambahkan data"),
            onFullfilled: () => setSubmitting(false),
        });
    };

    return {
        form,
        setForm,
        submitting,
        resetForm,
        handleCreate,
    };
};

export default useCreateSupervisor;
