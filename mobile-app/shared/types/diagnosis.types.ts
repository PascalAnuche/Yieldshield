/**
 * Diagnosis domain types — mirror the `diagnoses` and `images` tables
 * (.agent/skills/data-migration-runner/SKILL.md) and the API diagnosis object (API.md).
 */

import type {
  DiagnosisCategory,
  DiagnosisStatus,
  ImageUploadStatus,
  RecommendationType,
  TreatmentOutcome,
} from '../constants/ENUMS';

export interface TopDiagnosis {
  readonly name: string;
  readonly local_name: string | null;
  readonly confidence_score: number;
  readonly confidence_label: string;
  readonly description: string;
}

export interface AlternativeDiagnosis {
  readonly name: string;
  readonly confidence_score: number;
}

export interface AiResult {
  readonly top_diagnosis: TopDiagnosis;
  readonly alternatives: readonly AlternativeDiagnosis[];
}

export interface Recommendation {
  readonly type: RecommendationType;
  readonly step: number;
  readonly description: string;
}

export interface DiagnosisImage {
  readonly id: string;
  readonly diagnosis_id: string;
  readonly file_url: string;
  readonly file_format: string;
  readonly quality_score: number | null;
  readonly upload_status: ImageUploadStatus;
  readonly uploaded_at: string;
}

export interface Diagnosis {
  readonly id: string;
  readonly user_id: string;
  readonly category: DiagnosisCategory;
  readonly species_or_variety: string | null;
  readonly age: string | null;
  readonly symptoms_text: string | null;
  readonly location: string | null;
  readonly ai_result: AiResult | null;
  readonly confidence_score: number | null;
  readonly recommendations: readonly Recommendation[];
  readonly outcome_note: string | null;
  readonly treatment_outcome: TreatmentOutcome | null;
  readonly status: DiagnosisStatus;
  readonly images: readonly string[];
  readonly created_at: string;
  readonly updated_at: string;
}

/** List-row projection (API.md GET /diagnoses). */
export interface DiagnosisSummary {
  readonly id: string;
  readonly category: DiagnosisCategory;
  readonly species_or_variety: string | null;
  readonly top_diagnosis: string | null;
  readonly confidence_score: number | null;
  readonly status: DiagnosisStatus;
  readonly thumbnail: string | null;
  readonly created_at: string;
}
