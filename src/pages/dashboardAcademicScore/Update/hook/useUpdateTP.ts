import LearningObjectiveService from "@api/learningObjective/service";
import type { UpdateLearningObjectiveRequest } from "@api/learningObjective/model";
import { useFormContext } from "react-hook-form";
import useDashboardAcademicScoreStore from "@pages/dashboardAcademicScore/store";
import useTPList from "@pages/dashboardAcademicScore/List/hook/useTPList";
import { filterTPMapper } from "@pages/dashboardAcademicScore/List/utils/tpTableHelper";
import { formatUpdateTPPayload } from "../utils/updateTPForm";
import { snackbar } from "@utils/snackbar";
import { parseErrorDetails, formatErrorDetails } from "@utils/parseErrorDetails";

const useUpdateTP = (onSuccessClose?: () => void) => {
  const { handleSubmit, setError } = useFormContext<UpdateLearningObjectiveRequest>();
  const { state, setState } = useDashboardAcademicScoreStore();
  const { fetchTPList } = useTPList();
  const service = new LearningObjectiveService();

  const fetchDetail = (id: string) => {
    service.getById(id, {
      onSuccess: (data) => {
        setState((prev) => ({ ...prev, updateDetails: data }));
      },
      onError: (err) => {
        snackbar.error(err.message || "Gagal memuat detail TP");
      },
    });
  };

  const handleUpdate = (id: string) => {
    return handleSubmit(
      async (rawPayload) => {
        setState((prev) => ({ ...prev, isUpdateLoading: true }));
        const payload = formatUpdateTPPayload(rawPayload);

        service.update(id, payload, {
          onSuccess: () => {
            setState((prev) => ({
              ...prev,
              isUpdateLoading: false,
              updateDetails: null,
              detailError: { ...prev.detailError, update: [] },
            }));
            fetchTPList(filterTPMapper(state));
            snackbar.success("Tujuan Pembelajaran berhasil diperbarui");
            onSuccessClose?.();
          },
          onError: (err) => {
            const parsedErrors = parseErrorDetails(err.detail);
            setState((prev) => ({
              ...prev,
              isUpdateLoading: false,
              detailError: { ...prev.detailError, update: parsedErrors },
            }));
            const msg = formatErrorDetails(parsedErrors) || err.message || "Gagal memperbarui TP";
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

  return { fetchDetail, handleUpdate, isLoading: state.isUpdateLoading };
};

export default useUpdateTP;
