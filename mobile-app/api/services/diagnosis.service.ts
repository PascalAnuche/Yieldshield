/**
 * Diagnosis service. Owns the image-diagnosis pipeline: validate files, enforce tier limits, store
 * images in isolated storage, call the AI service, persist results, and shape responses with signed
 * image URLs. Confidence banding follows the thresholds in @shared (.agent/rules/component-rules.md).
 */

import {
  AccessTier,
  DiagnosisStatus,
  ImageUploadStatus,
  Language,
} from '@shared/constants/ENUMS';
import { ApiErrorCode } from '@shared/constants/ERROR_CODES';
import { classifyConfidence, ConfidenceLevel } from '@shared/constants/CONFIDENCE_THRESHOLDS';
import { ACCEPTED_IMAGE_MIME_TYPES, type AcceptedImageMimeType } from '@shared/constants/UPLOAD';
import type { PaginationMeta } from '@shared/types/api.types';
import type { Diagnosis, DiagnosisSummary } from '@shared/types/diagnosis.types';
import type { CreateDiagnosisInput, ListDiagnosesInput } from '@shared/validation/diagnosis.validation';

import { db } from '../db/knex';
import { TABLES, type DiagnosisRow, type ImageRow, type UserRow } from '../models/tables';
import { AppError } from '../utils/AppError';
import { verifyImageHeader } from '../utils/crypto';
import { analyzeImages } from './providers/ai.provider';
import { getSignedUrl, uploadImage } from './providers/storage.provider';

const FREE_MONTHLY_LIMIT = 10;
const FREE_HISTORY_DAYS = 30;

interface UploadedFile {
  readonly buffer: Buffer;
  readonly mimetype: string;
}

interface CreateArgs {
  readonly userId: string;
  readonly tier: AccessTier;
  readonly body: CreateDiagnosisInput;
  readonly files: readonly UploadedFile[];
}

