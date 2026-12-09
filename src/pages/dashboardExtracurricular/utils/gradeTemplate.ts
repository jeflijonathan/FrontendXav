import type { ExtracurricularPredikat } from "@api/extracurricular/model";

export const PREDIKAT_OPTIONS: Array<{
    value: ExtracurricularPredikat;
    label: string;
    templateSuffix: string;
}> = [
    { value: "amat_baik", label: "Amat Baik", templateSuffix: "amat baik" },
    { value: "baik", label: "Baik", templateSuffix: "baik" },
    { value: "cukup_baik", label: "Cukup Baik", templateSuffix: "cukup baik" },
];

export function generateExtracurricularDescription(
    tpText: string,
    predikat: ExtracurricularPredikat
): string {
    const clean = (tpText || "").trim().replace(/\.+$/, "");
    if (!clean) return "";
    const lowerFirst = clean.charAt(0).toLowerCase() + clean.slice(1);
    const suffix =
        PREDIKAT_OPTIONS.find((p) => p.value === predikat)?.templateSuffix || "baik";
    return `Peserta didik mampu ${lowerFirst} dengan ${suffix}.`;
}
