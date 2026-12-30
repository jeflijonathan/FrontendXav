import { useFormContext } from "react-hook-form";
import useDashboardEffectiveHoursStore from "../../store";
import EffectiveWeekService from "@api/effectiveweek/service";
import { snackbar } from "@utils/snackbar";
import type { CreateAllocationFormData } from "../utils/createAllocationForm";

export const useCreateAllocation = () => {
  const { handleSubmit, reset } = useFormContext<CreateAllocationFormData>();
  const { state, setState } = useDashboardEffectiveHoursStore();
  const service = new EffectiveWeekService();

  const handleCreate = (onSuccessCallback?: () => void) => {
    return handleSubmit(
      async (payload) => {
        if (!payload.id_majors || payload.id_majors.length === 0) {
          snackbar.error("Minimal 1 jurusan harus dipilih");
          return;
        }

        const selectedMajors = payload.id_majors;

        // Validasi kesesuaian tingkat kelas dengan master mata pelajaran
        const selectedSubject = state.subjectsList.find((s) => s.id === payload.id_subject);
        const normKelas = (val?: string) =>
          (val || "").trim().toUpperCase().replace(/KELAS/g, "").trim();
        const subjKelas = normKelas(selectedSubject?.kelas);
        const reqKelas = normKelas(payload.kelas);
        if (subjKelas && reqKelas && subjKelas !== reqKelas) {
          snackbar.error(
            `${selectedSubject?.name || "Mata pelajaran ini"} dikhususkan untuk Kelas ${subjKelas}, tidak dapat dimasukkan ke Kelas ${reqKelas}.`
          );
          return;
        }

        // Cek duplikat: hanya blokir jika (mapel sama + kelas sama + ada jurusan yang sama/bentrok)
        const selectedMajorSet = new Set(selectedMajors.map((m) => String(m).trim()));
        const existing = state.data.find((d) => {
          if (d.id_subject !== payload.id_subject) return false;
          if (normKelas(d.kelas) !== reqKelas) return false;
          const existingMajors =
            Array.isArray(d.id_majors) && d.id_majors.length > 0
              ? d.id_majors.map((m) => String(m).trim())
              : d.id_major
              ? [String(d.id_major).trim()]
              : [];
          if (existingMajors.length === 0 && selectedMajorSet.size === 0) return true;
          return existingMajors.some((m) => selectedMajorSet.has(m));
        });

        if (existing) {
          const subjectName =
            state.subjectsList.find((s) => s.id === payload.id_subject)?.name ||
            "Mata pelajaran ini";
          snackbar.error(
            `${subjectName} di Kelas ${payload.kelas} untuk jurusan yang dipilih sudah ada dalam alokasi. Gunakan tabel untuk mengubah alokasinya.`
          );
          return;
        }

        setState((prev) => ({ ...prev, isCreateLoading: true }));

        try {
          const reqData = {
            id_subject: payload.id_subject,
            id_school_information: state.selectedSchoolInfoId || undefined,
            id_major: selectedMajors[0] || null,
            id_majors: selectedMajors,
            kelas: payload.kelas,
            Alokasi_Intrakurikuler: Number(payload.Alokasi_Intrakurikuler ?? 0),
            Alokasi_Kokurikuler: Number(payload.Alokasi_Kokurikuler ?? 0),
            rombel: `Kelas ${payload.kelas}`,
          };

          await new Promise<void>((resolve, reject) => {
            service.create(reqData, {
              onSuccess: () => resolve(),
              onError: (err: any) => reject(new Error(err.message || "Gagal menyimpan alokasi")),
            });
          });

          // Refresh data dari backend
          service.getAll(
            {
              onSuccess: (res: any) => {
                setState((prev) => ({
                  ...prev,
                  data: res?.data || [],
                  isCreateLoading: false,
                }));
              },
              onError: () => {
                setState((prev) => ({ ...prev, isCreateLoading: false }));
              },
            },
            { params: state.selectedSchoolInfoId ? { id_school_information: state.selectedSchoolInfoId } : {} }
          );

          snackbar.success("Alokasi beban mengajar berhasil ditambahkan");
          reset();
          onSuccessCallback?.();
        } catch (err: any) {
          setState((prev) => ({ ...prev, isCreateLoading: false }));
          snackbar.error(err.message || "Gagal menambahkan alokasi beban mengajar");
        }
      },
      (errors) => {
        const firstError = Object.values(errors)[0]?.message;
        snackbar.error((firstError as string) || "Mohon lengkapi formulir alokasi dengan benar.");
      }
    )();
  };

  return { handleCreate };
};

export default useCreateAllocation;
