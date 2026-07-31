/**
 * Device-scheduled notifications for reminders.
 *
 * The server records the schedule and produces an in-app notification when a reminder falls due,
 * but that only surfaces when the app is opened. A medication reminder is worth little if the
 * phone stays silent, so each active reminder also gets a local notification scheduled on the
 * device — no push service, no server scheduler, and it fires with the app closed.
 *
 * `expo-notifications` is a native module: it is unavailable on web, and Expo Go dropped support
 * for scheduling in SDK 53+. Every function here degrades to a no-op rather than throwing, so the
 * reminders feature stays usable (server-side) until a dev build exists. The import is deferred
 * for the same reason — a top-level import would throw at module load on web.
 */

import { Platform } from 'react-native';

import { ReminderRepeat } from '@shared/constants/ENUMS';
import type { Reminder } from '@shared/types/reminder.types';

type NotificationsModule = typeof import('expo-notifications');

/** Identifies our scheduled notifications so a sync never touches anything else. */
const REMINDER_TAG = 'yieldshield.reminder';

let permissionChecked = false;
let permissionGranted = false;

async function loadModule(): Promise<NotificationsModule | null> {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return null;
  try {
    return await import('expo-notifications');
  } catch {
    // Expected in Expo Go and anywhere the native module isn't built in.
    return null;
  }
}

/**
 * Ask once per session. A refusal is remembered so scheduling stays silent rather than prompting
 * repeatedly — the reminder still exists server-side either way.
 */
async function ensurePermission(module: NotificationsModule): Promise<boolean> {
  if (permissionChecked) return permissionGranted;
  permissionChecked = true;

  try {
    const existing = await module.getPermissionsAsync();
    permissionGranted = existing.granted;
    if (!permissionGranted && existing.canAskAgain) {
      const requested = await module.requestPermissionsAsync();
      permissionGranted = requested.granted;
    }
  } catch {
    permissionGranted = false;
  }

  return permissionGranted;
}

/** Maps our repeat rule onto an Expo trigger. Returns null when the date has already passed. */
function buildTrigger(module: NotificationsModule, reminder: Reminder): unknown | null {
  const due = new Date(reminder.due_at);
  if (Number.isNaN(due.getTime()) || due.getTime() <= Date.now()) return null;

  const { SchedulableTriggerInputTypes } = module;

  switch (reminder.repeat) {
    case ReminderRepeat.DAILY:
      return {
        type: SchedulableTriggerInputTypes.DAILY,
        hour: due.getHours(),
        minute: due.getMinutes(),
      };
    case ReminderRepeat.WEEKLY:
      return {
        type: SchedulableTriggerInputTypes.WEEKLY,
        // Expo counts weekdays from 1 = Sunday; JS getDay() is 0 = Sunday.
        weekday: due.getDay() + 1,
        hour: due.getHours(),
        minute: due.getMinutes(),
      };
    // Fortnightly and monthly have no native repeating trigger, so schedule the next occurrence
    // as a one-off. The following one is scheduled on the next sync, after the server rolls the
    // reminder forward — which happens whenever the app lists reminders or notifications.
    case ReminderRepeat.FORTNIGHTLY:
    case ReminderRepeat.MONTHLY:
    case ReminderRepeat.ONCE:
      return { type: SchedulableTriggerInputTypes.DATE, date: due };
  }
}

/** Schedule (or re-schedule) one reminder on the device. Safe to call repeatedly. */
export async function scheduleReminder(reminder: Reminder): Promise<void> {
  const module = await loadModule();
  if (!module) return;
  if (!(await ensurePermission(module))) return;

  await cancelReminder(reminder.id);
  if (!reminder.is_active) return;

  const trigger = buildTrigger(module, reminder);
  if (!trigger) return;

  try {
    await module.scheduleNotificationAsync({
      identifier: `${REMINDER_TAG}.${reminder.id}`,
      content: {
        title: reminder.title,
        body: reminder.subject ?? reminder.notes ?? undefined,
        data: { reminderId: reminder.id, tag: REMINDER_TAG },
      },
      trigger: trigger as Parameters<typeof module.scheduleNotificationAsync>[0]['trigger'],
    });
  } catch {
    // A failed local schedule must never break the reminder itself — the server still holds it.
  }
}

export async function cancelReminder(reminderId: string): Promise<void> {
  const module = await loadModule();
  if (!module) return;
  try {
    await module.cancelScheduledNotificationAsync(`${REMINDER_TAG}.${reminderId}`);
  } catch {
    // Cancelling something that isn't scheduled is not an error worth surfacing.
  }
}

/**
 * Realign the device with the server's list: schedule what should be there, drop what shouldn't.
 *
 * Needed because reminders change on other devices too, and because the server rolls repeating
 * reminders forward — after which the device's stored date is stale.
 */
export async function syncReminders(reminders: readonly Reminder[]): Promise<void> {
  const module = await loadModule();
  if (!module) return;
  if (!(await ensurePermission(module))) return;

  try {
    const scheduled = await module.getAllScheduledNotificationsAsync();
    const wanted = new Set(reminders.filter((r) => r.is_active).map((r) => `${REMINDER_TAG}.${r.id}`));

    // Drop ours that are no longer wanted, leaving any other app scheduling untouched.
    for (const item of scheduled) {
      if (item.identifier.startsWith(REMINDER_TAG) && !wanted.has(item.identifier)) {
        await module.cancelScheduledNotificationAsync(item.identifier);
      }
    }

    for (const reminder of reminders) {
      if (reminder.is_active) await scheduleReminder(reminder);
    }
  } catch {
    // Sync is best-effort; the server's schedule remains correct regardless.
  }
}
