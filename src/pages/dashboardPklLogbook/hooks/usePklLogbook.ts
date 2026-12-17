import { useCallback, useEffect, useMemo, useState } from "react";
import useAuthStore from "../../../common/store/useAuthStore";
import InternshipSupervisorService from "@api/internshipSupervisor/service";
import type {
    InternshipLogbookListResponse,
    InternshipRegistrationModel,
} from "@api/internshipSupervisor/model";
import { snackbar } from "@utils/snackbar";

export interface VerifyModalState {
    action: "checkin" | "checkout";
    entryDate: string;
    description: string;
}

export function usePklLogbook() {
    const service = useMemo(() => new InternshipSupervisorService(), []);
    const { activeRole, user } = useAuthStore();

    const currentRole = useMemo(() => {
        const fromStore = activeRole || user?.roles?.[0]?.name || "";
        if (fromStore) return String(fromStore).toLowerCase();
        try {
            const raw = localStorage.getItem("user_data");
            const parsed = raw ? JSON.parse(raw) : {};
            return String(parsed?.role || localStorage.getItem("user_role") || "").toLowerCase();
        } catch {
            return "";
        }
    }, [activeRole, user]);

    const isStudent = currentRole === "siswa" || currentRole === "student";
    const canEditLocation = !isStudent;

    const [registrations, setRegistrations] = useState<InternshipRegistrationModel[]>([]);
    const [selectedRegId, setSelectedRegId] = useState<string>("");
    const [logbookData, setLogbookData] = useState<InternshipLogbookListResponse | null>(null);
    const [loadingRegs, setLoadingRegs] = useState(true);
    const [loadingLogs, setLoadingLogs] = useState(false);
    const [savingEntry, setSavingEntry] = useState(false);
    const [verifyModal, setVerifyModal] = useState<VerifyModalState | null>(null);

    const loadLogbooks = useCallback(
        async (regId: string) => {
            if (!regId) return;
            setLoadingLogs(true);
            try {
                const res = await service.getLogbooks(regId);
                setLogbookData(res);
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal memuat logbook harian PKL."
                );
            } finally {
                setLoadingLogs(false);
            }
        },
        [service]
    );

    useEffect(() => {
        let active = true;
        const init = async () => {
            setLoadingRegs(true);
            try {
                const regs = await service.getAccessibleRegistrations();
                if (!active) return;
                setRegistrations(regs);
                if (regs.length > 0) {
                    setSelectedRegId(regs[0].id);
                    await loadLogbooks(regs[0].id);
                }
            } catch (err: any) {
                if (!active) return;
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal memuat data peserta PKL."
                );
            } finally {
                if (active) setLoadingRegs(false);
            }
        };
        init();
        return () => {
            active = false;
        };
    }, [service, loadLogbooks]);

    const handleRegChange = useCallback(
        (regId: string) => {
            setSelectedRegId(regId);
            loadLogbooks(regId);
        },
        [loadLogbooks]
    );

    const handleSaveLocation = useCallback(
        async (payload: {
            id_internship_supervisor: string;
            latitude: number;
            longitude: number;
            radius_meters: number;
        }) => {
            try {
                await service.updateWorkplaceLocation(payload);
                snackbar.success("Koordinat & radius lokasi kerja berhasil diperbarui.");
                if (selectedRegId) await loadLogbooks(selectedRegId);
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal menyimpan lokasi kerja."
                );
            }
        },
        [selectedRegId, service, loadLogbooks]
    );

    const handleSaveHoliday = useCallback(
        async (entryDate: string) => {
            if (!selectedRegId) return;
            setSavingEntry(true);
            try {
                const res = await service.createLogbookEntry({
                    id_registration: selectedRegId,
                    entry_date: entryDate,
                    attendance_status: "Libur",
                });
                setLogbookData(res);
                snackbar.success(`Entri Libur tanggal ${entryDate} berhasil disimpan.`);
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal menyimpan entri Libur."
                );
            } finally {
                setSavingEntry(false);
            }
        },
        [selectedRegId, service]
    );

    const handleSaveWorkEntry = useCallback(
        async (entryDate: string, description: string) => {
            if (!selectedRegId) return;
            setSavingEntry(true);
            try {
                const res = await service.createLogbookEntry({
                    id_registration: selectedRegId,
                    entry_date: entryDate,
                    attendance_status: "Kerja",
                    activity_description: description,
                });
                setLogbookData(res);
                snackbar.success(`Entri Kerja tanggal ${entryDate} berhasil disimpan.`);
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal menyimpan entri Kerja."
                );
            } finally {
                setSavingEntry(false);
            }
        },
        [selectedRegId, service]
    );

    const handleUpdateDescription = useCallback(
        async (logbookId: string, description: string) => {
            try {
                const res = await service.updateLogbookDescription(logbookId, description);
                setLogbookData(res);
                snackbar.success("Deskripsi kegiatan berhasil diperbarui.");
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal memperbarui deskripsi kegiatan."
                );
            }
        },
        [service]
    );

    const handleVerifyAttendanceSubmit = useCallback(
        async (payload: {
            latitude: number;
            longitude: number;
            face_image_base64: string;
            liveness_image_base64: string;
            liveness_challenge: string;
        }) => {
            if (!selectedRegId || !verifyModal) return;
            const res = await service.checkLogbookAttendance({
                id_registration: selectedRegId,
                entry_date: verifyModal.entryDate,
                action: verifyModal.action,
                latitude: payload.latitude,
                longitude: payload.longitude,
                face_image_base64: payload.face_image_base64,
                liveness_image_base64: payload.liveness_image_base64,
                liveness_challenge: payload.liveness_challenge,
                activity_description: verifyModal.description,
            });
            setLogbookData(res);
            snackbar.success(
                verifyModal.action === "checkin"
                    ? "Absen Masuk berhasil diverifikasi (GPS + Wajah & Liveness)!"
                    : "Absen Pulang berhasil diverifikasi (GPS + Wajah & Liveness)!"
            );
        },
        [selectedRegId, verifyModal, service]
    );

    return {
        isStudent,
        canEditLocation,
        registrations,
        selectedRegId,
        logbookData,
        loadingRegs,
        loadingLogs,
        savingEntry,
        verifyModal,
        setVerifyModal,
        handleRegChange,
        handleSaveLocation,
        handleSaveHoliday,
        handleSaveWorkEntry,
        handleUpdateDescription,
        handleVerifyAttendanceSubmit,
    };
}
