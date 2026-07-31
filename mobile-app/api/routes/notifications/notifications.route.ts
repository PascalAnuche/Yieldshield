/**
 * Notification routes. Auth required on all. Thin handlers delegate to the notification service.
 */

import { Router } from 'express';

import { notificationPreferencesSchema } from '@shared/validation/user.validation';
import { listNotificationsSchema } from '@shared/validation/payment.validation';

import { requireAuth } from '../../middleware/auth';
import { generalLimiter } from '../../middleware/rateLimiter';
import { validate } from '../../middleware/validate';
import { notificationService } from '../../services/notification.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { currentUser } from '../../utils/currentUser';
import { sendPaginated, sendSuccess } from '../../utils/response';

const router = Router();

/** GET /api/v1/notifications — List notifications. Auth: required. → 200 [notification] */
router.get(
  '/',
  requireAuth,
  generalLimiter,
  validate(listNotificationsSchema, 'query'),
  asyncHandler(async (req, res) => {
    const query = req.query as unknown as { page: number; per_page: number; is_read?: boolean };
    const { data, meta } = await notificationService.list(
      currentUser(req).id,
      query.page,
      query.per_page,
      query.is_read
    );
    return sendPaginated(res, data, meta);
  })
);

/** PATCH /api/v1/notifications/read-all — Mark all read. Auth: required. */
router.patch(
  '/read-all',
  requireAuth,
  generalLimiter,
  asyncHandler(async (req, res) => {
    const result = await notificationService.markAllRead(currentUser(req).id);
    return sendSuccess(res, result);
  })
);

/** PATCH /api/v1/notifications/preferences — Update preferences. Auth: required. */
router.patch(
  '/preferences',
  requireAuth,
  generalLimiter,
  validate(notificationPreferencesSchema),
  asyncHandler(async (req, res) => {
    const prefs = await notificationService.updatePreferences(currentUser(req).id, req.body);
    return sendSuccess(res, prefs);
  })
);

/**
 * GET /api/v1/notifications/:id — Read one in full. Auth: required. → 200 { notification }
 * Opening a notification marks it read: that is what "opened" means, so it saves a second call.
 */
router.get(
  '/:id',
  requireAuth,
  generalLimiter,
  asyncHandler(async (req, res) => {
    const userId = currentUser(req).id;
    const notification = await notificationService.getById(req.params.id, userId);
    if (!notification.is_read) await notificationService.markRead(notification.id, userId);
    return sendSuccess(res, { ...notification, is_read: true });
  })
);

/** PATCH /api/v1/notifications/:id/read — Mark one read. Auth: required. */
router.patch(
  '/:id/read',
  requireAuth,
  generalLimiter,
  asyncHandler(async (req, res) => {
    const result = await notificationService.markRead(req.params.id, currentUser(req).id);
    return sendSuccess(res, result);
  })
);

export default router;
