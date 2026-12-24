import { useCallback, useEffect, useMemo, useState } from "react";
import useAuthStore from "../../../common/store/useAuthStore";
import InternshipSupervisorService from "@api/internshipSupervisor/service";
import type {
    InternshipGradeResponse,
    InternshipGradeSubItemModel,
    InternshipGradeTpItemModel,
    InternshipRegistrationModel,
} from "@api/internshipSupervisor/model";
import { snackbar } from "@utils/snackbar";
import { recomputeTpItems } from "../utils/gradeHelpers";

export function usePklGrades() {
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
    const canEdit = !isStudent;

    const [registrations, setRegistrations] = useState<InternshipRegistrationModel[]>([]);
    const [selectedRegId, setSelectedRegId] = useState<string>("");
    const [gradeData, setGradeData] = useState<InternshipGradeResponse | null>(null);
    const [projectTitle, setProjectTitle] = useState<string>("");
    const [notes, setNotes] = useState<string>("");
    const [items, setItems] = useState<InternshipGradeTpItemModel[]>([]);
    const [loadingRegs, setLoadingRegs] = useState(true);
    const [loadingGrades, setLoadingGrades] = useState(false);
    const [saving, setSaving] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [exportingRapor, setExportingRapor] = useState(false);

    const syncGradeResponse = useCallback((res: InternshipGradeResponse) => {
        setGradeData(res);
        setProjectTitle(res.project_title || "");
        setNotes(res.notes || "");
        const recomputed = recomputeTpItems(res.items || []);
        setItems(recomputed.items);
    }, []);

    const loadGrades = useCallback(
        async (regId: string) => {
            if (!regId) return;
            setLoadingGrades(true);
            try {
                const res = await service.getGrades(regId);
                syncGradeResponse(res);
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal memuat data nilai PKL."
                );
            } finally {
                setLoadingGrades(false);
            }
        },
        [service, syncGradeResponse]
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
                    await loadGrades(regs[0].id);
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
    }, [service, loadGrades]);

    const handleRegChange = useCallback(
        (regId: string) => {
            setSelectedRegId(regId);
            loadGrades(regId);
        },
        [loadGrades]
    );

    const { items: computedItems, finalScore } = useMemo(() => recomputeTpItems(items), [items]);

    const handleAddTp = useCallback(() => {
        setItems((prev) => {
            const nextIdx = prev.length + 1;
            const newTp: InternshipGradeTpItemModel = {
                id: `tp-${Date.now()}`,
                code: String(nextIdx),
                title: "Tujuan Pembelajaran Baru",
                ketercapaian: "",
                score: null,
                sub_items: [
                    {
                        id: `tp-${Date.now()}-1`,
                        code: `${nextIdx}.1`,
                        title: "Indikator / Sub TP",
                        ketercapaian: "",
                        score: null,
                    },
                ],
            };
            return recomputeTpItems([...prev, newTp]).items;
        });
    }, []);

    const handleRemoveTp = useCallback((tpId: string) => {
        setItems((prev) => recomputeTpItems(prev.filter((t) => t.id !== tpId)).items);
    }, []);

    const handleAddSubTp = useCallback((tpId: string) => {
        setItems((prev) =>
            recomputeTpItems(
                prev.map((tp) => {
                    if (tp.id !== tpId) return tp;
                    const nextSubIdx = (tp.sub_items || []).length + 1;
                    return {
                        ...tp,
                        sub_items: [
                            ...(tp.sub_items || []),
                            {
                                id: `sub-${Date.now()}-${nextSubIdx}`,
                                code: `${tp.code}.${nextSubIdx}`,
                                title: "Sub Tujuan Pembelajaran Baru",
                                ketercapaian: "",
                                score: null,
                            },
                        ],
                    };
                })
            ).items
        );
    }, []);

    const handleRemoveSubTp = useCallback((tpId: string, subId: string) => {
        setItems((prev) =>
            recomputeTpItems(
                prev.map((tp) =>
                    tp.id === tpId
                        ? { ...tp, sub_items: (tp.sub_items || []).filter((s) => s.id !== subId) }
                        : tp
                )
            ).items
        );
    }, []);

    const handleUpdateTpField = useCallback(
        (tpId: string, field: "title" | "ketercapaian" | "score", value: string) => {
            setItems((prev) =>
                recomputeTpItems(
                    prev.map((tp) => {
                        if (tp.id !== tpId) return tp;
                        if (field === "score") {
                            const parsed = value === "" ? null : Math.min(100, Math.max(0, Number(value)));
                            return { ...tp, score: Number.isNaN(parsed as number) ? null : parsed };
                        }
                        return { ...tp, [field]: value };
                    })
                ).items
            );
        },
        []
    );

    const handleUpdateSubTpField = useCallback(
        (
            _tpId: string,
            subId: string,
            field: "title" | "ketercapaian" | "score",
            value: string
        ) => {
            const updateRecursive = (
                nodes: InternshipGradeSubItemModel[]
            ): InternshipGradeSubItemModel[] =>
                nodes.map((node) => {
                    if (node.id === subId) {
                        if (field === "score") {
                            const parsed =
                                value === ""
                                    ? null
                                    : Math.min(100, Math.max(0, Number(value)));
                            return {
                                ...node,
                                score: Number.isNaN(parsed as number) ? null : parsed,
                            };
                        }
                        return { ...node, [field]: value };
                    }
                    if (node.sub_items && node.sub_items.length > 0) {
                        return { ...node, sub_items: updateRecursive(node.sub_items) };
                    }
                    return node;
                });

            setItems((prev) =>
                recomputeTpItems(
                    updateRecursive(prev as InternshipGradeSubItemModel[]) as InternshipGradeTpItemModel[]
                ).items
            );
        },
        []
    );

    const handleSaveGrades = useCallback(async () => {
        if (!selectedRegId) return;
        setSaving(true);
        try {
            const res = await service.saveGrades({
                id_registration: selectedRegId,
                project_title: projectTitle,
                notes,
                items: computedItems,
            });
            syncGradeResponse(res);
            snackbar.success("Penilaian PKL berhasil disimpan.");
        } catch (err: any) {
            snackbar.error(
                err?.response?.data?.detail || err?.message || "Gagal menyimpan penilaian PKL."
            );
        } finally {
            setSaving(false);
        }
    }, [selectedRegId, projectTitle, notes, computedItems, service, syncGradeResponse]);

    const handleExportDocx = useCallback(async () => {
        if (!selectedRegId) return;
        setExporting(true);
        try {
            await service.exportGradesDocx(selectedRegId);
            snackbar.success("Dokumen Daftar Nilai PKL (.docx) berhasil diunduh.");
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal mengekspor dokumen Daftar Nilai PKL.");
        } finally {
            setExporting(false);
        }
    }, [selectedRegId, service]);

    const handleExportRaporDocx = useCallback(async () => {
        if (!selectedRegId) return;
        setExportingRapor(true);
        try {
            await service.exportRaporPklDocx(selectedRegId);
            snackbar.success("Dokumen Rapor PKL (.docx) berhasil diunduh.");
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal mengekspor dokumen Rapor PKL.");
        } finally {
            setExportingRapor(false);
        }
    }, [selectedRegId, service]);

    return {
        currentRole,
        isStudent,
        canEdit,
        registrations,
        selectedRegId,
        gradeData,
        projectTitle,
        notes,
        computedItems,
        finalScore,
        loadingRegs,
        loadingGrades,
        saving,
        exporting,
        exportingRapor,
        setProjectTitle,
        setNotes,
        handleRegChange,
        handleAddTp,
        handleRemoveTp,
        handleAddSubTp,
        handleRemoveSubTp,
        handleUpdateTpField,
        handleUpdateSubTpField,
        handleSaveGrades,
        handleExportDocx,
        handleExportRaporDocx,
    };
}
