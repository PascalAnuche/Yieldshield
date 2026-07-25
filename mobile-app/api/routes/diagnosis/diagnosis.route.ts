/**
 * Diagnosis routes. Auth required on all. Submission is rate-limited to 20/min/user and accepts
 * multipart image uploads. Premium-gated routes use requireTier (.agent/skills/api-route-scaffolder).
 */

import { Router } from 'express';

import { AccessTier } from '@shared/constants/ENUMS';
import {
  createDiagnosisSchema,
  diagnosisOutcomeSchema,
  listDiagnosesSchema,
  type ListDiagnosesInput,
} from '@shared/validation/diagnosis.validation';

import { requireAuth } from '../../middleware/auth';
import { diagnosisLimiter, generalLimiter } from '../../middleware/rateLimiter';
import { requireTier } from '../../middleware/tier';
import { uploadImages } from '../../middleware/upload';
import { validate } from '../../middleware/validate';
import { diagnosisService } from '../../services/diagnosis.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { currentUser } from '../../utils/currentUser';
import { sendPaginated, sendSuccess } from '../../utils/response';

const router = Router();

/**
 * POST /api/v1/diagnoses — Submit a diagnosis. Auth: required. Tier: free (10/mo), premium.
 * multipart/form-data; fields + images[] (1–5). → 201 { diagnosis }
 */
router.post(
  '/',
  requireAuth,
  diagnosisLimiter,
  uploadImages,
  validate(createDiagnosisSchema),
  asyncHandler(async (req, res) => {
    const user = currentUser(req);
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const diagnosis = await diagnosisService.create({
      userId: user.id,
      tier: user.tier,
      body: req.body,
      files: files.map((file) => ({ buffer: file.buffer, mimetype: file.mimetype })),
    });
    return sendSuccess(res, diagnosis, 201);
  })
);

/** GET /api/v1/diagnoses — List diagnoses. Auth: required. Free: last 30 days. → 200 [summary] */
router.get(
  '/',
  requireAuth,
  generalLimiter,
  validate(listDiagnosesSchema, 'query'),
  asyncHandler(async (req, res) => {
    const user = currentUser(req);
    // Safe: `validate(..., 'query')` replaced req.query with the parsed, typed value.
    const filters = req.query as unknown as ListDiagnosesInput;
    const { data, meta } = await diagnosisService.list(user.id, user.tier, filters);
    return sendPaginated(res, data, meta);
  })
);

/** GET /api/v1/diagnoses/:id — Get one (own only). Auth: required. → 200 { diagnosis } */
router.get(
  '/:id',
  requireAuth,
  generalLimiter,
  asyncHandler(async (req, res) => {
    const diagnosis = await diagnosisService.getById(req.params.id, currentUser(req).id);
    return sendSuccess(res, diagnosis);
  })
);

/** PATCH /api/v1/diagnoses/:id/outcome — Record the treatment outcome + note. Auth: required.
 *  Available to all users: outcome tracking feeds back into detection quality over time (spec §7). */
router.patch(
  '/:id/outcome',
  requireAuth,
  generalLimiter,
  validate(diagnosisOutcomeSchema),
  asyncHandler(async (req, res) => {
    const diagnosis = await diagnosisService.addOutcome(req.params.id, currentUser(req).id, req.body);
    return sendSuccess(res, diagnosis);
  })
);

/** GET /api/v1/diagnoses/:id/export — Export PDF report. Auth: required. Tier: premium. */
router.get(
  '/:id/export',
  requireAuth,
  requireTier(AccessTier.PREMIUM),
  generalLimiter,
  asyncHandler(async (req, res) => {
    const result = await diagnosisService.exportReport(req.params.id, currentUser(req).id);
    return sendSuccess(res, result);
  })
);

export default router;
