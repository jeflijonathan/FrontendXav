import { useEffect, useMemo, useState } from "react";
import dailyAttendanceService from "@api/dailyAttendance/service";
import type { UploadFileResponseModel } from "@api/uploadFile/model";
import { snackbar } from "@utils/snackbar";
import useDashboardLeaveLetterStore from "../../store";

export const useCreateLeave = (isOpen: boolean, onSuccessClose: () => void, onRefresh: () => Promise<void>) => {
    const { state } = useDashboardLeaveLetterStore();
    const { context, letterTypes, selectedSchoolInfoId } = state;

    const [classId, setClassId] = useState("");
    const [studentId, setStudentId] = useState("");
    const [letterTypeId, setLetterTypeId] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [reason, setReason] = useState("");
    const [proofFile, setProofFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        if (context) {
            setStartDate(context.today);
            setEndDate(context.today);
            if (context.detected_class) {
                setClassId(context.detected_class.id_class);
            } else if (context.classes.length > 0) {
                setClassId(context.classes[0].id_class);
            } else {
                setClassId("");
            }
        }
        if (letterTypes.length > 0) {
            setLetterTypeId(letterTypes[0].id_letter_type);
        }
        setStudentId("");
        setReason("");
        setProofFile(null);
    }, [isOpen, context, letterTypes]);

    const classStudents = useMemo(() => {
        if (!context) return [];
        const cls = context.classes.find((c) => c.id_class === classId);
        return cls ? cls.students : [];
    }, [context, classId]);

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

    const handleSubmit = async () => {
        if (!selectedSchoolInfoId || !letterTypeId || !startDate || !endDate) {
            snackbar.error("Lengkapi jenis surat dan rentang tanggal izin.");
            return;
        }
        const plainReason = reason.replace(/<[^>]+>/g, "").trim();
        if (!plainReason) {
            snackbar.error("Alasan ketidakhadiran wajib diisi.");
            return;
        }
        if (!context?.is_siswa && (!classId || !studentId)) {
            snackbar.error("Pilih kelas dan siswa terlebih dahulu.");
            return;
        }
        setSubmitting(true);
        try {
            const uploaded = await uploadFileIfNeeded();
            await dailyAttendanceService.createLeaveLetter({
                id_school_information: selectedSchoolInfoId,
                id_class: context?.is_siswa ? undefined : classId,
                id_student: context?.is_siswa ? undefined : studentId,
                id_letter_type: letterTypeId,
                start_date: startDate,
                end_date: endDate,
                reason,
                proof_file_id: uploaded.id,
                proof_file_url: uploaded.url,
            });
            snackbar.success("Surat izin berhasil diajukan (Menunggu konfirmasi Guru Piket).");
            onSuccessClose();
            await onRefresh();
        } catch (err: any) {
            snackbar.error(err?.response?.data?.message || err?.message || "Gagal mengajukan surat izin.");
        } finally {
            setSubmitting(false);
        }
    };

    return {
        context,
        letterTypes,
        classStudents,
        classId,
        setClassId,
        studentId,
        setStudentId,
        letterTypeId,
        setLetterTypeId,
        startDate,
        setStartDate,
        endDate,
        setEndDate,
        reason,
        setReason,
        proofFile,
        setProofFile,
        submitting,
        handleSubmit,
    };
};
