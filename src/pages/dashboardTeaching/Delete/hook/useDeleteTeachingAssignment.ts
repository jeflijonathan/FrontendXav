import TeachingService from "@api/teaching/service";
import useDashboardTeachingStore from "../../store";
import type { TeachingRowSeed } from "../../store";
import useTeachingList from "../../List/hook/useTeachingList";
import { filterTeachingMapper } from "../../List/utils/FilterTeachingMapper";
import {
    classLabel,
    periodLabel,
    subjectLabel,
} from "../../List/utils/teachingHelper";
import { snackbar } from "@utils/snackbar";

const useDeleteTeachingAssignment = () => {
    const { setState } = useDashboardTeachingStore();
    const { fetchTeachingList } = useTeachingList();
    const service = new TeachingService();

    const handleDelete = async (seed: TeachingRowSeed, onSuccess?: () => void) => {
        const idClassRoom = seed.placement.id_class_room;
        if (!idClassRoom) {
            snackbar.error("Penugasan ini tidak memiliki ID kelas.");
            return;
        }

        const confirmed = window.confirm(
            `Hapus penugasan ${subjectLabel(seed.subject)} di ${classLabel(
                seed.placement
            )} periode ${periodLabel(seed.placement)}?`
        );
        if (!confirmed) return;

        setState((prev) => ({ ...prev, isSubmitting: true }));

        await service.delete(idClassRoom, {
            onSuccess: () => {
                setState((prev) => ({ ...prev, isSubmitting: false }));
                snackbar.success("Penugasan pengajar berhasil dihapus");
                const latestState = useDashboardTeachingStore.getState().state;
                fetchTeachingList(filterTeachingMapper(latestState));
                if (onSuccess) onSuccess();
            },
            onError: (err) => {
                setState((prev) => ({ ...prev, isSubmitting: false }));
                snackbar.error(err.message || "Gagal menghapus penugasan");
            },
        });
    };

    const handleDeleteSubject = async (
        teacher: TeachingRowSeed["teacher"],
        subject: TeachingRowSeed["subject"],
        onSuccess?: () => void
    ) => {
        const classRooms = (subject.classes || []).filter((c) => Boolean(c.id_class_room));
        if (classRooms.length === 0) {
            snackbar.error("Penugasan ini tidak memiliki ID kelas.");
            return;
        }
        if (classRooms.length === 1) {
            await handleDelete({ teacher, subject, placement: classRooms[0] }, onSuccess);
            return;
        }

        const confirmed = window.confirm(
            `Hapus semua penugasan ${subjectLabel(subject)} (${classRooms.length} kelas) dari guru ini?`
        );
        if (!confirmed) return;

        setState((prev) => ({ ...prev, isSubmitting: true }));
        try {
            for (const c of classRooms) {
                await new Promise<void>((resolve, reject) => {
                    service.delete(c.id_class_room!, {
                        onSuccess: () => resolve(),
                        onError: (err) => reject(new Error(err.message || "Gagal menghapus penugasan")),
                    });
                });
            }
            setState((prev) => ({ ...prev, isSubmitting: false }));
            snackbar.success(`Semua penugasan ${subjectLabel(subject)} berhasil dihapus`);
            const latestState = useDashboardTeachingStore.getState().state;
            fetchTeachingList(filterTeachingMapper(latestState));
            if (onSuccess) onSuccess();
        } catch (err: any) {
            setState((prev) => ({ ...prev, isSubmitting: false }));
            snackbar.error(err?.message || "Gagal menghapus penugasan");
        }
    };

    return { handleDelete, handleDeleteSubject };
};

export default useDeleteTeachingAssignment;
