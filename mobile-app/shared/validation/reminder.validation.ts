/**
 * Reminder validation schemas (Zod) — shared between client and server, so the form and the API
 * agree on what a valid reminder is (.agent/skills/api-route-scaffolder/SKILL.md).
 */

import { z } from 'zod';

import { ReminderKind, ReminderRepeat } from '../constants/ENUMS';

export const createReminderSchema = z
  .object({
    title: z.string().trim().min(1, 'Give the reminder a name.').max(120),
    subject: z.string().trim().max(120).optional(),
    notes: z.string().trim().max(2000).optional(),
    kind: z.nativeEnum(ReminderKind),
    repeat: z.nativeEnum(ReminderRepeat).default(ReminderRepeat.ONCE),
    due_at: z.string().datetime({ message: 'Choose when this reminder is due.' }),
    diagnosis_id: z.string().uuid().optional(),
  })
  .strict();

/** Every field optional — a reminder can be rescheduled, renamed, or paused independently. */
export const updateReminderSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    subject: z.string().trim().max(120).nullable().optional(),
    notes: z.string().trim().max(2000).nullable().optional(),
    kind: z.nativeEnum(ReminderKind).optional(),
    repeat: z.nativeEnum(ReminderRepeat).optional(),
    due_at: z.string().datetime().optional(),
    is_active: z.boolean().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, { message: 'Nothing to update.' });

export const listRemindersSchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    per_page: z.coerce.number().int().min(1).max(50).default(20),
    /** Default hides paused and completed reminders, which is what the list screen wants. */
    include_inactive: z.coerce.boolean().default(false),
  })
  .strict();

export type CreateReminderInput = z.infer<typeof createReminderSchema>;
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>;
export type ListRemindersInput = z.infer<typeof listRemindersSchema>;
