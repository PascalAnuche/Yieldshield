/**
 * Payment service. Owns subscription initiation, server-side verification, cancellation, and
 * webhook handling. Tier access is granted only after server-side verification — never from client
 * state. Webhook events are idempotent via the unique `processor_event_id`
 * (.agent/skills/payment-integration/SKILL.md).
 */

import { AccessTier, NotificationType } from '@shared/constants/ENUMS';

import { db } from '../db/knex';
import { PAYMENT_PLANS, PaymentPlanId, PaymentProcessor } from '../constants/PAYMENT_PLANS';
import { TABLES, type SubscriptionRow, type UserRow } from '../models/tables';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';
import * as paystack from './providers/paystack.provider';
import * as stripe from './providers/stripe.provider';

interface InitiateArgs {
  readonly userId: string;
  readonly plan: PaymentPlanId;
  readonly processor: PaymentProcessor;
}

interface WebhookResult {
  readonly handled: boolean;
  readonly invalidSignature?: boolean;
}

/** Internal normalized action derived from a processor event type. */
enum SubscriptionAction {
  ACTIVATE = 'activate',
  RENEW = 'renew',
  CANCEL_AT_PERIOD_END = 'cancel_at_period_end',
  EXPIRE = 'expire',
  PAYMENT_FAILED = 'payment_failed',
  DISPUTE = 'dispute',
  IGNORE = 'ignore',
}

function normalizeEvent(eventType: string): SubscriptionAction {
  switch (eventType) {
    case 'charge.success':
    case 'subscription.create':
    case 'subscription.created':
    case 'checkout.session.completed':
      return SubscriptionAction.ACTIVATE;
    case 'subscription.renewed':
    case 'invoice.paid':
    case 'invoice.payment_succeeded':
      return SubscriptionAction.RENEW;
    case 'subscription.cancelled':
    case 'subscription.disable':
      return SubscriptionAction.CANCEL_AT_PERIOD_END;
    case 'subscription.expired':
    case 'customer.subscription.deleted':
      return SubscriptionAction.EXPIRE;
    case 'payment.failed':
    case 'invoice.payment_failed':
      return SubscriptionAction.PAYMENT_FAILED;
    case 'charge.dispute':
    case 'charge.dispute.create':
    case 'charge.dispute.created':
      return SubscriptionAction.DISPUTE;
    default:
      return SubscriptionAction.IGNORE;
  }
}

async function setTier(userId: string, tier: AccessTier): Promise<void> {
  await db(TABLES.USERS).where({ id: userId }).update({ tier, updated_at: new Date().toISOString() });
}

async function upsertSubscription(userId: string, patch: Partial<SubscriptionRow>): Promise<void> {
  const existing = await db<SubscriptionRow>(TABLES.SUBSCRIPTIONS).where({ user_id: userId }).first();
  if (existing) {
    await db(TABLES.SUBSCRIPTIONS)
      .where({ user_id: userId })
      .update({ ...patch, updated_at: new Date().toISOString() });
  } else {
    await db(TABLES.SUBSCRIPTIONS).insert({ user_id: userId, ...patch });
  }
}

