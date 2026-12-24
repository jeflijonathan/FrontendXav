import { useCallback, useEffect, useMemo, useState } from "react";
import InternshipSupervisorService from "@api/internshipSupervisor/service";
import MajorService from "@api/major/service";
import type {
    InternshipGradeSubItemModel,
    InternshipGradeTpItemModel,
} from "@api/internshipSupervisor/model";
import type { MajorResponseModel } from "@api/major/model";
import { snackbar } from "@utils/snackbar";
import { recomputeTpItems } from "../../dashboardPklGrades/utils/gradeHelpers";

function addChildRecursive(
    nodes: InternshipGradeSubItemModel[],
    parentId: string,
    title: string
): InternshipGradeSubItemModel[] {
    return nodes.map((node) => {
        if (node.id === parentId) {
            const subs = node.sub_items || [];
            return {
                ...node,
                sub_items: [
                    ...subs,
                    {
                        id: `sub-${Date.now()}-${subs.length + 1}`,
                        code: `${node.code}.${subs.length + 1}`,
                        title,
                        ketercapaian: "",
                        score: null,
                        sub_items: [],
                    },
                ],
            };
        }
        if (node.sub_items && node.sub_items.length > 0) {
            return {
                ...node,
                sub_items: addChildRecursive(node.sub_items, parentId, title),
            };
        }
        return node;
    });
}

function removeNodeRecursive(
    nodes: InternshipGradeSubItemModel[],
    targetId: string
): InternshipGradeSubItemModel[] {
    return nodes
        .filter((n) => n.id !== targetId)
        .map((n) =>
            n.sub_items && n.sub_items.length > 0
                ? { ...n, sub_items: removeNodeRecursive(n.sub_items, targetId) }
                : n
        );
}

function updateNodeTitleRecursive(
    nodes: InternshipGradeSubItemModel[],
    targetId: string,
    title: string
): InternshipGradeSubItemModel[] {
    return nodes.map((n) => {
        if (n.id === targetId) return { ...n, title };
        if (n.sub_items && n.sub_items.length > 0) {
            return { ...n, sub_items: updateNodeTitleRecursive(n.sub_items, targetId, title) };
        }
        return n;
    });
}

function extractNodeRecursive(
    nodes: InternshipGradeSubItemModel[],
    targetId: string
): { extracted: InternshipGradeSubItemModel | null; rest: InternshipGradeSubItemModel[] } {
    let extracted: InternshipGradeSubItemModel | null = null;
    const rest: InternshipGradeSubItemModel[] = [];

    for (const n of nodes) {
        if (n.id === targetId) {
            extracted = n;
            continue;
        }
        if (n.sub_items && n.sub_items.length > 0) {
            const subRes = extractNodeRecursive(n.sub_items, targetId);
            if (subRes.extracted) {
                extracted = subRes.extracted;
                rest.push({ ...n, sub_items: subRes.rest });
                continue;
            }
        }
        rest.push(n);
    }
    return { extracted, rest };
}

function insertBeforeNodeRecursive(
    nodes: InternshipGradeSubItemModel[],
    targetId: string,
    nodeToInsert: InternshipGradeSubItemModel
): { inserted: boolean; next: InternshipGradeSubItemModel[] } {
    const idx = nodes.findIndex((n) => n.id === targetId);
    if (idx !== -1) {
        const copy = [...nodes];
        copy.splice(idx, 0, nodeToInsert);
        return { inserted: true, next: copy };
    }
    let inserted = false;
    const next = nodes.map((n) => {
        if (!inserted && n.sub_items && n.sub_items.length > 0) {
            const subRes = insertBeforeNodeRecursive(n.sub_items, targetId, nodeToInsert);
            if (subRes.inserted) {
                inserted = true;
                return { ...n, sub_items: subRes.next };
            }
        }
        return n;
    });
    return { inserted, next };
}

