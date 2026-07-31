/**
 * Presentation metadata for reminder kinds — icon and translation key per kind, in one place so
 * the list, the form, and any future surface stay consistent (.agent/rules/component-rules.md).
 */

import {
  Bath,
  CalendarCheck,
  Pill,
  Stethoscope,
  Syringe,
  Wheat,
  type LucideIcon,
} from 'lucide-react-native';

import { ReminderKind, ReminderRepeat } from '@shared/constants/ENUMS';

export const REMINDER_KIND_ICON: Record<ReminderKind, LucideIcon> = {
  [ReminderKind.MEDICATION]: Pill,
  [ReminderKind.VACCINATION]: Syringe,
  [ReminderKind.FEEDING]: Wheat,
  [ReminderKind.WATERING]: Bath,
  [ReminderKind.TREATMENT]: Stethoscope,
  [ReminderKind.CHECKUP]: CalendarCheck,
};

/** Ordered for the form's picker — the two most common reasons for a reminder come first. */
export const REMINDER_KINDS: readonly ReminderKind[] = [
  ReminderKind.MEDICATION,
  ReminderKind.VACCINATION,
  ReminderKind.TREATMENT,
  ReminderKind.FEEDING,
  ReminderKind.WATERING,
  ReminderKind.CHECKUP,
];

export const REMINDER_REPEATS: readonly ReminderRepeat[] = [
  ReminderRepeat.ONCE,
  ReminderRepeat.DAILY,
  ReminderRepeat.WEEKLY,
  ReminderRepeat.FORTNIGHTLY,
  ReminderRepeat.MONTHLY,
];

export const reminderKindKey = (kind: ReminderKind): string => `reminders.kind.${kind}`;
export const reminderRepeatKey = (repeat: ReminderRepeat): string => `reminders.repeat.${repeat}`;
