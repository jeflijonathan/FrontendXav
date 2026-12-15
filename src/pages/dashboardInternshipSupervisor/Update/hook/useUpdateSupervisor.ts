import { useEffect, useMemo, useState } from "react";
import InternshipSupervisorService from "@api/internshipSupervisor/service";
import type { InternshipSupervisorModel } from "@api/internshipSupervisor/model";
import { snackbar } from "@utils/snackbar";
import useSupervisorList from "../../List/hook/useSupervisorList";
import {
    buildUpdateSupervisorPayload,
    EMPTY_SUPERVISOR_FORM,
    mapSupervisorToFormState,
    type SupervisorFormState,
    validateSupervisorForm,
} from "../../utils/supervisorForm";

const useUpdateSupervisor = (
    item: InternshipSupervisorModel | null,
    onClose: () => void
) => {
    const service = useMemo(() => new InternshipSupervisorService(), []);
    const { fetchSupervisorList, pagination, searchValue } = useSupervisorList();

    const [form, setForm] = useState<SupervisorFormState>(EMPTY_SUPERVISOR_FORM);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (item) {
            setForm(mapSupervisorToFormState(item));
        }
    }, [item]);

    const handleUpdate = async () => {
        if (!item) return;
        const validationError = validateSupervisorForm(form, true);
        if (validationError) {
            snackbar.error(validationError);
            return;
        }

        setSubmitting(true);
        await service.update(item.id, buildUpdateSupervisorPayload(form), {
            onSuccess: () => {
                snackbar.success("Data pembimbing kerja praktik berhasil diperbarui.");
                onClose();
                fetchSupervisorList(pagination.page, searchValue);
            },
            onError: (err) => snackbar.error(err.message || "Gagal memperbarui data"),
            onFullfilled: () => setSubmitting(false),
        });
    };

    return {
        form,
        setForm,
        submitting,
        handleUpdate,
    };
};

export default useUpdateSupervisor;
