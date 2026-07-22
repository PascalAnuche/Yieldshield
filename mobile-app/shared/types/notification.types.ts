/**
 * Notification domain types — mirror the `notifications` table
 * (.agent/skills/data-migration-runner/SKILL.md) and the API notification object (API.md).
 */

import type { NotificationType } from '../constants/ENUMS';

export interface Notification {
  readonly id: string;
  readonly type: NotificationType;
  readonly message: string;
  readonly is_read: boolean;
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
