import { useEffect, useMemo, useState } from "react";
import EmployeeService from "@api/employee/service";
import type { EmployeeResponseModel } from "@api/employee/model";

const usePembimbingEmployees = () => {
    const employeeService = useMemo(() => new EmployeeService(), []);
    const [pembimbingEmployees, setPembimbingEmployees] = useState<EmployeeResponseModel[]>([]);

    useEffect(() => {
        employeeService.getAll(
            {
                onSuccess: (res) => {
                    const list = Array.isArray(res?.data) ? res.data : [];
                    const filtered = list.filter((emp) =>
                        (emp.user?.roles || []).some((r) => {
                            const roleName = String(r.name || "").trim().toLowerCase();
                            return (
                                roleName === "guru_pembimbing" ||
                                roleName === "pembimbing_pkl" ||
                                roleName.includes("guru_pembimbing")
                            );
                        })
                    );
                    setPembimbingEmployees(filtered);
                },
                onError: () => {},
            },
            { params: { limit: 500 } } as any
        );
    }, [employeeService]);

    return { pembimbingEmployees };
};

export default usePembimbingEmployees;
