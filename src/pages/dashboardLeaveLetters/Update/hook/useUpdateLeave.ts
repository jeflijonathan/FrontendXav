import { useEffect, useState } from "react";
import dailyAttendanceService from "@api/dailyAttendance/service";
import type { LeaveLetterItem, LeaveLetterStatus } from "@api/dailyAttendance/model";
import type { UploadFileResponseModel } from "@api/uploadFile/model";
import { snackbar } from "@utils/snackbar";
import useDashboardLeaveLetterStore from "../../store";

export const useUpdateLeave = (
    target: LeaveLetterItem | null,
    onSuccessClose: () => void,
    onRefresh: () => Promise<void>
) => {
    const { state } = useDashboardLeaveLetterStore();
    const { letterTypes } = state;

    const [letterTypeId, setLetterTypeId] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [reason, setReason] = useState("");
    const [status, setStatus] = useState<LeaveLetterStatus>("Menunggu");
    const [rejectionReason, setRejectionReason] = useState("");
    const [proofFile, setProofFile] = useState<File | null>(null);
    const [initialProofUrl, setInitialProofUrl] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!target) return;
        setLetterTypeId(target.id_letter_type);
        setStartDate(target.start_date);
        setEndDate(target.end_date);
        setReason(target.reason);
        setStatus(target.status);
        setRejectionReason(target.rejection_reason || "");
        setProofFile(null);
        setInitialProofUrl(target.proof_file_id || target.proof_file_url || null);
    }, [target]);

    const uploadFileIfNeeded = async (): Promise<{ id?: string; url?: string }> => {
        if (!proofFile) return {};
        const fd = new FormData();
        fd.append("file", proofFile);
        const res = await dailyAttendanceService.service.POSTFORMDATA<UploadFileResponseModel>("/upload/", fd);
        if (res?.data?.id) {
            return { id: res.data.id, url: res.data.file_url };
        }
        throw new Error(res?.message || "Gagal mengunggah bukti surat.");
    };

    const handleSave = async () => {
        if (!target) return;
        setSaving(true);
        try {
            const uploaded = await uploadFileIfNeeded();
            await dailyAttendanceService.updateLeaveLetter(target.id_leave_letter, {
                id_letter_type: letterTypeId,
                start_date: startDate,
                end_date: endDate,
                reason,
                status,
                rejection_reason: status === "Ditolak" ? rejectionReason : undefined,
                proof_file_id: uploaded.id || target.proof_file_id || undefined,
                proof_file_url: uploaded.url || target.proof_file_url || undefined,
            });
            snackbar.success("Surat izin berhasil diperbarui oleh Guru Piket.");
            onSuccessClose();
            await onRefresh();
        } catch (err: any) {
            snackbar.error(err?.response?.data?.message || err?.message || "Gagal memperbarui surat izin.");
        } finally {
            setSaving(false);
        }
    };

    return {
        letterTypes,
        letterTypeId,
        setLetterTypeId,
        startDate,
        setStartDate,
        endDate,
        setEndDate,
        reason,
        setReason,
        status,
        setStatus,
        rejectionReason,
        setRejectionReason,
        proofFile,
        setProofFile,
        initialProofUrl,
        saving,
        handleSave,
    };
};
