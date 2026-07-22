/**
 * Payment validation schemas (Zod) — shared between client and server. Plan and processor values
 * match the constants in api/constants/PAYMENT_PLANS.ts (the shared layer is the boundary and does
 * not import server code).
 */

import { z } from 'zod';

export const initiatePaymentSchema = z
  .object({
    plan: z.enum(['premium_monthly', 'premium_annual']),
    processor: z.enum(['paystack', 'stripe']),
  })
  .strict();

export const verifyPaymentSchema = z
  .object({
    reference: z.string().min(1),
  })
  .strict();

export const listNotificationsSchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    per_page: z.coerce.number().int().min(1).max(50).default(20),
    is_read: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
  })
  .strict();

export type InitiatePaymentInput = z.infer<typeof initiatePaymentSchema>;
export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;
