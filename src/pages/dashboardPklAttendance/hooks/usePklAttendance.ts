import { useCallback, useEffect, useMemo, useState } from "react";
import useAuthStore from "../../../common/store/useAuthStore";
import InternshipSupervisorService from "@api/internshipSupervisor/service";
import type {
    InternshipAttendanceRowModel,
    InternshipAttendanceSheetResponse,
    InternshipRegistrationModel,
} from "@api/internshipSupervisor/model";
import { snackbar } from "@utils/snackbar";
import {
    applyRowFieldChange,
    filterRecordedRows,
    isNonWorkingStatus,
    validateAddAttendanceInput,
} from "../utils/attendanceHelpers";

export interface SignTargetState {
    mode: "row" | "footer";
    row?: InternshipAttendanceRowModel;
}

export function usePklAttendance() {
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
    const canSignConfirm = !isStudent;

    const [registrations, setRegistrations] = useState<InternshipRegistrationModel[]>([]);
    const [selectedRegId, setSelectedRegId] = useState<string>("");
    const [sheet, setSheet] = useState<InternshipAttendanceSheetResponse | null>(null);
    const [editableRows, setEditableRows] = useState<InternshipAttendanceRowModel[]>([]);
    const [loadingRegs, setLoadingRegs] = useState(true);
    const [loadingSheet, setLoadingSheet] = useState(false);
    const [savingDate, setSavingDate] = useState<string | null>(null);
    const [exporting, setExporting] = useState(false);

    const [signTarget, setSignTarget] = useState<SignTargetState | null>(null);
    const [savingSign, setSavingSign] = useState(false);
    const [lastSignature, setLastSignature] = useState<string>("");

    const [addOpen, setAddOpen] = useState(false);
    const [addingSave, setAddingSave] = useState(false);

    const syncSheetState = useCallback((res: InternshipAttendanceSheetResponse) => {
        const recordedOnly = filterRecordedRows(res.rows);
        setSheet({ ...res, rows: recordedOnly });
        setEditableRows(recordedOnly);
        const existingSig =
            res.footer_paraf_signature ||
            res.rows?.find((r) => r.paraf_signature)?.paraf_signature ||
            "";
        if (existingSig) setLastSignature(existingSig);
    }, []);

    const loadSheet = useCallback(
        async (regId: string) => {
            if (!regId) return;
            setLoadingSheet(true);
            try {
                const res = await service.getAttendanceSheet(regId);
                syncSheetState(res);
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal memuat presensi peserta PKL."
                );
            } finally {
                setLoadingSheet(false);
            }
        },
        [service, syncSheetState]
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
                    await loadSheet(regs[0].id);
                }
            } catch (err: any) {
                if (!active) return;
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal memuat daftar peserta PKL."
                );
            } finally {
                if (active) setLoadingRegs(false);
            }
        };
        init();
        return () => {
            active = false;
        };
    }, [service, loadSheet]);

    const handleRegChange = useCallback(
        (regId: string) => {
            setSelectedRegId(regId);
            loadSheet(regId);
        },
        [loadSheet]
    );

    const handleRowFieldChange = useCallback(
        (
            dateStr: string,
            field: "jam_datang" | "jam_pulang" | "status" | "ket_tidak_hadir",
            value: string
        ) => {
            setEditableRows((prev) => applyRowFieldChange(prev, dateStr, field, value));
        },
        []
    );

    const handleSaveRow = useCallback(
        async (row: InternshipAttendanceRowModel) => {
            if (!selectedRegId) return;
            setSavingDate(row.date);
            try {
                const updated = await service.saveAttendance({
                    id_registration: selectedRegId,
                    attendance_date: row.date,
                    jam_datang: row.jam_datang,
                    jam_pulang: row.jam_pulang,
                    status: row.status || "HADIR",
                    ket_tidak_hadir: row.ket_tidak_hadir,
                });
                syncSheetState(updated);
                snackbar.success(`Presensi Hari Ke-${row.hari_ke} (${row.date_label}) berhasil disimpan.`);
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal menyimpan presensi PKL."
                );
            } finally {
                setSavingDate(null);
            }
        },
        [selectedRegId, service, syncSheetState]
    );

    const handleSaveSignature = useCallback(
        async (dataUrl: string) => {
            if (!selectedRegId || !signTarget) return;
            setSavingSign(true);
            try {
                let updated: InternshipAttendanceSheetResponse;
                if (signTarget.mode === "footer") {
                    updated = await service.saveFooterSignature({
                        id_registration: selectedRegId,
                        footer_paraf_signature: dataUrl,
                    });
                    snackbar.success("Tanda tangan Pembimbing IDUKA berhasil disimpan.");
                } else if (signTarget.row) {
                    updated = await service.confirmAttendance({
                        id_registration: selectedRegId,
                        attendance_date: signTarget.row.date,
                        paraf_signature: dataUrl,
                        is_confirmed: true,
                    });
                    snackbar.success(
                        `Paraf konfirmasi Hari Ke-${signTarget.row.hari_ke} berhasil disimpan.`
                    );
                } else {
                    return;
                }
                setLastSignature(dataUrl);
                syncSheetState(updated);
                setSignTarget(null);
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal menyimpan paraf digital."
                );
            } finally {
                setSavingSign(false);
            }
        },
        [selectedRegId, signTarget, service, syncSheetState]
    );

    const handleExportDocx = useCallback(async () => {
        if (!selectedRegId) return;
        setExporting(true);
        try {
            await service.exportAttendanceDocx(selectedRegId);
            snackbar.success("Dokumen Presensi PKL (.docx) berhasil diunduh.");
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal mengekspor dokumen presensi PKL.");
        } finally {
            setExporting(false);
        }
    }, [selectedRegId, service]);

    const handleAddAttendance = useCallback(
        async (payload: {
            date: string;
            status: string;
            jamDatang: string;
            jamPulang: string;
            ket: string;
            latitude?: number;
            longitude?: number;
            face_image_base64?: string;
            liveness_image_base64?: string;
            liveness_challenge?: string;
        }): Promise<boolean> => {
            if (!selectedRegId) return false;
            const errMsg = validateAddAttendanceInput(payload);
            if (errMsg) {
                snackbar.error(errMsg);
                return false;
            }
            setAddingSave(true);
            try {
                const skipTimes = isNonWorkingStatus(payload.status);
                const updated = await service.saveAttendance({
                    id_registration: selectedRegId,
                    attendance_date: payload.date,
                    jam_datang: skipTimes ? "" : payload.jamDatang,
                    jam_pulang: skipTimes ? "" : payload.jamPulang,
                    status: payload.status || "HADIR",
                    ket_tidak_hadir: payload.status === "LIBUR" ? "" : payload.ket,
                    latitude: payload.latitude,
                    longitude: payload.longitude,
                    face_image_base64: payload.face_image_base64,
                    liveness_image_base64: payload.liveness_image_base64,
                    liveness_challenge: payload.liveness_challenge,
                });
                syncSheetState(updated);
                setAddOpen(false);
                snackbar.success(`Kehadiran tanggal ${payload.date} berhasil ditambahkan.`);
                return true;
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal menambahkan kehadiran PKL."
                );
                return false;
            } finally {
                setAddingSave(false);
            }
        },
        [selectedRegId, service, syncSheetState]
    );

    return {
        currentRole,
        isStudent,
        canSignConfirm,
        registrations,
        selectedRegId,
        sheet,
        editableRows,
        loadingRegs,
        loadingSheet,
        savingDate,
        exporting,
        signTarget,
        savingSign,
        lastSignature,
        addOpen,
        addingSave,
        setSignTarget,
        setAddOpen,
        handleRegChange,
        handleRowFieldChange,
        handleSaveRow,
        handleSaveSignature,
        handleExportDocx,
        handleAddAttendance,
    };
}
