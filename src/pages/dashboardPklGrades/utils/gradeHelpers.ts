import type { InternshipGradeTpItemModel } from "@api/internshipSupervisor/model";

export function formatTpPhrase(title: string): string {
    const cleaned = (title || "").trim().replace(/\.+$/, "");
    if (!cleaned) return "tujuan pembelajaran";
    if (cleaned.length > 1 && /[A-Z]/.test(cleaned[0]) && /[a-z]/.test(cleaned[1])) {
        return cleaned[0].toLowerCase() + cleaned.slice(1);
    }
    return cleaned;
}

export function buildTpDescription(title: string, score?: number | null): string {
    if (score === null || score === undefined || Number.isNaN(score)) return "";
    const tpText = formatTpPhrase(title);
    if (score > 90) {
        return `Siswa mampu ${tpText} dengan sangat baik.`;
    }
    if (score >= 81) {
        return `Siswa mampu ${tpText} dengan baik.`;
    }
    if (score >= 75) {
        return `Siswa mampu ${tpText} dengan cukup baik.`;
    }
    return `Siswa kurang baik dalam ${tpText} sesuai target industri.`;
}

export function getScorePredicateColor(
    score?: number | null
): "success" | "primary" | "warning" | "error" | "default" {
    if (score === null || score === undefined || Number.isNaN(score)) return "default";
    if (score > 90) return "success";
    if (score >= 81) return "primary";
    if (score >= 75) return "warning";
    return "error";
}

function recomputeNodeRecursive<
    T extends {
        id: string;
        code: string;
        title: string;
        ketercapaian?: string;
        score?: number | null;
        sub_items?: T[];
    },
>(node: T, code: string): T {
    const childrenIn = node.sub_items || [];
    const childrenOut = childrenIn.map((child, cIdx) =>
        recomputeNodeRecursive(child, `${code}.${cIdx + 1}`)
    );

    let nodeScore: number | null = null;
    if (childrenOut.length > 0) {
        const valid = childrenOut
            .map((c) => c.score)
            .filter((v): v is number => v !== null && v !== undefined && !Number.isNaN(v));
        if (valid.length > 0) {
            nodeScore = Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 100) / 100;
        }
    } else if (node.score !== null && node.score !== undefined && !Number.isNaN(node.score)) {
        nodeScore = Math.round(Number(node.score) * 100) / 100;
    }

    const ketercapaian = nodeScore !== null ? (nodeScore >= 75 ? "Ya" : "Tidak") : "";

    return {
        ...node,
        code,
        ketercapaian,
        score: nodeScore,
        sub_items: childrenOut,
    };
}

export function recomputeTpItems(items: InternshipGradeTpItemModel[]): {
    items: InternshipGradeTpItemModel[];
    finalScore: number | null;
} {
    const tpScores: number[] = [];

    const nextItems = items.map((tp, idx) => {
        const recomputed = recomputeNodeRecursive(tp, String(idx + 1));
        if (recomputed.score !== null && recomputed.score !== undefined) {
            tpScores.push(recomputed.score);
        }
        return {
            ...recomputed,
            description: buildTpDescription(recomputed.title, recomputed.score),
        };
    });

    const finalScore =
        tpScores.length > 0
            ? Math.round((tpScores.reduce((a, b) => a + b, 0) / tpScores.length) * 100) / 100
            : null;

    return { items: nextItems, finalScore };
}
