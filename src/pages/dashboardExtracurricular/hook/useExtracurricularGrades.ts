import { useCallback, useEffect, useState } from "react";
import ExtracurricularService from "@api/extracurricular/service";
import type {
    ExtracurricularPredikat,
    ExtracurricularTpModel,
} from "@api/extracurricular/model";
import { snackbar } from "@utils/snackbar";

const extraService = new ExtracurricularService();

export const useExtracurricularGrades = (extracurricularId: string) => {
    const [tps, setTps] = useState<ExtracurricularTpModel[]>([]);
    const [loadingTps, setLoadingTps] = useState(false);
    const [savingGrades, setSavingGrades] = useState(false);

    const fetchTps = useCallback(() => {
        if (!extracurricularId) {
            setTps([]);
            return;
        }
        setLoadingTps(true);
        extraService.getTps(extracurricularId, {
            onSuccess: (data) => setTps(data),
            onError: () => setTps([]),
            onFullfilled: () => setLoadingTps(false),
        });
    }, [extracurricularId]);

    useEffect(() => {
        fetchTps();
    }, [fetchTps]);

    const addTp = async (deskripsiTp: string, onDone?: () => void) => {
        if (!extracurricularId || !deskripsiTp.trim()) return;
        await extraService.createTp(extracurricularId, deskripsiTp.trim(), {
            onSuccess: () => {
                snackbar.success("Tujuan pembelajaran berhasil ditambahkan.");
                fetchTps();
                onDone?.();
            },
            onError: (err) => snackbar.error(err.message || "Gagal menambah TP"),
        });
    };

    const updateTp = async (tpId: string, deskripsiTp: string, onDone?: () => void) => {
        if (!extracurricularId || !deskripsiTp.trim()) return;
        await extraService.updateTp(extracurricularId, tpId, deskripsiTp.trim(), {
            onSuccess: () => {
                snackbar.success("Tujuan pembelajaran berhasil diperbarui.");
                fetchTps();
                onDone?.();
            },
            onError: (err) => snackbar.error(err.message || "Gagal memperbarui TP"),
        });
    };

    const deleteTp = async (tpId: string) => {
        if (!extracurricularId) return;
        await extraService.deleteTp(extracurricularId, tpId, {
            onSuccess: () => {
                snackbar.success("Tujuan pembelajaran berhasil dihapus.");
                fetchTps();
            },
            onError: (err) => snackbar.error(err.message || "Gagal menghapus TP"),
        });
    };

    const saveBulkGrades = async (
        grades: Array<{
            id_participant: string;
            id_tp: string;
            predikat: ExtracurricularPredikat;
        }>,
        onDone?: () => void
    ) => {
        if (!extracurricularId || grades.length === 0) return;
        setSavingGrades(true);
        await extraService.saveBulkGrades(extracurricularId, grades, {
            onSuccess: (res) => {
                snackbar.success(`Berhasil menyimpan ${res.saved} nilai deskripsi peserta.`);
                onDone?.();
            },
            onError: (err) => snackbar.error(err.message || "Gagal menyimpan nilai"),
            onFullfilled: () => setSavingGrades(false),
        });
    };

    return {
        tps,
        loadingTps,
        savingGrades,
        refetchTps: fetchTps,
        addTp,
        updateTp,
        deleteTp,
        saveBulkGrades,
    };
};
