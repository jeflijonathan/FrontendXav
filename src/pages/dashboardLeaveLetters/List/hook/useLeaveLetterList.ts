import { useCallback, useEffect, useMemo, useState } from "react";
import SchoolInformationService from "@api/schoolinformation/service";
import type { SchoolInformationResponseModel } from "@api/schoolinformation/model";
import dailyAttendanceService from "@api/dailyAttendance/service";
import type { LeaveLetterItem, LeaveLetterStatus } from "@api/dailyAttendance/model";
import { snackbar } from "@utils/snackbar";
import useDashboardLeaveLetterStore from "../../store";
import { filterAndSortLeaveLetters, LEAVE_PAGE_SIZE } from "../utils/leaveLetterHelper";

export const useLeaveLetterList = () => {
    const { state, setState } = useDashboardLeaveLetterStore();
    const {
        selectedSchoolInfoId,
        filterClassId,
        filterStatus,
        filterDate,
        searchQuery,
        sortBy,
        sortDir,
        page,
        letters,
    } = state;

    const [verifyingId, setVerifyingId] = useState<string | null>(null);

    useEffect(() => {
        const loadSchoolInfo = async () => {
            const svc = new SchoolInformationService();
            await svc.getAll({
                onSuccess: (res: any) => {
                    const list: SchoolInformationResponseModel[] = Array.isArray(res?.data)
                        ? res.data
                        : Array.isArray(res)
                        ? res
                        : [];
                    const active = list.find((s) => s.status === true) || list[0];
                    setState((prev) => ({
                        ...prev,
                        schoolInfos: list,
                        selectedSchoolInfoId: prev.selectedSchoolInfoId || active?.id_school_information || "",
                    }));
                },
                onError: () => {},
            });
        };
        loadSchoolInfo();
    }, [setState]);

    const fetchLeaveLetters = useCallback(async () => {
        if (!selectedSchoolInfoId) return;
        setState({ isLoading: true });
        try {
            const [ctx, types, list] = await Promise.all([
                dailyAttendanceService.getLeaveFormContext(selectedSchoolInfoId),
                dailyAttendanceService.getLetterTypes(false),
                dailyAttendanceService.getLeaveLetters({
                    id_school_information: selectedSchoolInfoId,
                    id_class: filterClassId || undefined,
                    status: filterStatus !== "ALL" ? filterStatus : undefined,
                    date: filterDate || undefined,
                }),
            ]);
            setState({
                context: ctx,
                letterTypes: types,
                letters: list,
                isLoading: false,
            });
        } catch (err: any) {
            snackbar.error(err?.response?.data?.message || err?.message || "Gagal memuat data surat izin.");
            setState({ isLoading: false });
        }
    }, [selectedSchoolInfoId, filterClassId, filterStatus, filterDate, setState]);

    useEffect(() => {
        fetchLeaveLetters();
    }, [fetchLeaveLetters]);

    const activeTodayLetters = useMemo(
        () => letters.filter((l) => l.is_active_today),
        [letters]
    );

    const sortedLetters = useMemo(
        () => filterAndSortLeaveLetters(letters, searchQuery, sortBy, sortDir),
        [letters, searchQuery, sortBy, sortDir]
    );

    const totalPages = Math.max(1, Math.ceil(sortedLetters.length / LEAVE_PAGE_SIZE));
    const paginatedLetters = useMemo(() => {
        const safePage = Math.min(page, totalPages);
        const start = (safePage - 1) * LEAVE_PAGE_SIZE;
        return sortedLetters.slice(start, start + LEAVE_PAGE_SIZE);
    }, [sortedLetters, page, totalPages]);

    const cancelLeaveLetter = async (letter: LeaveLetterItem) => {
        setVerifyingId(letter.id_leave_letter);
        try {
            await dailyAttendanceService.cancelLeaveLetter(letter.id_leave_letter);
            snackbar.success("Surat izin berhasil dibatalkan.");
            await fetchLeaveLetters();
        } catch (err: any) {
            snackbar.error(err?.response?.data?.message || err?.message || "Gagal membatalkan surat.");
        } finally {
            setVerifyingId(null);
        }
    };

    const confirmLeaveLetter = async (letter: LeaveLetterItem) => {
        setVerifyingId(letter.id_leave_letter);
        try {
            await dailyAttendanceService.verifyLeaveLetter(letter.id_leave_letter, "Dikonfirmasi");
            snackbar.success(`Surat izin ${letter.student_name} dikonfirmasi & otomatis masuk ke Absensi dan Buku Induk.`);
            await fetchLeaveLetters();
        } catch (err: any) {
            snackbar.error(err?.response?.data?.message || err?.message || "Gagal mengonfirmasi surat.");
        } finally {
            setVerifyingId(null);
        }
    };

    const rejectLeaveLetter = async (idLeaveLetter: string, rejectionReason?: string) => {
        setVerifyingId(idLeaveLetter);
        try {
            await dailyAttendanceService.verifyLeaveLetter(idLeaveLetter, "Ditolak", rejectionReason);
            snackbar.success("Surat izin berhasil ditolak.");
            await fetchLeaveLetters();
        } catch (err: any) {
            snackbar.error(err?.response?.data?.message || err?.message || "Gagal menolak surat.");
        } finally {
            setVerifyingId(null);
        }
    };

    const changeStatus = async (target: LeaveLetterItem, nextStatus: LeaveLetterStatus) => {
        setVerifyingId(target.id_leave_letter);
        try {
            await dailyAttendanceService.updateLeaveLetter(target.id_leave_letter, { status: nextStatus });
            snackbar.success(
                nextStatus === "Dikonfirmasi"
                    ? `Surat izin ${target.student_name} dikonfirmasi & otomatis masuk ke Absensi dan Buku Induk.`
                    : `Status surat izin ${target.student_name} diubah menjadi ${nextStatus}.`
            );
            await fetchLeaveLetters();
        } catch (err: any) {
            snackbar.error(err?.response?.data?.message || err?.message || "Gagal mengubah status surat.");
        } finally {
            setVerifyingId(null);
        }
    };

    return {
        state,
        setState,
        activeTodayLetters,
        paginatedLetters,
        totalPages,
        verifyingId,
        fetchLeaveLetters,
        cancelLeaveLetter,
        confirmLeaveLetter,
        rejectLeaveLetter,
        changeStatus,
    };
};
