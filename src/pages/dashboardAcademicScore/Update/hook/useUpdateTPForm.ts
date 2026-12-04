import { useForm } from "react-hook-form";
import type { UpdateLearningObjectiveRequest } from "@api/learningObjective/model";
import { CreateTPDefaultValues } from "../../Create/utils/createTPForm";
import { UpdateTPValidations } from "../utils/updateTPForm";

const useUpdateTPForm = () => {
  const updateTPForm = useForm<UpdateLearningObjectiveRequest>({
    defaultValues: CreateTPDefaultValues,
    resolver: UpdateTPValidations as any,
    mode: "onChange",
  });

  return { updateTPForm };
};

export default useUpdateTPForm;
