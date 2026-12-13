import { useFormContext } from "react-hook-form";
import type { CreateClassRequestModel } from "@api/class/model";
import ClassService from "@api/class/service";
import useDashboardClassStore from "../../store";
import useClassList from "../../List/hook/useClassList";
import { filterClassMapper } from "../../List/utils/FilterClassMapper";
import { snackbar } from "@utils/snackbar";
import { parseErrorDetails, formatErrorDetails } from "@utils/parseErrorDetails";
import { generateClassName } from "../../utils/classNameHelper";

const useCreateClass = () => {
    const { handleSubmit, setError, reset } = useFormContext<CreateClassRequestModel>();
    const { state, setState } = useDashboardClassStore();
    const { fetchClassList } = useClassList();
    const service = new ClassService();

    const handleCreate = (onSuccessCallback?: () => void) => {
        return handleSubmit(async (payload) => {
            setState((prev) => ({ ...prev, isCreateLoading: true }));

            // Calculate auto-generated class name
            const majorObj = state.majors.find((m) => m.id_major === payload.id_major);
            const autoName = majorObj
                ? generateClassName(payload.kelas || "10", majorObj.name, state.data, majorObj.id_major)
                : (payload.kelas || "10");

            // Master Kelas: pure class master without period/guardian duplication
            const finalPayload: CreateClassRequestModel = {
                ...payload,
                name: autoName,
                id_school_information: null,
                id_class_guardian: null,
            };

            await service.create(finalPayload, {
                onSuccess: () => {
                    setState((prev) => ({
                        ...prev,
                        isCreateLoading: false,
                        detailError: { ...prev.detailError, create: [] },
                    }));
                    fetchClassList(filterClassMapper(state));
                    snackbar.success("Kelas berhasil ditambahkan");
                    reset();
                    if (onSuccessCallback) onSuccessCallback();
                },
                onError: (err: any) => {
                    const { detail, message } = err;
                    const parsedErrors = parseErrorDetails(detail);

                    setState((prev) => ({
                        ...prev,
                        isCreateLoading: false,
                        detailError: { ...prev.detailError, create: parsedErrors },
                    }));

                    const errMsg = parsedErrors.length > 0 ? formatErrorDetails(parsedErrors) : (message || "Gagal menambahkan kelas");
                    setError("root.serverError", {
                        type: "server",
                        message: errMsg,
                    });
                    snackbar.error(errMsg);
                },
            });
        })();
    };

    return { handleCreate };
};

export default useCreateClass;
