/**
 * Payment routes. Auth required. Tier is granted server-side only after verification
 * (.agent/skills/payment-integration/SKILL.md). The webhook route lives separately (no session auth).
 */

import { Router } from 'express';

import { initiatePaymentSchema, verifyPaymentSchema } from '@shared/validation/payment.validation';

import { PaymentPlanId, PaymentProcessor } from '../../constants/PAYMENT_PLANS';
import { requireAuth } from '../../middleware/auth';
import { generalLimiter } from '../../middleware/rateLimiter';
import { validate } from '../../middleware/validate';
import { paymentService } from '../../services/payment.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { currentUser } from '../../utils/currentUser';
import { sendSuccess } from '../../utils/response';

const router = Router();

/** POST /api/v1/payments/initiate — Start a subscription payment. Auth: required. */
router.post(
  '/initiate',
  requireAuth,
  generalLimiter,
  validate(initiatePaymentSchema),
  asyncHandler(async (req, res) => {
    const result = await paymentService.initiate({
      userId: currentUser(req).id,
      plan: req.body.plan as PaymentPlanId,
      processor: req.body.processor as PaymentProcessor,
    });
    return sendSuccess(res, result);
  })
);

/** POST /api/v1/payments/verify — Verify payment after redirect. Auth: required. */
router.post(
  '/verify',
  requireAuth,
  generalLimiter,
  validate(verifyPaymentSchema),
  asyncHandler(async (req, res) => {
    const result = await paymentService.verify(currentUser(req).id, req.body.reference);
    return sendSuccess(res, result);
  })
);

/** GET /api/v1/payments/subscription — Current subscription status. Auth: required. */
router.get(
  '/subscription',
  requireAuth,
  generalLimiter,
  asyncHandler(async (req, res) => {
    const result = await paymentService.getSubscription(currentUser(req).id);
    return sendSuccess(res, result);
  })
);

/** POST /api/v1/payments/cancel — Cancel at period end. Auth: required. */
router.post(
  '/cancel',
  requireAuth,
  generalLimiter,
  asyncHandler(async (req, res) => {
    const result = await paymentService.cancel(currentUser(req).id);
    return sendSuccess(res, { ...result, cancel_at_period_end: true });
  })
);

export default router;