function startOfMonthIso(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

function toDiagnosis(row: DiagnosisRow, images: readonly ImageRow[]): Diagnosis {
  return {
    id: row.id,
    user_id: row.user_id,
    category: row.category,
    species_or_variety: row.species_or_variety,
    age: row.age,
    symptoms_text: row.symptoms_text,
    location: row.location,
    ai_result: row.ai_result,
    confidence_score: row.confidence_score,
    recommendations: row.recommendations,
    outcome_note: row.outcome_note,
    treatment_outcome: row.treatment_outcome,
    status: row.status,
    images: images.map((image) => getSignedUrl(image.file_url)),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export const diagnosisService = {
  async create({ userId, tier, body, files }: CreateArgs): Promise<Diagnosis> {
    if (files.length === 0) {
      throw AppError.validation('Please add at least one photo.', { images: 'At least one image is required.' });
    }

    // Validate file header signatures — MIME alone is not trusted (.agent/rules/security.md).
    for (const file of files) {
      const mime = file.mimetype as AcceptedImageMimeType;
      if (!(ACCEPTED_IMAGE_MIME_TYPES as readonly string[]).includes(mime) || !verifyImageHeader(file.buffer, mime)) {
        throw new AppError(
          ApiErrorCode.INVALID_FILE_FORMAT,
          'One of your files is not a valid image. Please upload JPG, PNG, or WEBP.'
        );
      }
    }

    // Free tier: 10 diagnoses per calendar month.
    if (tier === AccessTier.FREE) {
      const [{ count }] = await db(TABLES.DIAGNOSES)
        .where({ user_id: userId })
        .andWhere('created_at', '>=', startOfMonthIso())
        .count<{ count: string }[]>('* as count');
      if (Number(count) >= FREE_MONTHLY_LIMIT) {
        throw new AppError(
          ApiErrorCode.DIAGNOSIS_LIMIT_REACHED,
          'You have reached your 10 free diagnoses this month. Upgrade to Premium for unlimited diagnoses.'
        );
      }
    }

    const user = await db<UserRow>(TABLES.USERS).where({ id: userId }).first();
    const language = user?.language ?? Language.EN;

    const [row] = await db<DiagnosisRow>(TABLES.DIAGNOSES)
      .insert({
        user_id: userId,
        category: body.category,
        species_or_variety: body.species_or_variety ?? null,
        age: body.age ?? null,
        symptoms_text: body.symptoms_text ?? null,
        location: body.location ?? null,
        recommendations: JSON.stringify([]) as unknown as never,
        status: DiagnosisStatus.PENDING,
      })
      .returning('*');

    // Store images, then persist image rows.
    const imageRows: ImageRow[] = [];
    for (const file of files) {
      const key = await uploadImage(file.buffer, file.mimetype);
      const [image] = await db<ImageRow>(TABLES.IMAGES)
        .insert({
          diagnosis_id: row.id,
          file_url: key,
          file_format: file.mimetype,
          upload_status: ImageUploadStatus.UPLOADED,
        })
        .returning('*');
      imageRows.push(image);
    }

    try {
      // Pass the bytes we already hold rather than a URL: the AI provider then works with any
      // storage driver (local disk, S3) and never needs network access back into our storage.
      const { aiResult, recommendations } = await analyzeImages(
        {
          category: body.category,
          speciesOrVariety: body.species_or_variety,
          age: body.age,
          symptomsText: body.symptoms_text,
          language,
          imageUrls: imageRows.map((image) => getSignedUrl(image.file_url)),
        },
        files.map((file) => ({
          base64: file.buffer.toString('base64'),
          mimeType: file.mimetype,
        }))
      );

      const confidence = aiResult.top_diagnosis.confidence_score;
      const status =
        classifyConfidence(confidence) === ConfidenceLevel.LOW
          ? DiagnosisStatus.REFERRED
          : DiagnosisStatus.COMPLETE;

      const [updated] = await db<DiagnosisRow>(TABLES.DIAGNOSES)
        .where({ id: row.id })
        .update({
          ai_result: JSON.stringify(aiResult) as unknown as never,
          confidence_score: confidence,
          recommendations: JSON.stringify(recommendations) as unknown as never,
          status,
          updated_at: new Date().toISOString(),
        })
        .returning('*');

      return toDiagnosis(updated, imageRows);
    } catch (error) {
      await db(TABLES.DIAGNOSES)
        .where({ id: row.id })
        .update({ status: DiagnosisStatus.FAILED, updated_at: new Date().toISOString() });
      throw error;
    }
  },

  async list(
    userId: string,
    tier: AccessTier,
    filters: ListDiagnosesInput
  ): Promise<{ data: DiagnosisSummary[]; meta: PaginationMeta }> {
    const base = db<DiagnosisRow>(TABLES.DIAGNOSES).where({ user_id: userId });

    if (tier === AccessTier.FREE) {
      const cutoff = new Date(Date.now() - FREE_HISTORY_DAYS * 24 * 60 * 60 * 1000).toISOString();
      base.andWhere('created_at', '>=', cutoff);
    }
    if (filters.category) base.andWhere({ category: filters.category });
    if (filters.status) base.andWhere({ status: filters.status });
    if (filters.from) base.andWhere('created_at', '>=', filters.from);
    if (filters.to) base.andWhere('created_at', '<=', filters.to);

    const countQuery = base.clone().count<{ count: string }[]>('* as count');
    const [{ count }] = await countQuery;
    const total = Number(count);

    const rows = await base
      .clone()
      .orderBy('created_at', 'desc')
      .limit(filters.per_page)
      .offset((filters.page - 1) * filters.per_page);

    const data: DiagnosisSummary[] = await Promise.all(
      rows.map(async (row) => {
        const firstImage = await db<ImageRow>(TABLES.IMAGES)
          .where({ diagnosis_id: row.id })
          .orderBy('uploaded_at', 'asc')
          .first();
        return {
          id: row.id,
          category: row.category,
          species_or_variety: row.species_or_variety,
          top_diagnosis: row.ai_result?.top_diagnosis.name ?? null,
          confidence_score: row.confidence_score,
          status: row.status,
          thumbnail: firstImage ? getSignedUrl(firstImage.file_url) : null,
          created_at: row.created_at,
        };
      })
    );

    return {
      data,
      meta: {
        page: filters.page,
        per_page: filters.per_page,
        total,
        total_pages: Math.max(1, Math.ceil(total / filters.per_page)),
      },
    };
  },

  async getById(diagnosisId: string, userId: string): Promise<Diagnosis> {
    const row = await db<DiagnosisRow>(TABLES.DIAGNOSES)
      .where({ id: diagnosisId, user_id: userId })
      .first();
    if (!row) throw AppError.notFound('Diagnosis not found.');

    const images = await db<ImageRow>(TABLES.IMAGES).where({ diagnosis_id: diagnosisId });
    return toDiagnosis(row, images);
  },

  async addOutcome(
    diagnosisId: string,
    userId: string,
    input: { outcome_note?: string; treatment_outcome?: DiagnosisRow['treatment_outcome'] }
  ): Promise<Diagnosis> {
    const owned = await db<DiagnosisRow>(TABLES.DIAGNOSES)
      .where({ id: diagnosisId, user_id: userId })
      .first();
    if (!owned) throw AppError.notFound('Diagnosis not found.');

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.outcome_note !== undefined) patch.outcome_note = input.outcome_note;
    if (input.treatment_outcome !== undefined) patch.treatment_outcome = input.treatment_outcome;

    const [row] = await db<DiagnosisRow>(TABLES.DIAGNOSES)
      .where({ id: diagnosisId })
      .update(patch)
      .returning('*');
    const images = await db<ImageRow>(TABLES.IMAGES).where({ diagnosis_id: diagnosisId });
    return toDiagnosis(row, images);
  },

  async exportReport(
    diagnosisId: string,
    userId: string
  ): Promise<{ report_url: string; expires_at: string }> {
    const owned = await db<DiagnosisRow>(TABLES.DIAGNOSES)
      .where({ id: diagnosisId, user_id: userId })
      .first();
    if (!owned) throw AppError.notFound('Diagnosis not found.');

    // TODO [YS-130]: render the PDF report to storage; key is signed below.
    const reportUrl = getSignedUrl(`reports/${diagnosisId}.pdf`);
    return { report_url: reportUrl, expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString() };
  },
};
