/**
 * Webhook routes. No session auth — signature verification is the auth mechanism. The raw request
 * body must be preserved (captured by express.raw in app.ts) for signature checks. Always returns
 * 200 after successful processing so the processor does not retry
 * (.agent/skills/payment-integration/SKILL.md).
 */

import { Router } from 'express';

import { ApiErrorCode } from '@shared/constants/ERROR_CODES';

import { PaymentProcessor } from '../../constants/PAYMENT_PLANS';
import { paymentService } from '../../services/payment.service';
import * as revenuecat from '../../services/providers/revenuecat.provider';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendError, sendSuccess } from '../../utils/response';

const router = Router();

/**
 * POST /api/v1/webhooks/store — App Store / Play Store events via RevenueCat.
 * Auth: shared secret in the Authorization header (RevenueCat does not sign the body).
 */
router.post(
  '/store',
  asyncHandler(async (req, res) => {
    if (!revenuecat.verifyWebhook(req.header('authorization'))) {
      // Also the response when the secret is unconfigured — it fails closed by design.
      return sendError(res, 401, {
        code: ApiErrorCode.UNAUTHENTICATED,
        message: 'Invalid webhook credentials.',
      });
    }

    const result = await paymentService.handleStoreWebhook(req.rawBody ?? Buffer.from(''));

    // A 4xx makes RevenueCat retry; only malformed payloads warrant that, not unknown users.
    if (!result.handled) {
      return sendError(res, 400, {
        code: ApiErrorCode.VALIDATION_ERROR,
        message: 'Unrecognised webhook payload.',
      });
    }

    return sendSuccess(res, { received: true });
  })
);

/** POST /api/v1/webhooks/payment — Receive processor events. Auth: webhook signature. */
router.post(
  '/payment',
  asyncHandler(async (req, res) => {
    const rawBody = req.rawBody ?? Buffer.from('');
    const paystackSig = req.header('x-paystack-signature');
    const stripeSig = req.header('stripe-signature');

    const processor = stripeSig ? PaymentProcessor.STRIPE : PaymentProcessor.PAYSTACK;
    const signature = stripeSig ?? paystackSig;

    const result = await paymentService.handleWebhook(processor, rawBody, signature);

    if (result.invalidSignature) {
      return sendError(res, 400, {
        code: ApiErrorCode.VALIDATION_ERROR,
        message: 'Invalid webhook signature.',
      });
    }

    return sendSuccess(res, { received: true });
  })
);

export default router;
