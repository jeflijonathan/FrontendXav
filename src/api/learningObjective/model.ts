// ─── Sub Tujuan Pembelajaran ─────────────────────────────────────────────────
export interface SubObjectiveModel {
  id: string;
  id_tp: string;
  parent_sub_id?: string | null;
  sort_order?: number;
  name: string;
  is_optional?: boolean;
  status: boolean;
  created_at?: string;
  updated_at?: string;
}

// ─── Tujuan Pembelajaran ──────────────────────────────────────────────────────
export interface LearningObjectiveModel {
  id: string;
  name: string;
  category: "FORMATIF" | "SUMATIF_LM" | "SUMATIF_AS";
  lingkup_materi?: string | null;
  id_mapel: string;
  id_class?: string | null;
  id_guru: string;
  id_school_information: string;
  has_sub_assessment: boolean;
  is_optional?: boolean;
  sort_order?: number;
  status: boolean;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  mapel?: { id_subject: string; name: string; code_subject?: string } | null;
  kelas?: { id_class: string; name: string; kelas: number } | null;
  guru?: { id: string; first_name: string; last_name?: string } | null;
  sub_objectives: SubObjectiveModel[];
}

// ─── Create / Update DTO ──────────────────────────────────────────────────────
export interface SubObjectiveInputModel {
  id?: string;
  parent_sub_id?: string | null;
  sort_order?: number;
  name: string;
  is_optional?: boolean;
  status?: boolean;
}

export interface CreateLearningObjectiveRequest {
  name: string;
  category?: "FORMATIF" | "SUMATIF_LM" | "SUMATIF_AS";
  lingkup_materi?: string;
  id_mapel: string;
  id_class?: string;
  id_school_information: string;
  has_sub_assessment?: boolean;
  is_optional?: boolean;
  sort_order?: number;
  status?: boolean;
  sub_objectives?: SubObjectiveInputModel[];
}

export type UpdateLearningObjectiveRequest = Partial<CreateLearningObjectiveRequest>;

// ─── Teaching Context ─────────────────────────────────────────────────────────
export interface TeachingContextSubjectModel {
  id_subject: string;
  name: string;
  code_subject?: string;
  kelas?: number;
}

export interface TeachingContextClassModel {
  id_class: string;
  name: string;
  kelas: number;
}

export interface SubjectClassLinkModel {
  id_classroom: string;
  id_subject: string;
  id_class: string;
  subject_name: string;
  class_name: string;
  kelas: number;
}

export interface TeachingContextSchoolInfo {
  id_school_information: string;
  name_school: string;
  periode?: string;
}

export interface TeachingContextModel {
  guru: {
    id: string;
    first_name: string;
    last_name?: string;
    niy?: string;
  };
  school_informations: TeachingContextSchoolInfo[];
  active_school_information_id: string;
  subjects: TeachingContextSubjectModel[];
  classes: TeachingContextClassModel[];
  subject_class_links: SubjectClassLinkModel[];
}

// ─── Grade Sheet ──────────────────────────────────────────────────────────────
export interface GradeSheetTPModel {
  id: string;
  name: string;
  category: string;
  lingkup_materi?: string | null;
  is_optional?: boolean;
  has_sub_assessment: boolean;
  sub_objectives: SubObjectiveModel[];
}

export interface GradeSheetStudentModel {
  id: string;
  nis?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  gender?: "L" | "P";
}

export interface GradeSheetScoreModel {
  id?: string;
  id_tp: string;
  id_sub_tp?: string | null;
  id_student: string;
  id_class: string;
  score?: number | null;
  notes?: string | null;
}

export interface SemesterScoreModel {
  id_student: string;
  semester_ganjil?: number | null;
  semester_genap?: number | null;
  nilai_uts?: number | null;
  nilai_uas?: number | null;
}

export interface GradeSheetModel {
  tps: GradeSheetTPModel[];
  students: GradeSheetStudentModel[];
  scores: GradeSheetScoreModel[];
  semester_scores?: SemesterScoreModel[];
}

// ─── Batch Score ──────────────────────────────────────────────────────────────
export interface StudentScoreEntry {
  id_tp: string;
  id_sub_tp?: string | null;
  id_student: string;
  id_class: string;
  score?: number | null;
  notes?: string | null;
}

export interface BatchScoreSaveRequest {
  id_school_information: string;
  id_mapel?: string;
  scores: StudentScoreEntry[];
  semester_scores?: SemesterScoreModel[];
}
