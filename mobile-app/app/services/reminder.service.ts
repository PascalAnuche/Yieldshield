/**
 * Frontend reminder service. Calls the API and maps responses; no business logic, no rendering
 * (.agent/rules/architecture.md).
 *
 * The server owns the schedule. The device also holds a local notification per reminder so the
 * phone can alert while the app is closed — that is arranged in deviceNotifications.ts, keyed off
 * what these calls return.
 */

import type { ServiceResult } from '@shared/types/api.types';
import type { Reminder } from '@shared/types/reminder.types';
import type {
  CreateReminderInput,
  UpdateReminderInput,
} from '@shared/validation/reminder.validation';

import { request } from './apiClient';

export const reminderService = {
  async list(includeInactive = false): Promise<ServiceResult<readonly Reminder[]>> {
    const query = includeInactive ? '?include_inactive=true' : '';
    return request<readonly Reminder[]>(`/reminders${query}`);
  },

  async create(input: CreateReminderInput): Promise<ServiceResult<Reminder>> {
    return request<Reminder>('/reminders', { method: 'POST', body: input });
  },

  async update(id: string, input: UpdateReminderInput): Promise<ServiceResult<Reminder>> {
    return request<Reminder>(`/reminders/${id}`, { method: 'PATCH', body: input });
  },

  async remove(id: string): Promise<ServiceResult<{ id: string }>> {
    return request<{ id: string }>(`/reminders/${id}`, { method: 'DELETE' });
  },
};
