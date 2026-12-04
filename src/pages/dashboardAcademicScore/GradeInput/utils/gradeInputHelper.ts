import type {
  GradeSheetTPModel,
  GradeSheetScoreModel,
  SemesterScoreModel,
  GradeSheetStudentModel,
} from "@api/learningObjective/model";

export interface LedgerColumn {
  key: string;
  id_tp: string;
  id_sub_tp: string | null;
  tpName: string;
  subName: string | null;
  lingkupMateri: string;
  hasSub: boolean;
  isOptional: boolean;
}

export interface LingkupGroup {
  lingkupMateri: string;
  tps: Array<{
    tp: GradeSheetTPModel;
    columns: LedgerColumn[];
  }>;
  colSpan: number;
}

export interface HierarchicalTPRow {
  key: string;
  code: string;
  depth: number;
  id_tp: string;
  id_sub_tp: string | null;
  name: string;
  lingkupMateri: string;
  isOptional: boolean;
  isParentWithSubs: boolean;
  childKeys: Array<{ id_tp: string; id_sub_tp: string | null }>;
}

export const makeScoreKey = (
  id_student: string,
  id_tp: string,
  id_sub_tp?: string | null
): string => `${id_student}__${id_tp}__${id_sub_tp || "DIRECT"}`;

export const makeSemesterKey = (
  id_student: string,
  term: "ganjil" | "genap" | "uts" | "uas"
): string => `${id_student}__SEM_${term.toUpperCase()}`;

export const buildScoreMap = (
  scores: GradeSheetScoreModel[],
  semesterScores: SemesterScoreModel[] = []
): Record<string, string> => {
  const map: Record<string, string> = {};
  for (const s of scores) {
    const k = makeScoreKey(s.id_student, s.id_tp, s.id_sub_tp);
    map[k] = s.score !== null && s.score !== undefined ? String(s.score) : "";
  }
  for (const sem of semesterScores) {
    map[makeSemesterKey(sem.id_student, "ganjil")] =
      sem.semester_ganjil !== null && sem.semester_ganjil !== undefined
        ? String(sem.semester_ganjil)
        : "";
    map[makeSemesterKey(sem.id_student, "genap")] =
      sem.semester_genap !== null && sem.semester_genap !== undefined
        ? String(sem.semester_genap)
        : "";
    map[makeSemesterKey(sem.id_student, "uts")] =
      sem.nilai_uts !== null && sem.nilai_uts !== undefined ? String(sem.nilai_uts) : "";
    map[makeSemesterKey(sem.id_student, "uas")] =
      sem.nilai_uas !== null && sem.nilai_uas !== undefined ? String(sem.nilai_uas) : "";
  }
  return map;
};

export const buildFormatifMatrix = (
  tps: GradeSheetTPModel[]
): {
  lingkupGroups: LingkupGroup[];
  flatColumns: LedgerColumn[];
  totalFormatifCols: number;
} => {
  const flatColumns: LedgerColumn[] = [];
  const lingkupMap = new Map<string, GradeSheetTPModel[]>();

  for (const tp of tps) {
    const lm = tp.lingkup_materi?.trim() || "Lingkup Materi 1";
    if (!lingkupMap.has(lm)) lingkupMap.set(lm, []);
    lingkupMap.get(lm)!.push(tp);
  }

  const lingkupGroups: LingkupGroup[] = [];
  let totalFormatifCols = 0;

  lingkupMap.forEach((groupTPs, lmName) => {
    const tpEntries: LingkupGroup["tps"] = [];
    let lmColSpan = 0;

    for (const tp of groupTPs) {
      const activeSubs = (tp.sub_objectives || []).filter((s) => s.status !== false);
      const cols: LedgerColumn[] = [];

      if (tp.has_sub_assessment && activeSubs.length > 0) {
        for (const sub of activeSubs) {
          const col: LedgerColumn = {
            key: `${tp.id}__${sub.id}`,
            id_tp: tp.id,
            id_sub_tp: sub.id,
            tpName: tp.name,
            subName: sub.name,
            lingkupMateri: lmName,
            hasSub: true,
            isOptional: Boolean(sub.is_optional ?? tp.is_optional),
          };
          cols.push(col);
          flatColumns.push(col);
        }
      } else {
        const col: LedgerColumn = {
          key: `${tp.id}__DIRECT`,
          id_tp: tp.id,
          id_sub_tp: null,
          tpName: tp.name,
          subName: null,
          lingkupMateri: lmName,
          hasSub: false,
          isOptional: Boolean(tp.is_optional),
        };
        cols.push(col);
        flatColumns.push(col);
      }

      lmColSpan += cols.length;
      tpEntries.push({ tp, columns: cols });
    }

    totalFormatifCols += lmColSpan;
    lingkupGroups.push({
      lingkupMateri: lmName,
      tps: tpEntries,
      colSpan: lmColSpan,
    });
  });

  return { lingkupGroups, flatColumns, totalFormatifCols };
};

