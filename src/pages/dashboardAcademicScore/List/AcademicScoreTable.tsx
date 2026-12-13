import { Fragment, useEffect, useRef, useState } from "react";
import {
  Add,
  ArrowForward,
  Check,
  Close,
  DeleteOutlined,
  DragIndicator,
  ExpandLess,
  ExpandMore,
  Search,
} from "@mui/icons-material";
import useTPList from "./hook/useTPList";
import useTPFilters from "./hook/useTPFilters";
import useDashboardAcademicScoreStore from "../store";
import { filterTPMapper } from "./utils/tpTableHelper";
import type { LearningObjectiveModel, SubObjectiveModel } from "@api/learningObjective/model";
import LearningObjectiveService from "@api/learningObjective/service";
import ScheduleClassCards from "../components/ScheduleClassCards";
import { snackbar } from "@utils/snackbar";

interface AcademicScoreTableProps {
  onOpenCreateTP?: () => void;
  onGoToGrades?: () => void;
}

const AcademicScoreTable = ({ onGoToGrades }: AcademicScoreTableProps) => {
  const { state, setState } = useDashboardAcademicScoreStore();
  const { tableData, fetchTPList, fetchTeachingContext } = useTPList();
  const { handleSearch, handleFilterField } = useTPFilters();

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [filterMandatory, setFilterMandatory] = useState<"ALL" | "WAJIB" | "OPSIONAL">("ALL");

  // Inline "+ Tambah TP" row state (langsung input di tabel; kosong = tidak jadi diinput)
  const [isAddingTP, setIsAddingTP] = useState(false);
  const [newTPName, setNewTPName] = useState("");
  const [newTPOptional, setNewTPOptional] = useState(false);

  // Inline "+ Sub-TP" row state (langsung di bawah TP / Sub-TP; kosong = tidak jadi diinput)
  const [addingSubFor, setAddingSubFor] = useState<{
    tp: LearningObjectiveModel;
    parentSubId: string | null;
  } | null>(null);
  const [inlineSubName, setInlineSubName] = useState("");

  // Inline edit text di tabel
  const [editingCell, setEditingCell] = useState<{
    type: "tp" | "sub";
    tp: LearningObjectiveModel;
    sub?: SubObjectiveModel;
    value: string;
  } | null>(null);

  const [isSavingInline, setIsSavingInline] = useState(false);

  // Drag & Drop state (TP maupun Sub-TP)
  const [dragItem, setDragItem] = useState<
    | { kind: "tp"; id: string }
    | { kind: "sub"; tpId: string; parentSubId: string | null; subId: string }
    | null
  >(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const refresh = () => {
    const latestState = useDashboardAcademicScoreStore.getState().state;
    return fetchTPList(
      filterTPMapper({
        ...latestState,
        pagination: { ...latestState.pagination, limit: 100 },
      })
    );
  };

  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      refresh();
    }, 300);
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [
    state.search.value,
    state.filters.id_school_information,
    state.filters.id_mapel,
    state.filters.id_class,
  ]);

  useEffect(() => {
    setExpandedIds(new Set(tableData.map((t) => t.id)));
  }, [tableData.length]);

  const ctx = state.teachingContext;

  // Pastikan filter mapel & periode otomatis punya nilai default jika masih kosong
  const activeSchoolId =
    state.filters.id_school_information || ctx?.active_school_information_id || "";
  const activeMapelId = state.filters.id_mapel || ctx?.subjects?.[0]?.id_subject || "";

  // Daftar Lingkup Materi gabungan khusus untuk (periode, kelas, mapel) yang sedang dipilih
  const lmScopeKey = `${activeSchoolId}__${state.filters.id_class}__${activeMapelId}`;
  const scopedCustomLMs = state.customLingkupMateriByKey[lmScopeKey] || [];
  const allLingkupMateri = Array.from(
    new Set([
      ...scopedCustomLMs,
      ...tableData.map((t) => t.lingkup_materi?.trim()).filter((x): x is string => Boolean(x)),
    ])
  );

  const activeLM = state.selectedLingkupMateri || allLingkupMateri[0] || "Lingkup Materi 1";

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Simpan TP baru inline (jika kosong -> otomatis batal / tidak jadi diinput)
  const handleCommitNewTP = () => {
    const trimmed = newTPName.trim();
    if (!trimmed) {
      setIsAddingTP(false);
      setNewTPName("");
      return;
    }
    if (!activeSchoolId || !activeMapelId) {
      snackbar.warning("Pilih Mata Pelajaran terlebih dahulu");
      return;
    }
    setIsSavingInline(true);
    const service = new LearningObjectiveService();
    service.create(
      {
        name: trimmed,
        category: "FORMATIF",
        lingkup_materi: activeLM,
        id_mapel: activeMapelId,
        id_class: state.filters.id_class || undefined,
        id_school_information: activeSchoolId,
        has_sub_assessment: false,
        is_optional: newTPOptional,
        status: true,
        sub_objectives: [],
      },
      {
        onSuccess: () => {
          setIsSavingInline(false);
          setIsAddingTP(false);
          setNewTPName("");
          setNewTPOptional(false);
          snackbar.success("TP berhasil ditambahkan");
          refresh();
        },
        onError: (err) => {
          setIsSavingInline(false);
          snackbar.error(err.message || "Gagal menambah TP");
        },
      }
    );
  };

  // Simpan Sub-TP baru inline (jika kosong -> otomatis batal / tidak jadi diinput)
  const handleSaveInlineSub = () => {
    if (!addingSubFor) return;
    const trimmed = inlineSubName.trim();
    if (!trimmed) {
      setAddingSubFor(null);
      setInlineSubName("");
      return;
    }
    setIsSavingInline(true);
    const service = new LearningObjectiveService();
    const { tp, parentSubId } = addingSubFor;
    const existing = (tp.sub_objectives || []).map((s, idx) => ({
      id: s.id,
      parent_sub_id: s.parent_sub_id || null,
      sort_order: s.sort_order ?? idx,
      name: s.name,
      is_optional: !!s.is_optional,
      status: s.status ?? true,
    }));
    existing.push({
      id: undefined as any,
      parent_sub_id: parentSubId,
      sort_order: existing.length,
      name: trimmed,
      is_optional: false,
      status: true,
    });

    service.update(
      tp.id,
      { has_sub_assessment: true, sub_objectives: existing },
      {
        onSuccess: () => {
          setIsSavingInline(false);
          setAddingSubFor(null);
          setInlineSubName("");
          snackbar.success("Sub-TP berhasil ditambahkan");
          refresh();
        },
        onError: (err) => {
          setIsSavingInline(false);
          snackbar.error(err.message || "Gagal menambah Sub-TP");
        },
      }
    );
  };

  // Simpan edit inline teks TP / Sub-TP (jika kosong -> batalkan edit)
  const handleCommitInlineEdit = () => {
    if (!editingCell) return;
    const trimmed = editingCell.value.trim();
    if (!trimmed) {
      setEditingCell(null);
      return;
    }
    const service = new LearningObjectiveService();
    if (editingCell.type === "tp") {
      if (trimmed === editingCell.tp.name) {
        setEditingCell(null);
        return;
      }
      service.update(
        editingCell.tp.id,
        { name: trimmed },
        {
          onSuccess: () => {
            setEditingCell(null);
            refresh();
          },
          onError: (err) => snackbar.error(err.message || "Gagal memperbarui TP"),
        }
      );
    } else if (editingCell.type === "sub" && editingCell.sub) {
      if (trimmed === editingCell.sub.name) {
        setEditingCell(null);
        return;
      }
      const updatedSubs = (editingCell.tp.sub_objectives || []).map((s, idx) => ({
        id: s.id,
        parent_sub_id: s.parent_sub_id || null,
        sort_order: s.sort_order ?? idx,
        name: s.id === editingCell.sub!.id ? trimmed : s.name,
        is_optional: !!s.is_optional,
        status: s.status ?? true,
      }));
      service.update(
        editingCell.tp.id,
        { has_sub_assessment: true, sub_objectives: updatedSubs },
        {
          onSuccess: () => {
            setEditingCell(null);
            refresh();
          },
          onError: (err) => snackbar.error(err.message || "Gagal memperbarui Sub-TP"),
        }
      );
    }
  };

  const handleToggleOptionalTP = (item: LearningObjectiveModel) => {
    const service = new LearningObjectiveService();
    service.update(
      item.id,
      { is_optional: !item.is_optional },
      {
        onSuccess: () => refresh(),
        onError: (err) => snackbar.error(err.message || "Gagal mengubah status"),
      }
    );
  };

  const handleToggleOptionalSub = (tp: LearningObjectiveModel, sub: SubObjectiveModel) => {
    const service = new LearningObjectiveService();
    const updatedSubs = (tp.sub_objectives || []).map((s, idx) => ({
      id: s.id,
      parent_sub_id: s.parent_sub_id || null,
      sort_order: s.sort_order ?? idx,
      name: s.name,
      is_optional: s.id === sub.id ? !s.is_optional : !!s.is_optional,
      status: s.status ?? true,
    }));
    service.update(
      tp.id,
      { has_sub_assessment: true, sub_objectives: updatedSubs },
      {
        onSuccess: () => refresh(),
        onError: (err) => snackbar.error(err.message || "Gagal mengubah status Sub-TP"),
      }
    );
  };

  const handleDeleteSub = (tp: LearningObjectiveModel, subId: string) => {
    if (!window.confirm("Hapus Sub-TP ini?")) return;
    const service = new LearningObjectiveService();
    const remaining = (tp.sub_objectives || [])
      .filter((s) => s.id !== subId && s.parent_sub_id !== subId)
      .map((s, idx) => ({
        id: s.id,
        parent_sub_id: s.parent_sub_id || null,
        sort_order: idx,
        name: s.name,
        is_optional: !!s.is_optional,
        status: s.status ?? true,
      }));
    service.update(
      tp.id,
      { has_sub_assessment: remaining.length > 0, sub_objectives: remaining },
      {
        onSuccess: () => {
          snackbar.success("Sub-TP dihapus");
          refresh();
        },
        onError: (err) => snackbar.error(err.message || "Gagal menghapus Sub-TP"),
      }
    );
  };

  const handleDropTP = (targetTpId: string) => {
    if (!dragItem) {
      setDragItem(null);
      setDragOverId(null);
      return;
    }

    // Jika Sub-TP di-drop ke TP lain -> pindahkan Sub-TP ke TP tersebut!
    if (dragItem.kind === "sub") {
      if (dragItem.tpId === targetTpId) {
        setDragItem(null);
        setDragOverId(null);
        return;
      }
      const movedSubId = dragItem.subId;
      setDragItem(null);
      setDragOverId(null);
      const service = new LearningObjectiveService();
      service.moveSubObjective(movedSubId, targetTpId, {
        onSuccess: () => {
          snackbar.success("Sub-TP berhasil dipindahkan");
          setExpandedIds((prev) => new Set(prev).add(targetTpId));
          refresh();
        },
        onError: (err) => snackbar.error(err.message || "Gagal memindahkan Sub-TP"),
      });
      return;
    }

    if (dragItem.kind !== "tp" || dragItem.id === targetTpId) {
      setDragItem(null);
      setDragOverId(null);
      return;
    }
    const list = [...tableData];
    const fromIdx = list.findIndex((t) => t.id === dragItem.id);
    const toIdx = list.findIndex((t) => t.id === targetTpId);
    if (fromIdx === -1 || toIdx === -1) return;

    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    const orderedIds = list.map((t) => t.id);

    setState((prev) => ({ ...prev, data: list }));
    setDragItem(null);
    setDragOverId(null);

    const service = new LearningObjectiveService();
    service.reorder(orderedIds, {
      onSuccess: () => snackbar.success("Urutan TP diperbarui"),
      onError: (err) => {
        snackbar.error(err.message || "Gagal memindahkan TP");
        refresh();
      },
    });
  };

  const handleDropSub = (
    tp: LearningObjectiveModel,
    parentSubId: string | null,
    targetSubId: string
  ) => {
    if (
      !dragItem ||
      dragItem.kind !== "sub" ||
      dragItem.tpId !== tp.id ||
      dragItem.parentSubId !== parentSubId ||
      dragItem.subId === targetSubId
    ) {
      setDragItem(null);
      setDragOverId(null);
      return;
    }

    const siblings = (tp.sub_objectives || []).filter(
      (s) => (s.parent_sub_id || null) === parentSubId
    );
    const others = (tp.sub_objectives || []).filter(
      (s) => (s.parent_sub_id || null) !== parentSubId
    );

    const fromIdx = siblings.findIndex((s) => s.id === dragItem.subId);
    const toIdx = siblings.findIndex((s) => s.id === targetSubId);
    if (fromIdx === -1 || toIdx === -1) return;

    const [moved] = siblings.splice(fromIdx, 1);
    siblings.splice(toIdx, 0, moved);

    const merged = [...siblings, ...others].map((s, idx) => ({
      id: s.id,
      parent_sub_id: s.parent_sub_id || null,
      sort_order: idx,
      name: s.name,
      is_optional: !!s.is_optional,
      status: s.status ?? true,
    }));

    setDragItem(null);
    setDragOverId(null);

    const service = new LearningObjectiveService();
    service.update(
      tp.id,
      { has_sub_assessment: true, sub_objectives: merged },
      {
        onSuccess: () => {
          snackbar.success("Urutan Sub-TP diperbarui");
          refresh();
        },
        onError: (err) => snackbar.error(err.message || "Gagal memindahkan Sub-TP"),
      }
    );
  };

  const handleDeleteTP = (item: LearningObjectiveModel) => {
    if (!window.confirm(`Yakin ingin menghapus TP "${item.name}"?`)) return;
    const service = new LearningObjectiveService();
    service.delete(item.id, {
      onSuccess: () => {
        snackbar.success("Tujuan Pembelajaran berhasil dihapus");
        refresh();
      },
      onError: (err) => snackbar.error(err.message || "Gagal menghapus TP"),
    });
  };

  // Filter berdasarkan Lingkup Materi aktif + Wajib/Opsional
  const filteredData = tableData.filter((tp) => {
    if (
      state.selectedLingkupMateri &&
      (tp.lingkup_materi || "").trim().toLowerCase() !==
        state.selectedLingkupMateri.trim().toLowerCase()
    ) {
      return false;
    }
    if (filterMandatory === "WAJIB") return !tp.is_optional;
    if (filterMandatory === "OPSIONAL") return !!tp.is_optional;
    return true;
  });

  const allItemsCount = filteredData.reduce(
    (acc, tp) => {
      acc.total += 1;
      if (tp.is_optional) acc.opsional += 1;
      else acc.wajib += 1;
      for (const s of tp.sub_objectives || []) {
        acc.total += 1;
        if (s.is_optional) acc.opsional += 1;
        else acc.wajib += 1;
      }
      return acc;
    },
    { total: 0, wajib: 0, opsional: 0 }
  );

  // Render baris inline input Sub-TP tepat di bawah parent-nya
  const renderInlineSubInputRow = (codePreview: string, depth: number) => (
    <tr className="border-b border-blue-200 bg-blue-50/70 dark:bg-blue-950/20">
      <td className="px-4 py-2.5 align-middle">
        <div className="flex items-center gap-1.5" style={{ paddingLeft: `${depth * 18}px` }}>
          <span className="text-blue-400 text-xs">└</span>
          <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-xs font-bold">
            {codePreview}
          </span>
        </div>
      </td>
      <td className="px-4 py-2.5 align-middle" colSpan={2}>
        <input
          type="text"
          value={inlineSubName}
          onChange={(e) => setInlineSubName(e.target.value)}
          onBlur={handleSaveInlineSub}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSaveInlineSub();
            if (e.key === "Escape") {
              setAddingSubFor(null);
              setInlineSubName("");
            }
          }}
          placeholder="Ketik Sub-TP di sini... (kosong = tidak jadi diinput)"
          autoFocus
          className="w-full px-3 py-1.5 rounded-xl border border-blue-300 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </td>
      <td className="px-4 py-2.5 align-middle text-right">
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            disabled={isSavingInline}
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleSaveInlineSub}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Check sx={{ fontSize: 14 }} />
            Simpan
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setAddingSubFor(null);
              setInlineSubName("");
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 text-xs font-semibold cursor-pointer"
          >
            <Close sx={{ fontSize: 14 }} />
          </button>
        </div>
      </td>
    </tr>
  );

  // Rekursif render Sub-TP bertingkat
  const renderSubRows = (
    tp: LearningObjectiveModel,
    tpNum: number,
    parentSubId: string | null,
    prefix: string,
    depth: number
  ): React.ReactNode => {
    const children = (tp.sub_objectives || []).filter(
      (s) => (s.parent_sub_id || null) === parentSubId
    );
    const isAddingHere =
      addingSubFor &&
      addingSubFor.tp.id === tp.id &&
      (addingSubFor.parentSubId || null) === parentSubId;

    return (
      <>
        {children.map((sub, idx) => {
          const code = `${prefix}.${idx + 1}`;
          const nestedCount = (tp.sub_objectives || []).filter(
            (s) => s.parent_sub_id === sub.id
          ).length;
          const isEditingThis = editingCell?.type === "sub" && editingCell.sub?.id === sub.id;

          return (
            <Fragment key={sub.id}>
              <tr
                draggable
                onDragStart={(e) => {
                  e.stopPropagation();
                  setDragItem({
                    kind: "sub",
                    tpId: tp.id,
                    parentSubId,
                    subId: sub.id,
                  });
                }}
                onDragOver={(e) => {
                  if (
                    dragItem?.kind === "sub" &&
                    dragItem.tpId === tp.id &&
                    dragItem.parentSubId === parentSubId
                  ) {
                    e.preventDefault();
                    setDragOverId(sub.id);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleDropSub(tp, parentSubId, sub.id);
                }}
                onDragEnd={() => {
                  setDragItem(null);
                  setDragOverId(null);
                }}
                className={`border-b border-slate-100 dark:border-zinc-800 hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors ${
                  dragOverId === sub.id ? "ring-2 ring-inset ring-blue-500 bg-blue-50/40" : ""
                }`}
              >
                <td className="px-4 py-3 align-middle">
                  <div
                    className="flex items-center gap-1.5"
                    style={{ paddingLeft: `${depth * 18}px` }}
                  >
                    <DragIndicator
                      sx={{ fontSize: 15 }}
                      className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing"
                    />
                    <span className="text-slate-300 dark:text-zinc-600 text-xs">└</span>
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs font-bold">
                      {code}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 align-middle">
                  {isEditingThis ? (
                    <input
                      type="text"
                      value={editingCell.value}
                      onChange={(e) =>
                        setEditingCell({ ...editingCell, value: e.target.value })
                      }
                      onBlur={handleCommitInlineEdit}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleCommitInlineEdit();
                        if (e.key === "Escape") setEditingCell(null);
                      }}
                      autoFocus
                      className="w-full px-2.5 py-1 rounded-lg border border-blue-300 dark:border-blue-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <div
                      onClick={() =>
                        setEditingCell({ type: "sub", tp, sub, value: sub.name })
                      }
                      title="Klik untuk edit teks"
                      className={`text-sm text-slate-700 dark:text-zinc-200 cursor-text hover:text-blue-600 ${
                        sub.is_optional ? "italic text-slate-500" : "font-medium"
                      }`}
                    >
                      {sub.name}
                    </div>
                  )}
                </td>
                <td className="px-3 py-3 align-middle text-center">
                  <button
                    type="button"
                    onClick={() => handleToggleOptionalSub(tp, sub)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                      sub.is_optional
                        ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                        : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        sub.is_optional ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                    />
                    {sub.is_optional ? "Opsional" : "Wajib"}
                  </button>
                </td>
                <td className="px-4 py-3 align-middle text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAddingSubFor({ tp, parentSubId: sub.id });
                        setInlineSubName("");
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-semibold cursor-pointer"
                    >
                      <Add sx={{ fontSize: 14 }} />
                      Sub-TP
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSub(tp, sub.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold cursor-pointer"
                    >
                      <DeleteOutlined sx={{ fontSize: 14 }} />
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
              {(nestedCount > 0 ||
                (addingSubFor?.tp.id === tp.id && addingSubFor.parentSubId === sub.id)) &&
                renderSubRows(tp, tpNum, sub.id, code, depth + 1)}
            </Fragment>
          );
        })}
        {isAddingHere &&
          renderInlineSubInputRow(`${prefix}.${children.length + 1}`, depth)}
      </>
    );
  };

  return (
    <div className="space-y-4">
      {/* Card 1: Konfigurasi (Periode, Mapel, Kelas, Lingkup Materi) */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Konfigurasi Tujuan Pembelajaran (TP & Sub-TP)
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Klik <b>+ Tambah TP</b> atau <b>+ Sub-TP</b> untuk langsung mengetik di tabel. Jika
              dikosongkan, baris tidak akan disimpan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Periode Akademik
            </label>
            <select
              value={activeSchoolId}
              onChange={(e) => {
                const nextPeriod = e.target.value;
                handleFilterField("id_school_information", nextPeriod);
                fetchTeachingContext(nextPeriod);
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {(ctx?.school_informations || []).map((si) => (
                <option key={si.id_school_information} value={si.id_school_information}>
                  {si.periode || si.name_school}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Lingkup Materi Aktif
            </label>
            <select
              value={state.selectedLingkupMateri || allLingkupMateri[0] || ""}
              onChange={(e) =>
                setState((prev) => ({ ...prev, selectedLingkupMateri: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl border border-blue-200 dark:border-zinc-700 bg-blue-50/50 dark:bg-zinc-800 text-sm font-bold text-blue-700 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {allLingkupMateri.length === 0 && (
                <option value="">Belum ada Lingkup Materi</option>
              )}
              {allLingkupMateri.map((lm) => (
                <option key={lm} value={lm}>
                  {lm}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Kartu Pilih Kelas sesuai jadwal yang disahkan */}
      <ScheduleClassCards
        teachingContext={ctx}
        selectedClass={state.filters.id_class}
        selectedMapel={activeMapelId}
        onSelect={(idClass, idMapel) => {
          handleFilterField("id_class", idClass);
          handleFilterField("id_mapel", idMapel);
          setState((prev) => ({ ...prev, selectedLingkupMateri: "" }));
        }}
      />

      {/* Card 2: Toolbar (2 tombol utama + Search + Filter) */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setIsAddingTP(true);
              setNewTPName("");
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
          >
            <Add sx={{ fontSize: 17 }} />
            Tambah TP
          </button>

          <div className="relative">
            <Search
              sx={{ fontSize: 17 }}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={state.search.value}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Cari deskripsi TP..."
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-800 text-xs sm:text-sm w-52 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setExpandedIds(new Set(filteredData.map((t) => t.id)))}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Buka Semua
          </button>
          <button
            type="button"
            onClick={() => setExpandedIds(new Set())}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Tutup Semua
          </button>
          <select
            value={filterMandatory}
            onChange={(e) => setFilterMandatory(e.target.value as any)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="ALL">Semua Status</option>
            <option value="WAJIB">Wajib</option>
            <option value="OPSIONAL">Opsional</option>
          </select>
        </div>
      </div>

      {/* Card 3: Hierarchical Inline Tree Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-zinc-800/60 text-slate-500 dark:text-zinc-400 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200/80 dark:border-zinc-800">
                <th className="px-4 py-3 text-left w-32">Kode</th>
                <th className="px-4 py-3 text-left">
                  Rumusan Tujuan Pembelajaran (Klik teks untuk edit langsung)
                </th>
                <th className="px-3 py-3 text-center w-32">Status</th>
                <th className="px-4 py-3 text-right w-56">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {state.isLoading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400 text-sm">
                    Memuat data Tujuan Pembelajaran...
                  </td>
                </tr>
              ) : filteredData.length === 0 && !isAddingTP ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center space-y-2">
                    <div className="text-slate-400 text-sm">
                      Belum ada Tujuan Pembelajaran pada <b>{activeLM}</b>.
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingTP(true);
                        setNewTPName("");
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Add sx={{ fontSize: 16 }} />
                      Tambah TP 1
                    </button>
                  </td>
                </tr>
              ) : (
                filteredData.map((tp, tpIdx) => {
                  const tpNum = tpIdx + 1;
                  const subs = tp.sub_objectives || [];
                  const isExpanded = expandedIds.has(tp.id);
                  const isEditingThis = editingCell?.type === "tp" && editingCell.tp.id === tp.id;

                  return (
                    <Fragment key={tp.id}>
                      <tr
                        draggable
                        onDragStart={() => setDragItem({ kind: "tp", id: tp.id })}
                        onDragOver={(e) => {
                          if (
                            dragItem?.kind === "tp" ||
                            (dragItem?.kind === "sub" && dragItem.tpId !== tp.id)
                          ) {
                            e.preventDefault();
                            setDragOverId(tp.id);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          handleDropTP(tp.id);
                        }}
                        onDragEnd={() => {
                          setDragItem(null);
                          setDragOverId(null);
                        }}
                        className={`border-b border-slate-100 dark:border-zinc-800 hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors ${
                          dragOverId === tp.id ? "ring-2 ring-inset ring-blue-500 bg-blue-50/40" : ""
                        }`}
                      >
                        <td className="px-4 py-3.5 align-middle">
                          <div className="flex items-center gap-1">
                            <DragIndicator
                              sx={{ fontSize: 16 }}
                              className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing"
                            />
                            {subs.length > 0 ? (
                              <button
                                type="button"
                                onClick={() => toggleExpand(tp.id)}
                                className="text-slate-400 hover:text-slate-700 cursor-pointer"
                              >
                                {isExpanded ? (
                                  <ExpandLess sx={{ fontSize: 18 }} />
                                ) : (
                                  <ExpandMore sx={{ fontSize: 18 }} />
                                )}
                              </button>
                            ) : (
                              <span className="w-[18px]" />
                            )}
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-blue-600 text-white font-bold text-xs">
                              {tpNum}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-middle">
                          {isEditingThis ? (
                            <input
                              type="text"
                              value={editingCell.value}
                              onChange={(e) =>
                                setEditingCell({ ...editingCell, value: e.target.value })
                              }
                              onBlur={handleCommitInlineEdit}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleCommitInlineEdit();
                                if (e.key === "Escape") setEditingCell(null);
                              }}
                              autoFocus
                              className="w-full px-2.5 py-1 rounded-lg border border-blue-300 dark:border-blue-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          ) : (
                            <div
                              onClick={() => setEditingCell({ type: "tp", tp, value: tp.name })}
                              title="Klik untuk edit teks"
                              className="font-semibold text-slate-900 dark:text-white cursor-text hover:text-blue-600"
                            >
                              {tp.name}
                            </div>
                          )}
                          <div className="text-xs text-slate-400 mt-0.5">
                            {tp.mapel?.name || "-"} • {tp.lingkup_materi || "Umum"} •{" "}
                            {tp.kelas?.name || "Semua Kelas"}
                          </div>
                        </td>
                        <td className="px-3 py-3.5 align-middle text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleOptionalTP(tp)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                              tp.is_optional
                                ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                tp.is_optional ? "bg-amber-500" : "bg-emerald-500"
                              }`}
                            />
                            {tp.is_optional ? "Opsional" : "Wajib"}
                          </button>
                        </td>
                        <td className="px-4 py-3.5 align-middle text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedIds((prev) => new Set(prev).add(tp.id));
                                setAddingSubFor({ tp, parentSubId: null });
                                setInlineSubName("");
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-semibold cursor-pointer"
                            >
                              <Add sx={{ fontSize: 14 }} />
                              Sub-TP
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTP(tp)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold cursor-pointer"
                            >
                              <DeleteOutlined sx={{ fontSize: 14 }} />
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>

                      {(isExpanded || addingSubFor?.tp.id === tp.id) &&
                        renderSubRows(tp, tpNum, null, `${tpNum}`, 1)}
                    </Fragment>
                  );
                })
              )}

              {/* Inline Row "+ Tambah TP" di paling bawah tabel */}
              {isAddingTP && (
                <tr className="border-b border-blue-200 bg-blue-50/70 dark:bg-blue-950/20">
                  <td className="px-4 py-3 align-middle">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-blue-600 text-white font-bold text-xs">
                      {filteredData.length + 1}
                    </span>
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <input
                      type="text"
                      value={newTPName}
                      onChange={(e) => setNewTPName(e.target.value)}
                      onBlur={handleCommitNewTP}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleCommitNewTP();
                        if (e.key === "Escape") {
                          setIsAddingTP(false);
                          setNewTPName("");
                        }
                      }}
                      placeholder={`Ketik TP ${filteredData.length + 1} untuk ${activeLM}... (kosong = tidak jadi diinput)`}
                      autoFocus
                      className="w-full px-3 py-1.5 rounded-xl border border-blue-300 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-3 py-3 align-middle text-center">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setNewTPOptional((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                        newTPOptional
                          ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                          : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                      }`}
                    >
                      {newTPOptional ? "Opsional" : "Wajib"}
                    </button>
                  </td>
                  <td className="px-4 py-3 align-middle text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isSavingInline}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleCommitNewTP}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Check sx={{ fontSize: 14 }} />
                        Simpan
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setIsAddingTP(false);
                          setNewTPName("");
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 text-xs font-semibold cursor-pointer"
                      >
                        <Close sx={{ fontSize: 14 }} />
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Bar */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-slate-800 dark:text-white">
            Total: {allItemsCount.total} Butir TP ({allItemsCount.wajib} Wajib,{" "}
            {allItemsCount.opsional} Opsional)
          </div>
          <div className="text-xs text-slate-400">
            Jika kolom input dikosongkan, baris otomatis batal disimpan
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsAddingTP(true);
              setNewTPName("");
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Add sx={{ fontSize: 17 }} />
            Tambah TP {filteredData.length + 1}
          </button>
          {onGoToGrades && (
            <button
              type="button"
              onClick={onGoToGrades}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Input Nilai
              <ArrowForward sx={{ fontSize: 16 }} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AcademicScoreTable;
