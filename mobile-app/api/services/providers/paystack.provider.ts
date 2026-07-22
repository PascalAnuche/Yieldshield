/**
 * Paystack provider — primary processor for the Nigerian / Sub-Saharan market. No raw card data
 * ever touches our servers; the hosted page collects payment details. Webhook signatures are
 * verified with HMAC-SHA512 over the raw body (.agent/skills/payment-integration/SKILL.md).
 */

import { z } from 'zod';

import { loadConfig } from '../../config/env';
import { hmacSha512, safeEqual } from '../../utils/crypto';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

import type { PaymentPlan } from '../../constants/PAYMENT_PLANS';

const PAYSTACK_BASE = 'https://api.paystack.co';

export interface ProcessorSession {
  readonly paymentUrl: string;
  readonly reference: string;
}

export interface ProcessorVerification {
  readonly success: boolean;
  readonly reference: string;
  readonly amount: number;
  readonly currency: string;
}

const initSchema = z.object({
  status: z.boolean(),
  data: z.object({ authorization_url: z.string().url(), reference: z.string() }),
});

const verifySchema = z.object({
  status: z.boolean(),
  data: z.object({
    status: z.string(),
    reference: z.string(),
    amount: z.number(),
    currency: z.string(),
  }),
});

export async function initializeTransaction(
  email: string,
  plan: PaymentPlan
): Promise<ProcessorSession> {
  const config = loadConfig();
  const response = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      amount: plan.priceNgnKobo,
      plan: plan.processorPlanKey,
      callback_url: `${config.API_BASE_URL}/payments/callback`,
    }),
  });

  const parsed = initSchema.safeParse(await response.json());
  if (!response.ok || !parsed.success || !parsed.data.status) {
    logger.error({ event: 'paystack_init_failed', status: response.status });
    throw AppError.internal('We could not start the payment. Please try again.');
  }

  return { paymentUrl: parsed.data.data.authorization_url, reference: parsed.data.data.reference };
}

export async function verifyTransaction(reference: string): Promise<ProcessorVerification> {
  const config = loadConfig();
  const response = await fetch(`${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${config.PAYSTACK_SECRET_KEY}` },
  });

  const parsed = verifySchema.safeParse(await response.json());
  if (!response.ok || !parsed.success) {
    logger.error({ event: 'paystack_verify_failed', status: response.status });
    throw AppError.internal('We could not confirm the payment. Please contact support.');
  }

  const { data } = parsed.data;
  return {
    success: data.status === 'success',
    reference: data.reference,
    amount: data.amount,
    currency: data.currency,
  };
}

/** Verify a webhook signature against the raw request body. */
export function verifyWebhook(rawBody: Buffer, signature: string | undefined): boolean {
  if (!signature) return false;
  const config = loadConfig();
  const expected = hmacSha512(rawBody, config.PAYSTACK_WEBHOOK_SECRET);
  return safeEqual(expected, signature);
}
