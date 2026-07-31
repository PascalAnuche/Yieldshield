/**
 * Reminder service. Owns medication and care schedules — a pet's deworming course, a plant's
 * weekly feed, a follow-up after treatment — and turns them into notifications when they fall due.
 *
 * Due reminders are swept on read rather than by a background job. The API runs on hosting that
 * sleeps when idle, so a cron would be unreliable; sweeping when the user looks means the result
 * is always current at the moment it is read, needs no scheduler, and is idempotent. The phone
 * also schedules a local notification so it can alert while the app is closed — see the app's
 * reminders service — and the two are reconciled by `last_fired_at`.
 */

import { NotificationType, ReminderRepeat } from '@shared/constants/ENUMS';
import type { PaginationMeta } from '@shared/types/api.types';
import type { Reminder } from '@shared/types/reminder.types';
import type {
  CreateReminderInput,
  ListRemindersInput,
  UpdateReminderInput,
} from '@shared/validation/reminder.validation';

import { db } from '../db/knex';
import { TABLES, type ReminderRow } from '../models/tables';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';

/** Guards against an unbounded loop when catching up a long-overdue repeating reminder. */
const MAX_CATCHUP_STEPS = 500;

function toReminder(row: ReminderRow): Reminder {
  return {
    id: row.id,
    title: row.title,
    subject: row.subject,
    notes: row.notes,
    kind: row.kind,
    repeat: row.repeat,
    due_at: row.due_at,
    last_fired_at: row.last_fired_at,
    is_active: row.is_active,
    diagnosis_id: row.diagnosis_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

/** The next occurrence after `from`, or null for a one-off. */
function nextOccurrence(from: Date, repeat: ReminderRepeat): Date | null {
  const next = new Date(from.getTime());
  switch (repeat) {
    case ReminderRepeat.DAILY:
      next.setUTCDate(next.getUTCDate() + 1);
      return next;
    case ReminderRepeat.WEEKLY:
      next.setUTCDate(next.getUTCDate() + 7);
      return next;
    case ReminderRepeat.FORTNIGHTLY:
      next.setUTCDate(next.getUTCDate() + 14);
      return next;
    case ReminderRepeat.MONTHLY:
      // setUTCMonth clamps overflow, so the 31st becomes the 30th/28th in shorter months
      // rather than spilling into the following month.
      next.setUTCMonth(next.getUTCMonth() + 1);
      return next;
    case ReminderRepeat.ONCE:
      return null;
  }
}

export const reminderService = {
  /**
   * Create a notification for every reminder now due, then roll each forward.
   *
   * A repeating reminder that was missed many times over produces **one** notification, not one
   * per missed occurrence — someone returning after a fortnight away needs to know their pet is
   * due for medication, not to wade through fourteen identical messages.
   */
  async materialiseDue(userId: string): Promise<number> {
    const now = new Date();
    const due = await db<ReminderRow>(TABLES.REMINDERS)
      .where({ user_id: userId, is_active: true })
      .andWhere('due_at', '<=', now.toISOString());

    if (due.length === 0) return 0;

    let created = 0;
    for (const reminder of due) {
      // Already fired for this occurrence — the sweep ran before the reminder rolled forward.
      if (reminder.last_fired_at && new Date(reminder.last_fired_at) >= new Date(reminder.due_at)) {
        continue;
      }

      await db(TABLES.NOTIFICATIONS).insert({
        user_id: userId,
        type: NotificationType.VACCINATION_REMINDER,
        title: reminder.title,
        message: reminder.subject ? `${reminder.title} — ${reminder.subject}` : reminder.title,
        body: reminder.notes,
        reminder_id: reminder.id,
        diagnosis_id: reminder.diagnosis_id,
      });
      created += 1;

      // Roll forward past every missed occurrence so the next due date is genuinely in the future.
      let next = nextOccurrence(new Date(reminder.due_at), reminder.repeat);
      let steps = 0;
      while (next !== null && next <= now && steps < MAX_CATCHUP_STEPS) {
        next = nextOccurrence(next, reminder.repeat);
        steps += 1;
      }

      await db(TABLES.REMINDERS)
        .where({ id: reminder.id })
        .update({
          // A one-off is done once it has fired.
          is_active: next !== null,
          due_at: next ? next.toISOString() : reminder.due_at,
          last_fired_at: now.toISOString(),
          updated_at: now.toISOString(),
        });
    }

    if (created > 0) logger.info({ event: 'reminders_materialised', userId, created });
    return created;
  },

  async list(
    userId: string,
    filters: ListRemindersInput
  ): Promise<{ data: Reminder[]; meta: PaginationMeta }> {
    // Sweep first so a reminder that just came due is shown with its next date, not its past one.
    await this.materialiseDue(userId);

    const base = db<ReminderRow>(TABLES.REMINDERS).where({ user_id: userId });
    if (!filters.include_inactive) base.andWhere({ is_active: true });

    const [{ count }] = await base.clone().count<{ count: string }[]>('* as count');
    const total = Number(count);

    const rows = await base
      .clone()
      .orderBy('due_at', 'asc')
      .limit(filters.per_page)
      .offset((filters.page - 1) * filters.per_page);

    return {
      data: rows.map(toReminder),
      meta: {
        page: filters.page,
        per_page: filters.per_page,
        total,
        total_pages: Math.max(1, Math.ceil(total / filters.per_page)),
      },
    };
  },

  async getById(reminderId: string, userId: string): Promise<Reminder> {
    const row = await db<ReminderRow>(TABLES.REMINDERS)
      .where({ id: reminderId, user_id: userId })
      .first();
    if (!row) throw AppError.notFound('We could not find that reminder.');
    return toReminder(row);
  },

  async create(userId: string, input: CreateReminderInput): Promise<Reminder> {
    // A diagnosis link must belong to the same user, or a reminder could reference someone else's.
    if (input.diagnosis_id) {
      const owned = await db(TABLES.DIAGNOSES)
        .where({ id: input.diagnosis_id, user_id: userId })
        .first();
      if (!owned) throw AppError.notFound('We could not find that diagnosis.');
    }

    const [row] = await db<ReminderRow>(TABLES.REMINDERS)
      .insert({
        user_id: userId,
        title: input.title,
        subject: input.subject ?? null,
        notes: input.notes ?? null,
        kind: input.kind,
        repeat: input.repeat,
        due_at: input.due_at,
        diagnosis_id: input.diagnosis_id ?? null,
      })
      .returning('*');

    return toReminder(row);
  },

  async update(reminderId: string, userId: string, input: UpdateReminderInput): Promise<Reminder> {
    const existing = await db<ReminderRow>(TABLES.REMINDERS)
      .where({ id: reminderId, user_id: userId })
      .first();
    if (!existing) throw AppError.notFound('We could not find that reminder.');

    // Rescheduling clears the fired marker, so the new date can fire even if the old one had.
    const rescheduled = input.due_at !== undefined && input.due_at !== existing.due_at;

    const [row] = await db<ReminderRow>(TABLES.REMINDERS)
      .where({ id: reminderId, user_id: userId })
      .update({
        ...input,
        ...(rescheduled ? { last_fired_at: null } : {}),
        updated_at: new Date().toISOString(),
      })
      .returning('*');

    return toReminder(row);
  },

  async remove(reminderId: string, userId: string): Promise<{ id: string }> {
    const deleted = await db(TABLES.REMINDERS).where({ id: reminderId, user_id: userId }).del();
    if (deleted === 0) throw AppError.notFound('We could not find that reminder.');
    return { id: reminderId };
  },
};
