/**
 * Notification domain types — mirror the `notifications` table
 * (.agent/skills/data-migration-runner/SKILL.md) and the API notification object (API.md).
 */

import type { NotificationType } from '../constants/ENUMS';

export interface Notification {
  readonly id: string;
  readonly type: NotificationType;
  /** Headline. Older rows predate this column, so the list falls back to `message`. */
  readonly title: string | null;
  /** One-line summary shown in the list. */
  readonly message: string;
  /** Fuller detail shown when the notification is opened. Null when there is nothing more to say. */
  readonly body: string | null;
  readonly is_read: boolean;
  /** Set when a reminder produced this notification. */
  readonly reminder_id: string | null;
  /** Set when the notification is about a specific diagnosis. */
  readonly diagnosis_id: string | null;
  readonly created_at: string;
}

export interface NotificationPreferences {
  readonly outbreak_alert: boolean;
  readonly vaccination_reminder: boolean;
  readonly treatment_followup: boolean;
  readonly re_diagnosis: boolean;
  readonly seasonal: boolean;
  readonly system: boolean;
}
