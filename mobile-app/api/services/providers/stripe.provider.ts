/**
 * Stripe provider — secondary processor for international users. Webhook signatures are verified
 * by recomputing HMAC-SHA256 over `${timestamp}.${rawBody}` and comparing to the `v1` signature in
 * the `stripe-signature` header (.agent/skills/payment-integration/SKILL.md). No card data touches
 * our servers.
 */

import { z } from 'zod';

import { loadConfig } from '../../config/env';
import { hmacSha256, safeEqual } from '../../utils/crypto';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

import type { PaymentPlan } from '../../constants/PAYMENT_PLANS';
import type { ProcessorSession, ProcessorVerification } from './paystack.provider';

const STRIPE_BASE = 'https://api.stripe.com/v1';

const sessionSchema = z.object({ id: z.string(), url: z.string().url() });
const verifySchema = z.object({
  id: z.string(),
  payment_status: z.string(),
  amount_total: z.number().nullable(),
  currency: z.string().nullable(),
});

async function stripeRequest(path: string, method: 'GET' | 'POST', body?: URLSearchParams): Promise<unknown> {
  const config = loadConfig();
  const response = await fetch(`${STRIPE_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${config.STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });
  if (!response.ok) {
    logger.error({ event: 'stripe_request_failed', path, status: response.status });
    throw AppError.internal('We could not reach the payment processor. Please try again.');
  }
  return response.json();
}

export async function initializeTransaction(email: string, plan: PaymentPlan): Promise<ProcessorSession> {
  const config = loadConfig();
  const params = new URLSearchParams({
    mode: 'payment',
    'customer_email': email,
    'success_url': `${config.API_BASE_URL}/payments/callback?status=success`,
    'cancel_url': `${config.API_BASE_URL}/payments/callback?status=cancelled`,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': String(plan.priceUsdCents),
    'line_items[0][price_data][product_data][name]': plan.processorPlanKey,
  });

  const parsed = sessionSchema.safeParse(await stripeRequest('/checkout/sessions', 'POST', params));
  if (!parsed.success) throw AppError.internal('We could not start the payment. Please try again.');
  return { paymentUrl: parsed.data.url, reference: parsed.data.id };
}

export async function verifyTransaction(reference: string): Promise<ProcessorVerification> {
  const parsed = verifySchema.safeParse(
    await stripeRequest(`/checkout/sessions/${encodeURIComponent(reference)}`, 'GET')
  );
  if (!parsed.success) throw AppError.internal('We could not confirm the payment. Please contact support.');
  return {
    success: parsed.data.payment_status === 'paid',
    reference: parsed.data.id,
    amount: parsed.data.amount_total ?? 0,
    currency: parsed.data.currency ?? 'usd',
  };
}

/** Parse a `stripe-signature` header into its timestamp and v1 signatures. */
function parseSignatureHeader(header: string): { timestamp: string; signatures: string[] } {
  const parts = header.split(',').map((part) => part.trim());
  let timestamp = '';
  const signatures: string[] = [];
  for (const part of parts) {
    const [key, value] = part.split('=');
    if (key === 't' && value) timestamp = value;
    if (key === 'v1' && value) signatures.push(value);
  }
  return { timestamp, signatures };
}

/** Verify a Stripe webhook signature against the raw request body. */
export function verifyWebhook(rawBody: Buffer, signatureHeader: string | undefined): boolean {
  if (!signatureHeader) return false;
  const { timestamp, signatures } = parseSignatureHeader(signatureHeader);
  if (!timestamp || signatures.length === 0) return false;

  const config = loadConfig();
  const expected = hmacSha256(`${timestamp}.${rawBody.toString('utf8')}`, config.STRIPE_WEBHOOK_SECRET);
  return signatures.some((candidate) => safeEqual(expected, candidate));
}
