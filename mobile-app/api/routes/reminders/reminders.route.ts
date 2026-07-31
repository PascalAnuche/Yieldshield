/**
 * Reminder routes. Auth required on all. Thin handlers delegate to the reminder service; every
 * query is scoped to the caller so one user can never read or change another's schedule.
 */

import { Router } from 'express';

import {
  createReminderSchema,
  listRemindersSchema,
  updateReminderSchema,
  type ListRemindersInput,
} from '@shared/validation/reminder.validation';

import { requireAuth } from '../../middleware/auth';
import { generalLimiter } from '../../middleware/rateLimiter';
import { validate } from '../../middleware/validate';
import { reminderService } from '../../services/reminder.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { currentUser } from '../../utils/currentUser';
import { sendPaginated, sendSuccess } from '../../utils/response';

const router = Router();

/** GET /api/v1/reminders — List reminders, soonest first. Auth: required. → 200 [reminder] */
router.get(
  '/',
  requireAuth,
  generalLimiter,
  validate(listRemindersSchema, 'query'),
  asyncHandler(async (req, res) => {
    // Safe: `validate(..., 'query')` replaced req.query with the parsed, typed value.
    const filters = req.query as unknown as ListRemindersInput;
    const { data, meta } = await reminderService.list(currentUser(req).id, filters);
    return sendPaginated(res, data, meta);
  })
);

/** POST /api/v1/reminders — Schedule a reminder. Auth: required. → 201 { reminder } */
router.post(
  '/',
  requireAuth,
  generalLimiter,
  validate(createReminderSchema),
  asyncHandler(async (req, res) => {
    const reminder = await reminderService.create(currentUser(req).id, req.body);
    return sendSuccess(res, reminder, 201);
  })
);

/** GET /api/v1/reminders/:id — Get one (own only). Auth: required. → 200 { reminder } */
router.get(
  '/:id',
  requireAuth,
  generalLimiter,
  asyncHandler(async (req, res) => {
    const reminder = await reminderService.getById(req.params.id, currentUser(req).id);
    return sendSuccess(res, reminder);
  })
);

/** PATCH /api/v1/reminders/:id — Reschedule, edit, or pause. Auth: required. → 200 { reminder } */
router.patch(
  '/:id',
  requireAuth,
  generalLimiter,
  validate(updateReminderSchema),
  asyncHandler(async (req, res) => {
    const reminder = await reminderService.update(req.params.id, currentUser(req).id, req.body);
    return sendSuccess(res, reminder);
  })
);

/** DELETE /api/v1/reminders/:id — Remove a reminder. Auth: required. → 200 { id } */
router.delete(
  '/:id',
  requireAuth,
  generalLimiter,
  asyncHandler(async (req, res) => {
    const result = await reminderService.remove(req.params.id, currentUser(req).id);
    return sendSuccess(res, result);
  })
);

export default router;
