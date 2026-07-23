/**
 * User & chat validation schemas (Zod) — shared between client and server.
 * Matches API.md PATCH /users/me, POST /chat/message, and PATCH /notifications/preferences.
 */

import { z } from 'zod';

import { DiagnosisCategory, Language, UserRole } from '../constants/ENUMS';

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(1).max(255).optional(),
    location: z.string().trim().max(255).optional(),
    language: z.nativeEnum(Language).optional(),
    role: z.nativeEnum(UserRole).optional(),
    farm_types: z.array(z.nativeEnum(DiagnosisCategory)).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, { message: 'Provide at least one field to update.' });

export const chatMessageSchema = z
  .object({
    message: z.string().trim().min(1).max(1000),
    diagnosis_id: z.string().uuid().optional(),
  })
  .strict();

export const notificationPreferencesSchema = z
  .object({
    outbreak_alert: z.boolean(),
    vaccination_reminder: z.boolean(),
    treatment_followup: z.boolean(),
    re_diagnosis: z.boolean(),
    seasonal: z.boolean(),
    system: z.boolean(),
  })
  .strict();

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type NotificationPreferencesInput = z.infer<typeof notificationPreferencesSchema>;