/**
 * Membangun daftar baris hierarkis (TP 1 -> 1.1 -> 1.1.1 -> 1.2 -> TP 2)
 * untuk tampilan Input Nilai Formatif per siswa.
 */
export const buildHierarchicalTPRows = (tps: GradeSheetTPModel[]): HierarchicalTPRow[] => {
  const rows: HierarchicalTPRow[] = [];

  tps.forEach((tp, tpIdx) => {
    const tpNum = tpIdx + 1;
    const activeSubs = (tp.sub_objectives || []).filter((s) => s.status !== false);
    const hasSubs = tp.has_sub_assessment && activeSubs.length > 0;

    rows.push({
      key: `${tp.id}__ROOT`,
      code: `TP ${tpNum}`,
      depth: 0,
      id_tp: tp.id,
      id_sub_tp: null,
      name: tp.name,
      lingkupMateri: tp.lingkup_materi?.trim() || "Lingkup Materi 1",
      isOptional: Boolean(tp.is_optional),
      isParentWithSubs: hasSubs,
      childKeys: hasSubs ? activeSubs.map((s) => ({ id_tp: tp.id, id_sub_tp: s.id })) : [],
    });

    if (hasSubs) {
      const subByParent = new Map<string | null, typeof activeSubs>();
      for (const s of activeSubs) {
        const p = s.parent_sub_id || null;
        if (!subByParent.has(p)) subByParent.set(p, []);
        subByParent.get(p)!.push(s);
      }

      const walkSubs = (parentId: string | null, prefix: string, depth: number) => {
        const children = subByParent.get(parentId) || [];
        children.forEach((sub, idx) => {
          const code = `${prefix}.${idx + 1}`;
          const nested = subByParent.get(sub.id) || [];
          rows.push({
            key: `${tp.id}__${sub.id}`,
            code,
            depth,
            id_tp: tp.id,
            id_sub_tp: sub.id,
            name: sub.name,
            lingkupMateri: tp.lingkup_materi?.trim() || "Lingkup Materi 1",
            isOptional: Boolean(sub.is_optional),
            isParentWithSubs: nested.length > 0,
            childKeys: nested.map((n) => ({ id_tp: tp.id, id_sub_tp: n.id })),
          });
          if (nested.length > 0) {
            walkSubs(sub.id, code, depth + 1);
          }
        });
      };

      walkSubs(null, `${tpNum}`, 1);
    }
  });

  return rows;
};

export const parseScoreValue = (raw: string): number | null => {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const num = Number(trimmed);
  if (Number.isNaN(num)) return null;
  if (num < 0) return 0;
  if (num > 100) return 100;
  return num;
};

/**
 * Kalkulasi Sumatif per Lingkup Materi (LM) dan Sumatif Akhir Formatif:
 * - Status WAJIB (!isOptional): jika siswa sudah memiliki minimal 1 nilai di LM,
 *   butir Wajib yang kosong dihitung sebagai 0 dan tetap masuk pembagi.
 * - Status OPSIONAL (isOptional): hanya dihitung (nilai & pembagi) jika ada nilainya.
 * - Sumatif Akhir = total nilai LM yang terisi / jumlah LM yang terisi.
 */
export const calculateStudentSummary = (
  studentId: string,
  lingkupGroups: LingkupGroup[],
  scoreDrafts: Record<string, string>
): {
  lmValues: Array<number | null>;
  sumatifAkhir: number | null;
} => {
  const lmValues: Array<number | null> = [];

  for (const lg of lingkupGroups) {
    // Cek apakah siswa sudah punya minimal 1 nilai terisi di LM ini
    const hasAnyInputInLM = lg.tps.some(({ columns }) =>
      columns.some(
        (col) =>
          parseScoreValue(scoreDrafts[makeScoreKey(studentId, col.id_tp, col.id_sub_tp)] ?? "") !==
          null
      )
    );

    if (!hasAnyInputInLM) {
      lmValues.push(null);
      continue;
    }

    const tpScores: number[] = [];

    for (const { columns } of lg.tps) {
      const colNums: number[] = [];
      for (const col of columns) {
        const raw = scoreDrafts[makeScoreKey(studentId, col.id_tp, col.id_sub_tp)] ?? "";
        const val = parseScoreValue(raw);
        if (val !== null) {
          colNums.push(val);
        } else if (!col.isOptional) {
          // Butir Wajib yang belum diisi dihitung 0
          colNums.push(0);
        }
      }
      if (colNums.length > 0) {
        const tpAvg = colNums.reduce((a, b) => a + b, 0) / colNums.length;
        tpScores.push(tpAvg);
      }
    }

    if (tpScores.length > 0) {
      const lmAvg = tpScores.reduce((a, b) => a + b, 0) / tpScores.length;
      lmValues.push(Number(lmAvg.toFixed(1)));
    } else {
      lmValues.push(null);
    }
  }

  const validLms = lmValues.filter((v): v is number => v !== null);
  const sumatifAkhir =
    validLms.length > 0
      ? Number((validLms.reduce((a, b) => a + b, 0) / validLms.length).toFixed(1))
      : null;

  return { lmValues, sumatifAkhir };
};

