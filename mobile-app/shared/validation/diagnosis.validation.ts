/**
 * Diagnosis validation schemas (Zod) — shared between client and server. Matches the form fields
 * and query params in API.md and .agent/skills/api-route-scaffolder/SKILL.md. File validation
 * (MIME, size, header signature) happens in the upload middleware, not here.
 */

import { z } from 'zod';

import { AccuracyRating, DiagnosisCategory, DiagnosisStatus, TreatmentOutcome } from '../constants/ENUMS';

export const createDiagnosisSchema = z
  .object({
    category: z.nativeEnum(DiagnosisCategory),
    species_or_variety: z.string().trim().max(255).optional(),
    age: z.string().trim().max(100).optional(),
    symptoms_text: z.string().trim().max(2000).optional(),
    location: z.string().trim().max(255).optional(),
  })
  .strict();

export const listDiagnosesSchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    per_page: z.coerce.number().int().min(1).max(50).default(20),
    category: z.nativeEnum(DiagnosisCategory).optional(),
    status: z.nativeEnum(DiagnosisStatus).optional(),
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
  })
  .strict();

export const diagnosisOutcomeSchema = z
  .object({
    outcome_note: z.string().trim().max(2000).optional(),
    treatment_outcome: z.nativeEnum(TreatmentOutcome).optional(),
  })
  .strict()
  .refine((value) => value.outcome_note !== undefined || value.treatment_outcome !== undefined, {
    message: 'Provide an outcome note or a treatment outcome.',
  });

export const diagnosisFeedbackSchema = z
  .object({
    accuracy_rating: z.nativeEnum(AccuracyRating),
    treatment_outcome: z.nativeEnum(TreatmentOutcome).optional(),
  })
  .strict();

export type CreateDiagnosisInput = z.infer<typeof createDiagnosisSchema>;
export type ListDiagnosesInput = z.infer<typeof listDiagnosesSchema>;
export type DiagnosisOutcomeInput = z.infer<typeof diagnosisOutcomeSchema>;
