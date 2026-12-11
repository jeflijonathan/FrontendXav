import { useEffect, useState } from "react";
import StudentService from "@api/student/service";
import type { StudentResponseModel } from "@api/student/model";
import type { LinkedStudentModel } from "@api/parent/model";

export const toLinkedStudent = (s: StudentResponseModel): LinkedStudentModel => ({
    id: s.id,
    nis: s.nis,
    nisn: s.nisn,
    first_name: s.first_name,
    last_name: s.last_name,
});

export const formatStudentOptionLabel = (s: LinkedStudentModel): string => {
    const fullName = [s.first_name, s.last_name].filter(Boolean).join(" ");
    return `${fullName} (NIS: ${s.nis})`;
};

export const useStudentOptions = (isOpen: boolean) => {
    const [options, setOptions] = useState<LinkedStudentModel[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setLoading(true);
        const service = new StudentService();
        service.getAll(
            {
                onSuccess: (res: any) => {
                    const list: StudentResponseModel[] = res?.data || [];
                    setOptions(list.map(toLinkedStudent));
                    setLoading(false);
                },
                onError: () => {
                    setLoading(false);
                },
            },
            { params: { page: 1, limit: 500, sort: "first_name", order_by: "asc" } }
        );
    }, [isOpen]);

    return { options, loading };
};