export const getPredikatMutu = (score: number | null): string => {
  if (score === null) return "-";
  if (score >= 86) return "A (Amat Baik)";
  if (score >= 75) return "B (Baik)";
  if (score >= 60) return "C (Cukup)";
  return "D (Perlu Bimbingan)";
};

export const calculateStudentFormatifStats = (
  studentId: string,
  flatColumns: LedgerColumn[],
  scoreDrafts: Record<string, string>,
  kkm = 75
) => {
  let filledCount = 0;
  let countedTotal = 0;
  let totalScore = 0;
  let wajibTotal = 0;
  let wajibPass = 0;
  let opsionalCount = 0;
  let opsionalFilled = 0;

  const hasAnyScore = flatColumns.some(
    (col) =>
      parseScoreValue(scoreDrafts[makeScoreKey(studentId, col.id_tp, col.id_sub_tp)] ?? "") !== null
  );

  for (const col of flatColumns) {
    if (col.isOptional) opsionalCount++;
    else wajibTotal++;

    const raw = scoreDrafts[makeScoreKey(studentId, col.id_tp, col.id_sub_tp)] ?? "";
    const val = parseScoreValue(raw);
    if (val !== null) {
      filledCount++;
      countedTotal++;
      totalScore += val;
      if (col.isOptional) opsionalFilled++;
      else if (val >= kkm) wajibPass++;
    } else if (!col.isOptional && hasAnyScore) {
      // Butir Wajib kosong dihitung 0 dalam pembagi & akumulasi jika siswa sudah mulai dinilai
      countedTotal++;
    }
  }

  const rataRataFormatif =
    countedTotal > 0 ? Number((totalScore / countedTotal).toFixed(1)) : null;
  const kkmCompliancePct =
    wajibTotal > 0 ? Math.round((wajibPass / wajibTotal) * 100) : 0;

  const utsVal = parseScoreValue(scoreDrafts[makeSemesterKey(studentId, "uts")] ?? "");
  const uasVal = parseScoreValue(scoreDrafts[makeSemesterKey(studentId, "uas")] ?? "");

  // Estimasi nilai akhir: 50% Formatif + 25% UTS + 25% UAS (adaptif jika UTS/UAS belum diisi)
  let estimasiAkhir: number | null = null;
  if (rataRataFormatif !== null && utsVal !== null && uasVal !== null) {
    estimasiAkhir = Number((rataRataFormatif * 0.5 + utsVal * 0.25 + uasVal * 0.25).toFixed(1));
  } else if (rataRataFormatif !== null) {
    const parts: Array<{ w: number; v: number }> = [{ w: 0.5, v: rataRataFormatif }];
    if (utsVal !== null) parts.push({ w: 0.25, v: utsVal });
    if (uasVal !== null) parts.push({ w: 0.25, v: uasVal });
    const wSum = parts.reduce((acc, p) => acc + p.w, 0);
    estimasiAkhir = Number(
      (parts.reduce((acc, p) => acc + p.w * p.v, 0) / wSum).toFixed(1)
    );
  }

  return {
    filledCount,
    totalCount: flatColumns.length,
    totalScore: Number(totalScore.toFixed(1)),
    maxPoints: (wajibTotal + opsionalFilled) * 100,
    rataRataFormatif,
    wajibTotal,
    opsionalCount,
    kkmCompliancePct,
    utsVal,
    uasVal,
    estimasiAkhir,
    predikat: getPredikatMutu(estimasiAkhir),
  };
};

export const calculateClassLMSummary = (
  students: GradeSheetStudentModel[],
  lingkupGroups: LingkupGroup[],
  scoreDrafts: Record<string, string>
) => {
  return lingkupGroups.map((lg, lmIdx) => {
    const studentAvgs: number[] = [];
    for (const st of students) {
      const { lmValues } = calculateStudentSummary(st.id, [lg], scoreDrafts);
      if (lmValues[0] !== null) studentAvgs.push(lmValues[0]);
    }
    const classAvg =
      studentAvgs.length > 0
        ? Number((studentAvgs.reduce((a, b) => a + b, 0) / studentAvgs.length).toFixed(1))
        : null;

    return {
      code: `LM-${String(lmIdx + 1).padStart(2, "0")}`,
      lingkupMateri: lg.lingkupMateri,
      tpCount: lg.tps.length,
      tpNames: lg.tps.map((t) => t.tp.name),
      classAvg,
      filledStudents: studentAvgs.length,
      totalStudents: students.length,
    };
  });
};
