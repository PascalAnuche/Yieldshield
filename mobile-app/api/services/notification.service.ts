/**
 * Notification service. Owns listing, read state, and per-user preferences. Preference rows are
 * created at registration; this service upserts defensively for older accounts.
 */

import { Language } from '@shared/constants/ENUMS';
import type { PaginationMeta } from '@shared/types/api.types';
import type { Notification, NotificationPreferences } from '@shared/types/notification.types';
import type { NotificationPreferencesInput } from '@shared/validation/user.validation';

import { starterNotificationsFor } from '../constants/STARTER_NOTIFICATIONS';
import { db } from '../db/knex';
import {
  TABLES,
  type NotificationPreferencesRow,
  type NotificationRow,
  type UserRow,
} from '../models/tables';

const DEFAULT_LANGUAGE = Language.EN;
import { AppError } from '../utils/AppError';
import { reminderService } from './reminder.service';

const DEFAULT_PREFERENCES: NotificationPreferences = {
  outbreak_alert: true,
  vaccination_reminder: true,
  treatment_followup: true,
  re_diagnosis: false,
  seasonal: true,
  system: true,
};

function toNotification(row: NotificationRow): Notification {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    message: row.message,
    body: row.body,
    is_read: row.is_read,
    reminder_id: row.reminder_id,
    diagnosis_id: row.diagnosis_id,
    created_at: row.created_at,
  };
}

function toPreferences(row: NotificationPreferencesRow): NotificationPreferences {
  return {
    outbreak_alert: row.outbreak_alert,
    vaccination_reminder: row.vaccination_reminder,
    treatment_followup: row.treatment_followup,
    re_diagnosis: row.re_diagnosis,
    seasonal: row.seasonal,
    system: row.system,
  };
}

export const notificationService = {
  async list(
    userId: string,
    page: number,
    perPage: number,
    isRead?: boolean
  ): Promise<{ data: Notification[]; meta: PaginationMeta }> {
    // Backfill accounts created before starters existed, so nobody is left with a permanently
    // empty screen. The guard inside makes this a no-op once an account has any notification.
    const user = await db<UserRow>(TABLES.USERS).where({ id: userId }).first();
    await this.seedStarters(userId, user?.language ?? DEFAULT_LANGUAGE);

    // Turn any now-due reminders into notifications first, so opening this list is what surfaces
    // them. Cheap when nothing is due, and it removes the need for a scheduler on sleeping hosting.
    await reminderService.materialiseDue(userId);

    const base = db<NotificationRow>(TABLES.NOTIFICATIONS).where({ user_id: userId });
    if (isRead !== undefined) base.andWhere({ is_read: isRead });

    const [{ count }] = await base.clone().count<{ count: string }[]>('* as count');
    const total = Number(count);

    const rows = await base
      .clone()
      .orderBy('created_at', 'desc')
      .limit(perPage)
      .offset((page - 1) * perPage);

    return {
      data: rows.map(toNotification),
      meta: { page, per_page: perPage, total, total_pages: Math.max(1, Math.ceil(total / perPage)) },
    };
  },

  /**
   * Give a new account a few notifications so the screen is populated from the first visit.
   *
   * Guarded on the account having none, so calling it twice cannot duplicate — which also lets it
   * backfill an account created before this existed.
   */
  async seedStarters(userId: string, language: Language): Promise<number> {
    const [row] = await db(TABLES.NOTIFICATIONS)
      .where({ user_id: userId })
      .count<{ count: string }[]>('* as count');
    if (Number(row?.count ?? 0) > 0) return 0;

    const starters = starterNotificationsFor(language);
    await db(TABLES.NOTIFICATIONS).insert(
      starters.map((starter) => ({
        user_id: userId,
        type: starter.type,
        title: starter.title,
        message: starter.message,
        body: starter.body,
        // Staggered so the list reads as a history rather than three items posted at once.
        created_at: new Date(Date.now() - starter.ageMinutes * 60_000).toISOString(),
      }))
    );

    return starters.length;
  },

  /** One notification, scoped to its owner. Opening it is what marks it read — see the route. */
  async getById(notificationId: string, userId: string): Promise<Notification> {
    const row = await db<NotificationRow>(TABLES.NOTIFICATIONS)
      .where({ id: notificationId, user_id: userId })
      .first();
    if (!row) throw AppError.notFound('We could not find that notification.');
    return toNotification(row);
  },

  async markRead(notificationId: string, userId: string): Promise<{ id: string; is_read: boolean }> {
    await db(TABLES.NOTIFICATIONS)
      .where({ id: notificationId, user_id: userId })
      .update({ is_read: true });
    return { id: notificationId, is_read: true };
  },

  async markAllRead(userId: string): Promise<{ updated: number }> {
    const updated = await db(TABLES.NOTIFICATIONS)
      .where({ user_id: userId, is_read: false })
      .update({ is_read: true });
    return { updated };
  },

  async getPreferences(userId: string): Promise<NotificationPreferences> {
    const row = await db<NotificationPreferencesRow>(TABLES.NOTIFICATION_PREFERENCES)
      .where({ user_id: userId })
      .first();
    return row ? toPreferences(row) : DEFAULT_PREFERENCES;
  },

  async updatePreferences(
    userId: string,
    input: NotificationPreferencesInput
  ): Promise<NotificationPreferences> {
    const existing = await db<NotificationPreferencesRow>(TABLES.NOTIFICATION_PREFERENCES)
      .where({ user_id: userId })
      .first();

    if (existing) {
      const [row] = await db<NotificationPreferencesRow>(TABLES.NOTIFICATION_PREFERENCES)
        .where({ user_id: userId })
        .update({ ...input, updated_at: new Date().toISOString() })
        .returning('*');
      return toPreferences(row);
    }

    const [row] = await db<NotificationPreferencesRow>(TABLES.NOTIFICATION_PREFERENCES)
      .insert({ user_id: userId, ...input })
      .returning('*');
    return toPreferences(row);
  },
};
