import { Chip, Divider, Typography } from "@mui/material";
import type { LearningObjectiveModel } from "@api/learningObjective/model";
import { getCategoryMeta } from "../List/utils/tpTableHelper";

const DetailTPContentDialog = ({ detail }: { detail: LearningObjectiveModel }) => {
  const catMeta = getCategoryMeta(detail.category);
  const guruName = detail.guru
    ? `${detail.guru.first_name} ${detail.guru.last_name || ""}`.trim()
    : "-";

  return (
    <div className="space-y-4">
      <div>
        <Typography variant="caption" color="text.secondary">
          Nama Tujuan Pembelajaran (TP)
        </Typography>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {detail.name}
        </Typography>
      </div>

      <div className="flex flex-wrap gap-2">
        <Chip label={catMeta.label} color={catMeta.color} size="small" />
        <Chip
          label={detail.status ? "Aktif" : "Non Aktif"}
          color={detail.status ? "success" : "error"}
          size="small"
          variant="outlined"
        />
        <Chip
          label={detail.has_sub_assessment ? "Menggunakan Sub-TP" : "Penilaian Langsung TP"}
          color={detail.has_sub_assessment ? "info" : "default"}
          size="small"
          variant="outlined"
        />
      </div>

      <Divider />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div>
          <Typography variant="caption" color="text.secondary">
            Mata Pelajaran
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {detail.mapel?.name || "-"}
          </Typography>
        </div>
        <div>
          <Typography variant="caption" color="text.secondary">
            Kelas
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {detail.kelas?.name || "Semua Kelas yang Diampu"}
          </Typography>
        </div>
        <div>
          <Typography variant="caption" color="text.secondary">
            Lingkup Materi
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {detail.lingkup_materi || "-"}
          </Typography>
        </div>
        <div>
          <Typography variant="caption" color="text.secondary">
            Guru Pengampu
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {guruName}
          </Typography>
        </div>
      </div>

      {detail.has_sub_assessment && (
        <>
          <Divider />
          <div>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              Daftar Sub Tujuan Pembelajaran ({detail.sub_objectives?.length || 0})
            </Typography>
            {detail.sub_objectives?.length ? (
              <ul className="list-disc pl-5 space-y-1 text-sm">
                {detail.sub_objectives.map((sub) => (
                  <li key={sub.id}>{sub.name}</li>
                ))}
              </ul>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Belum ada Sub-TP.
              </Typography>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DetailTPContentDialog;
