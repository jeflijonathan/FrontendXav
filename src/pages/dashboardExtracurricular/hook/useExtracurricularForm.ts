import { useEffect, useState } from "react";
import { CategoryExtraService, type CategoryExtraResponseModel } from "@api/schedule/service";
import EmployeeService from "@api/employee/service";
import type { EmployeeResponseModel } from "@api/employee/model";
import ExtracurricularService from "@api/extracurricular/service";
import type {
    ExtracurricularCreateRequest,
    ExtracurricularResponseModel,
    ExtracurricularUpdateRequest,
} from "@api/extracurricular/model";
import { snackbar } from "@utils/snackbar";

const categoryExtraService = new CategoryExtraService();
const employeeService = new EmployeeService();
const extraService = new ExtracurricularService();

export const useExtracurricularForm = () => {
    const [categoryExtras, setCategoryExtras] = useState<CategoryExtraResponseModel[]>([]);
    const [employees, setEmployees] = useState<EmployeeResponseModel[]>([]);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        categoryExtraService.getAll({
            onSuccess: (data) => setCategoryExtras(data || []),
            onError: () => {},
        });
        employeeService.getAll(
            {
                onSuccess: (res) => setEmployees(res.data || []),
                onError: () => {},
            },
            { params: { limit: 200 } }
        );
    }, []);

    const saveExtracurricular = async (
        editing: ExtracurricularResponseModel | null,
        payload: ExtracurricularCreateRequest | ExtracurricularUpdateRequest,
        onDone: () => void
    ) => {
        setSubmitting(true);
        if (editing) {
            await extraService.update(editing.id_extracurricular, payload, {
                onSuccess: () => {
                    snackbar.success("Data ekstrakurikuler berhasil diperbarui!");
                    onDone();
                },
                onError: (err) => snackbar.error(err.message || "Gagal memperbarui data"),
                onFullfilled: () => setSubmitting(false),
            });
        } else {
            await extraService.create(payload as ExtracurricularCreateRequest, {
                onSuccess: () => {
                    snackbar.success("Data ekstrakurikuler berhasil ditambahkan!");
                    onDone();
                },
                onError: (err) => snackbar.error(err.message || "Gagal menambah data"),
                onFullfilled: () => setSubmitting(false),
            });
        }
    };

    const deleteExtracurricular = async (id: string, onDone: () => void) => {
        setSubmitting(true);
        await extraService.remove(id, {
            onSuccess: () => {
                snackbar.success("Ekstrakurikuler berhasil dihapus.");
                onDone();
            },
            onError: (err) => snackbar.error(err.message || "Gagal menghapus data"),
            onFullfilled: () => setSubmitting(false),
        });
    };

    return {
        categoryExtras,
        employees,
        submitting,
        saveExtracurricular,
        deleteExtracurricular,
    };
};
