import { useEffect, useState } from "react";
import LearningObjectiveService from "@api/learningObjective/service";
import type { LearningObjectiveModel } from "@api/learningObjective/model";
import { snackbar } from "@utils/snackbar";

export const useDetailTP = (id: string, isOpen: boolean) => {
  const [detail, setDetail] = useState<LearningObjectiveModel | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !id) return;
    setIsLoading(true);
    const service = new LearningObjectiveService();
    service.getById(id, {
      onSuccess: (data) => {
        setDetail(data);
        setIsLoading(false);
      },
      onError: (err) => {
        snackbar.error(err.message || "Gagal memuat detail TP");
        setIsLoading(false);
      },
    });
  }, [id, isOpen]);

  return { detail, isLoading };
};
