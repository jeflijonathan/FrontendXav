import { useForm } from "react-hook-form";
import type { CreateLearningObjectiveRequest } from "@api/learningObjective/model";
import { CreateTPDefaultValues, CreateTPValidations } from "../utils/createTPForm";

const useCreateTPForm = () => {
  const createTPForm = useForm<CreateLearningObjectiveRequest>({
    defaultValues: CreateTPDefaultValues,
    resolver: CreateTPValidations as any,
    mode: "onChange",
  });

  return { createTPForm };
};

export default useCreateTPForm;
