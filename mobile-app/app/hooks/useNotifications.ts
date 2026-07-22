/**
 * Notifications hook — lists alerts and derives the unread count. Owns its local list/loading
 * state; the global notification badge count is set from `unreadCount` by the navigator
 * (.agent/rules/architecture.md).
 */

import { useCallback, useMemo, useState } from 'react';

import type { ApiErrorBody } from '@shared/types/api.types';
import type { Notification } from '@shared/types/notification.types';

import { notificationService } from '../services/notification.service';

interface UseNotificationsResult {
  readonly items: readonly Notification[];
  readonly unreadCount: number;
  readonly isLoading: boolean;
  readonly error: ApiErrorBody | null;
  refresh(): Promise<void>;
}

export function useNotifications(): UseNotificationsResult {
  const [items, setItems] = useState<readonly Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiErrorBody | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    const result = await notificationService.list();
    setIsLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setItems(result.data);
  }, []);

  const unreadCount = useMemo(() => items.filter((item) => !item.is_read).length, [items]);

  return { items, unreadCount, isLoading, error, refresh };
}