export const paymentService = {
  async initiate({ userId, plan, processor }: InitiateArgs): Promise<{ payment_url: string; reference: string }> {
    const user = await db<UserRow>(TABLES.USERS).where({ id: userId }).first();
    if (!user || !user.phone_or_email) {
      throw AppError.validation('Add a phone number or email to your account before subscribing.');
    }
    const planDef = PAYMENT_PLANS[plan];
    const email = user.phone_or_email;

    const session =
      processor === PaymentProcessor.PAYSTACK
        ? await paystack.initializeTransaction(email, planDef)
        : await stripe.initializeTransaction(email, planDef);

    await upsertSubscription(userId, {
      plan,
      processor,
      processor_reference: session.reference,
      status: 'pending',
    });

    return { payment_url: session.paymentUrl, reference: session.reference };
  },

  async verify(
    userId: string,
    reference: string
  ): Promise<{ tier: AccessTier; plan: string | null; subscription_end: string | null }> {
    const sub = await db<SubscriptionRow>(TABLES.SUBSCRIPTIONS).where({ user_id: userId }).first();
    if (!sub || sub.processor_reference !== reference) {
      throw AppError.notFound('We could not find that payment. Please contact support.');
    }

    const verification =
      sub.processor === PaymentProcessor.STRIPE
        ? await stripe.verifyTransaction(reference)
        : await paystack.verifyTransaction(reference);

    if (!verification.success) {
      throw AppError.validation('That payment did not complete. Please try again.');
    }

    const plan = (sub.plan as PaymentPlanId | null) ?? PaymentPlanId.PREMIUM_MONTHLY;
    const periodDays = PAYMENT_PLANS[plan].periodDays;
    const periodEnd = new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000).toISOString();

    await setTier(userId, AccessTier.PREMIUM);
    await upsertSubscription(userId, {
      status: 'active',
      current_period_end: periodEnd,
      cancel_at_period_end: false,
    });

    await db(TABLES.PAYMENT_EVENTS).insert({
      processor: sub.processor ?? 'unknown',
      processor_reference: reference,
      event_type: 'payment.verified',
      user_id: userId,
      amount: verification.amount,
      currency: verification.currency,
      plan,
      status: 'success',
    });

    return { tier: AccessTier.PREMIUM, plan, subscription_end: periodEnd };
  },

  async getSubscription(userId: string): Promise<{
    tier: AccessTier;
    plan: string | null;
    subscription_end: string | null;
    cancel_at_period_end: boolean;
  }> {
    const user = await db<UserRow>(TABLES.USERS).where({ id: userId }).first();
    const sub = await db<SubscriptionRow>(TABLES.SUBSCRIPTIONS).where({ user_id: userId }).first();
    return {
      tier: user?.tier ?? AccessTier.FREE,
      plan: sub?.plan ?? null,
      subscription_end: sub?.current_period_end ?? null,
      cancel_at_period_end: sub?.cancel_at_period_end ?? false,
    };
  },

  async cancel(userId: string): Promise<{ subscription_end: string | null }> {
    const sub = await db<SubscriptionRow>(TABLES.SUBSCRIPTIONS).where({ user_id: userId }).first();
    if (!sub || sub.status !== 'active') {
      throw AppError.validation('You do not have an active subscription to cancel.');
    }
    await upsertSubscription(userId, { cancel_at_period_end: true });
    return { subscription_end: sub.current_period_end };
  },

  /** Process a verified webhook event idempotently. Signature must already be verified by caller. */
  async handleWebhook(
    processor: PaymentProcessor,
    rawBody: Buffer,
    signature: string | undefined
  ): Promise<WebhookResult> {
    const valid =
      processor === PaymentProcessor.PAYSTACK
        ? paystack.verifyWebhook(rawBody, signature)
        : stripe.verifyWebhook(rawBody, signature);

    if (!valid) {
      logger.warn({ event: 'webhook_invalid_signature', processor });
      return { handled: false, invalidSignature: true };
    }

    const payload = JSON.parse(rawBody.toString('utf8')) as Record<string, unknown>;
    const eventType = String(payload.event ?? payload.type ?? '');
    const eventId = String(payload.id ?? `${processor}:${eventType}:${Date.now()}`);

    // Idempotency: skip if we've already recorded this event.
    const seen = await db(TABLES.PAYMENT_EVENTS).where({ processor_event_id: eventId }).first();
    if (seen) return { handled: true };

    const action = normalizeEvent(eventType);
    const data = (payload.data ?? {}) as Record<string, unknown>;
    const reference = typeof data.reference === 'string' ? data.reference : null;

    const sub = reference
      ? await db<SubscriptionRow>(TABLES.SUBSCRIPTIONS).where({ processor_reference: reference }).first()
      : null;
    const userId = sub?.user_id ?? null;

    if (userId) {
      switch (action) {
        case SubscriptionAction.ACTIVATE:
        case SubscriptionAction.RENEW: {
          const plan = (sub?.plan as PaymentPlanId | null) ?? PaymentPlanId.PREMIUM_MONTHLY;
          const periodEnd = new Date(Date.now() + PAYMENT_PLANS[plan].periodDays * 86_400_000).toISOString();
          await setTier(userId, AccessTier.PREMIUM);
          await upsertSubscription(userId, { status: 'active', current_period_end: periodEnd });
          break;
        }
        case SubscriptionAction.CANCEL_AT_PERIOD_END:
          await upsertSubscription(userId, { cancel_at_period_end: true });
          break;
        case SubscriptionAction.EXPIRE:
          await setTier(userId, AccessTier.FREE);
          await upsertSubscription(userId, { status: 'expired' });
          break;
        case SubscriptionAction.PAYMENT_FAILED:
          await db(TABLES.NOTIFICATIONS).insert({
            user_id: userId,
            type: NotificationType.SYSTEM,
            message: 'Your subscription payment failed. Please update your payment method.',
          });
          break;
        case SubscriptionAction.DISPUTE:
          logger.warn({ event: 'payment_dispute', userId });
          break;
        case SubscriptionAction.IGNORE:
          break;
      }
    }

    await db(TABLES.PAYMENT_EVENTS).insert({
      processor,
      processor_event_id: eventId,
      processor_reference: reference,
      event_type: eventType || 'unknown',
      user_id: userId,
      status: 'processed',
    });

    return { handled: true };
  },
};
