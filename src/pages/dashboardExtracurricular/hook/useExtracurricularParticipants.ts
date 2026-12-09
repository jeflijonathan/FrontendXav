import { useCallback, useEffect, useState } from "react";
import ExtracurricularService from "@api/extracurricular/service";
import type { ExtracurricularParticipantModel } from "@api/extracurricular/model";
import { snackbar } from "@utils/snackbar";

const extraService = new ExtracurricularService();

export const useExtracurricularParticipants = (extracurricularId: string) => {
    const [participants, setParticipants] = useState<ExtracurricularParticipantModel[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchParticipants = useCallback(() => {
        if (!extracurricularId) {
            setParticipants([]);
            return;
        }
        setLoading(true);
        extraService.getParticipants(extracurricularId, {
            onSuccess: (data) => setParticipants(data),
            onError: (err) => snackbar.error(err.message || "Gagal memuat peserta"),
            onFullfilled: () => setLoading(false),
        });
    }, [extracurricularId]);

    useEffect(() => {
        fetchParticipants();
    }, [fetchParticipants]);

    const addStudents = async (studentIds: string[], onDone: () => void) => {
        if (!extracurricularId || studentIds.length === 0) return;
        await extraService.addParticipants(extracurricularId, studentIds, {
            onSuccess: (res) => {
                snackbar.success(`${res.added} siswa berhasil ditambahkan.`);
                fetchParticipants();
                onDone();
            },
            onError: (err) => snackbar.error(err.message || "Gagal menambahkan siswa"),
        });
    };

    const removeStudent = async (participantId: string) => {
        if (!extracurricularId) return;
        await extraService.removeParticipant(extracurricularId, participantId, {
            onSuccess: () => {
                snackbar.success("Peserta berhasil dikeluarkan.");
                fetchParticipants();
            },
            onError: (err) => snackbar.error(err.message || "Gagal mengeluarkan peserta"),
        });
    };

    return {
        participants,
        loading,
        refetch: fetchParticipants,
        addStudents,
        removeStudent,
    };
};
