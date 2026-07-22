/**
 * Chat routes. Auth required. Messaging is rate-limited to 30/min/user; full history is premium.
 */

import { Router } from 'express';

import { AccessTier } from '@shared/constants/ENUMS';
import { chatMessageSchema } from '@shared/validation/user.validation';
import { listNotificationsSchema } from '@shared/validation/payment.validation';

import { requireAuth } from '../../middleware/auth';
import { chatLimiter, generalLimiter } from '../../middleware/rateLimiter';
import { requireTier } from '../../middleware/tier';
import { validate } from '../../middleware/validate';
import { chatService } from '../../services/chat.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { currentUser } from '../../utils/currentUser';
import { sendPaginated, sendSuccess } from '../../utils/response';

const router = Router();

/** POST /api/v1/chat/message — Ask the assistant. Auth: required. Tier: free (20/day), premium. */
router.post(
  '/message',
  requireAuth,
  chatLimiter,
  validate(chatMessageSchema),
  asyncHandler(async (req, res) => {
    const reply = await chatService.sendMessage(currentUser(req).id, req.body);
    return sendSuccess(res, reply);
  })
);

/** GET /api/v1/chat/history — Full chat history. Auth: required. Tier: premium. */
router.get(
  '/history',
  requireAuth,
  requireTier(AccessTier.PREMIUM),
  generalLimiter,
  validate(listNotificationsSchema, 'query'),
  asyncHandler(async (req, res) => {
    const query = req.query as unknown as { page: number; per_page: number };
    const { data, meta } = await chatService.getHistory(currentUser(req).id, query.page, query.per_page);
    return sendPaginated(res, data, meta);
  })
);

export default router;
