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
import { asyncHandler } from '../../utils/asyncHandler';
import { sendError, sendSuccess } from '../../utils/response';

const router = Router();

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