export function usePklTp() {
    const service = useMemo(() => new InternshipSupervisorService(), []);
    const majorService = useMemo(() => new MajorService(), []);

    const [majors, setMajors] = useState<MajorResponseModel[]>([]);
    const [selectedMajorId, setSelectedMajorId] = useState<string>("");
    const [majorName, setMajorName] = useState<string>("");
    const [items, setItems] = useState<InternshipGradeTpItemModel[]>([]);
    const [loadingMajors, setLoadingMajors] = useState(true);
    const [loadingTp, setLoadingTp] = useState(false);
    const [saving, setSaving] = useState(false);

    const loadMajorTp = useCallback(
        async (majorId: string) => {
            if (!majorId) return;
            setLoadingTp(true);
            try {
                const res = await service.getMajorTp(majorId);
                setMajorName(res.major_name || "");
                setItems(recomputeTpItems(res.items || []).items);
            } catch (err: any) {
                snackbar.error(
                    err?.response?.data?.detail || err?.message || "Gagal memuat TP PKL jurusan."
                );
            } finally {
                setLoadingTp(false);
            }
        },
        [service]
    );

    useEffect(() => {
        let active = true;
        setLoadingMajors(true);
        majorService.getAll(
            {
                onSuccess: (res) => {
                    if (!active) return;
                    const list = res?.data || [];
                    setMajors(list);
                    if (list.length > 0) {
                        const firstId = list[0].id_major;
                        setSelectedMajorId(firstId);
                        loadMajorTp(firstId);
                    }
                },
                onError: (err) => {
                    if (!active) return;
                    snackbar.error(err?.message || "Gagal memuat daftar jurusan.");
                },
                onFullfilled: () => {
                    if (active) setLoadingMajors(false);
                },
            },
            { params: { limit: 100 } }
        );
        return () => {
            active = false;
        };
    }, [majorService, loadMajorTp]);

    const handleMajorChange = useCallback(
        (majorId: string) => {
            setSelectedMajorId(majorId);
            loadMajorTp(majorId);
        },
        [loadMajorTp]
    );

    const handleAddTp = useCallback((title: string) => {
        const clean = title.trim();
        if (!clean) return;
        setItems((prev) => {
            const nextIdx = prev.length + 1;
            const newTp: InternshipGradeTpItemModel = {
                id: `tp-${Date.now()}`,
                code: String(nextIdx),
                title: clean,
                ketercapaian: "",
                score: null,
                sub_items: [],
            };
            return recomputeTpItems([...prev, newTp]).items;
        });
    }, []);

    const handleAddChildNode = useCallback((parentId: string, title: string) => {
        const clean = title.trim();
        if (!clean) return;
        setItems((prev) =>
            recomputeTpItems(
                addChildRecursive(prev as InternshipGradeSubItemModel[], parentId, clean) as InternshipGradeTpItemModel[]
            ).items
        );
    }, []);

    const handleRemoveNode = useCallback((nodeId: string) => {
        setItems((prev) =>
            recomputeTpItems(
                removeNodeRecursive(prev as InternshipGradeSubItemModel[], nodeId) as InternshipGradeTpItemModel[]
            ).items
        );
    }, []);

    const handleUpdateNodeTitle = useCallback((nodeId: string, title: string) => {
        setItems((prev) =>
            updateNodeTitleRecursive(
                prev as InternshipGradeSubItemModel[],
                nodeId,
                title
            ) as InternshipGradeTpItemModel[]
        );
    }, []);

    const handleReorderNode = useCallback((sourceId: string, targetId: string) => {
        if (!sourceId || !targetId || sourceId === targetId) return;
        setItems((prev) => {
            const { extracted, rest } = extractNodeRecursive(
                prev as InternshipGradeSubItemModel[],
                sourceId
            );
            if (!extracted) return prev;
            const { inserted, next } = insertBeforeNodeRecursive(rest, targetId, extracted);
            if (!inserted) return prev;
            return recomputeTpItems(next as InternshipGradeTpItemModel[]).items;
        });
    }, []);

    const handleSaveTp = useCallback(async () => {
        if (!selectedMajorId) return;
        setSaving(true);
        try {
            const res = await service.saveMajorTp({
                id_major: selectedMajorId,
                items,
            });
            setItems(recomputeTpItems(res.items || []).items);
            snackbar.success(`TP PKL jurusan ${res.major_name} berhasil disimpan.`);
        } catch (err: any) {
            snackbar.error(
                err?.response?.data?.detail || err?.message || "Gagal menyimpan TP PKL jurusan."
            );
        } finally {
            setSaving(false);
        }
    }, [selectedMajorId, items, service]);

    return {
        majors,
        selectedMajorId,
        majorName,
        items,
        loadingMajors,
        loadingTp,
        saving,
        handleMajorChange,
        handleAddTp,
        handleAddChildNode,
        handleRemoveNode,
        handleUpdateNodeTitle,
        handleReorderNode,
        handleSaveTp,
    };
}
