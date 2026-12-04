import LearningObjectiveService from "@api/learningObjective/service";
import type { CreateLearningObjectiveRequest } from "@api/learningObjective/model";
import { useFormContext } from "react-hook-form";
import useDashboardAcademicScoreStore from "@pages/dashboardAcademicScore/store";
import useTPList from "@pages/dashboardAcademicScore/List/hook/useTPList";
import { filterTPMapper } from "@pages/dashboardAcademicScore/List/utils/tpTableHelper";
import { formatTPPayload } from "../utils/createTPForm";
import { snackbar } from "@utils/snackbar";
import { parseErrorDetails, formatErrorDetails } from "@utils/parseErrorDetails";

const useCreateTP = (onSuccessClose?: () => void) => {
  const { handleSubmit, setError } = useFormContext<CreateLearningObjectiveRequest>();
  const { state, setState } = useDashboardAcademicScoreStore();
  const { fetchTPList } = useTPList();
  const service = new LearningObjectiveService();

  const handleCreate = () => {
    return handleSubmit(
      async (rawPayload) => {
        setState((prev) => ({ ...prev, isCreateLoading: true }));
        const payload = formatTPPayload(rawPayload);

        service.create(payload, {
          onSuccess: () => {
            setState((prev) => ({
              ...prev,
              isCreateLoading: false,
              detailError: { ...prev.detailError, create: [] },
            }));
            fetchTPList(filterTPMapper(state));
            snackbar.success("Tujuan Pembelajaran berhasil dibuat");
            onSuccessClose?.();
          },
          onError: (err) => {
            const parsedErrors = parseErrorDetails(err.detail);
            setState((prev) => ({
              ...prev,
              isCreateLoading: false,
              detailError: { ...prev.detailError, create: parsedErrors },
            }));
            const msg = formatErrorDetails(parsedErrors) || err.message || "Gagal menyimpan TP";
            snackbar.error(msg);
            setError("root.serverError", { type: "server", message: msg });
          },
        });
      },
      (validationErrors) => {
        const firstMsg = Object.values(validationErrors)
          .map((e: any) => e?.message)
          .filter(Boolean)[0];
        if (firstMsg) {
          snackbar.error(`Validasi gagal: ${firstMsg}`);
        }
      }
    )();
  };

  return { handleCreate, isLoading: state.isCreateLoading };
};

export default useCreateTP;
