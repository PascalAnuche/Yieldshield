/**
 * Reminders hook — lists, creates, edits, and removes care schedules. Owns its local list/loading
 * state (.agent/rules/architecture.md).
 *
 * Each mutation also keeps the device's own scheduled notification in step, so the phone alerts
 * even when the app isn't running. That side of it degrades quietly where the notification module
 * isn't available (Expo Go, web).
 */

import { useCallback, useState } from 'react';

import type { ApiErrorBody } from '@shared/types/api.types';
import type { Reminder } from '@shared/types/reminder.types';
import type {
  CreateReminderInput,
  UpdateReminderInput,
} from '@shared/validation/reminder.validation';

import { cancelReminder, syncReminders, scheduleReminder } from '../services/deviceNotifications';
import { reminderService } from '../services/reminder.service';

interface UseRemindersResult {
  readonly items: readonly Reminder[];
  readonly isLoading: boolean;
  readonly error: ApiErrorBody | null;
  refresh(includeInactive?: boolean): Promise<void>;
  create(input: CreateReminderInput): Promise<Reminder | null>;
  update(id: string, input: UpdateReminderInput): Promise<Reminder | null>;
  remove(id: string): Promise<boolean>;
}

export function useReminders(): UseRemindersResult {
  const [items, setItems] = useState<readonly Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiErrorBody | null>(null);

  const refresh = useCallback(async (includeInactive = false): Promise<void> => {
    setIsLoading(true);
    setError(null);
    const result = await reminderService.list(includeInactive);
    setIsLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setItems(result.data);
    // The server is the source of truth for the schedule; realign the device to match it.
    void syncReminders(result.data);
  }, []);

  const create = useCallback(async (input: CreateReminderInput): Promise<Reminder | null> => {
    setError(null);
    const result = await reminderService.create(input);
    if (result.error) {
      setError(result.error);
      return null;
    }
    setItems((current) => [...current, result.data].sort((a, b) => a.due_at.localeCompare(b.due_at)));
    void scheduleReminder(result.data);
    return result.data;
  }, []);

  const update = useCallback(
    async (id: string, input: UpdateReminderInput): Promise<Reminder | null> => {
      setError(null);
      const result = await reminderService.update(id, input);
      if (result.error) {
        setError(result.error);
        return null;
      }
      setItems((current) =>
        current
          .map((item) => (item.id === id ? result.data : item))
          .sort((a, b) => a.due_at.localeCompare(b.due_at))
      );
      // Re-schedule rather than patch: the due date or active state may both have moved.
      void scheduleReminder(result.data);
      return result.data;
    },
    []
  );

  const remove = useCallback(async (id: string): Promise<boolean> => {
    setError(null);
    const result = await reminderService.remove(id);
    if (result.error) {
      setError(result.error);
      return false;
    }
    setItems((current) => current.filter((item) => item.id !== id));
    void cancelReminder(id);
    return true;
  }, []);

  return { items, isLoading, error, refresh, create, update, remove };
}
