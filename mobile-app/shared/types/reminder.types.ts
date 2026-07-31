/**
 * Reminder domain types — mirror the `reminders` table
 * (.agent/skills/data-migration-runner/SKILL.md) and the API reminder object (API.md).
 */

import type { ReminderKind, ReminderRepeat } from '../constants/ENUMS';

export interface Reminder {
  readonly id: string;
  readonly title: string;
  /** What it is for — a pet's name, a crop, a plant. */
  readonly subject: string | null;
  readonly notes: string | null;
  readonly kind: ReminderKind;
  readonly repeat: ReminderRepeat;
  readonly due_at: string;
  readonly last_fired_at: string | null;
  readonly is_active: boolean;
  readonly diagnosis_id: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}
