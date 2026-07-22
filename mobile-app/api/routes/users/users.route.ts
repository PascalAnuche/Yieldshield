/**
 * User routes. Auth required on all. Thin handlers delegate to the user service.
 */

import { Router } from 'express';

import { updateUserSchema } from '@shared/validation/user.validation';

import { requireAuth } from '../../middleware/auth';
import { generalLimiter } from '../../middleware/rateLimiter';
import { validate } from '../../middleware/validate';
import { userService } from '../../services/user.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { currentUser } from '../../utils/currentUser';
import { sendSuccess } from '../../utils/response';

const router = Router();

/** GET /api/v1/users/me — Get current profile. Auth: required. → 200 { user } */
router.get(
  '/me',
  requireAuth,
  generalLimiter,
  asyncHandler(async (req, res) => {
    const user = await userService.getById(currentUser(req).id);
    return sendSuccess(res, user);
  })
);

/** PATCH /api/v1/users/me — Update profile fields. Auth: required. → 200 { user } */
router.patch(
  '/me',
  requireAuth,
  generalLimiter,
  validate(updateUserSchema),
  asyncHandler(async (req, res) => {
    const user = await userService.update(currentUser(req).id, req.body);
    return sendSuccess(res, user);
  })
);

export default router;
