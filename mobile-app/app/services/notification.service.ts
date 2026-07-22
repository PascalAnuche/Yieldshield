/**
 * Frontend notification service. Reads notifications and updates read state / preferences.
 */

import type { ServiceResult } from '@shared/types/api.types';
import type { Notification, NotificationPreferences } from '@shared/types/notification.types';
import type { NotificationPreferencesInput } from '@shared/validation/user.validation';

import { request } from './apiClient';

export const notificationService = {
  async list(): Promise<ServiceResult<Notification[]>> {
    return request('/notifications');
  },

  async markRead(id: string): Promise<ServiceResult<{ id: string; is_read: boolean }>> {
    return request(`/notifications/${id}/read`, { method: 'PATCH' });
  },

  async markAllRead(): Promise<ServiceResult<{ updated: number }>> {
    return request('/notifications/read-all', { method: 'PATCH' });
  },

  async updatePreferences(input: NotificationPreferencesInput): Promise<ServiceResult<NotificationPreferences>> {
    return request('/notifications/preferences', { method: 'PATCH', body: input });
  },
};
