/**
 * Payment service. Owns subscription initiation, server-side verification, cancellation, and
 * webhook handling. Tier access is granted only after server-side verification — never from client
 * state. Webhook events are idempotent via the unique `processor_event_id`
 * (.agent/skills/payment-integration/SKILL.md).
 */

import { AccessTier, NotificationType } from '@shared/constants/ENUMS';

import { loadConfig } from '../config/env';
import { db } from '../db/knex';
import { PAYMENT_PLANS, PaymentPlanId, PaymentProcessor } from '../constants/PAYMENT_PLANS';
import { TABLES, type SubscriptionRow, type UserRow } from '../models/tables';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';
import * as paystack from './providers/paystack.provider';
import * as revenuecat from './providers/revenuecat.provider';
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

/**
 * RevenueCat lifecycle → our subscription actions.
 *
 * CANCELLATION means auto-renew was switched off, not that access ended — the user keeps premium
 * until EXPIRATION arrives. Downgrading on CANCELLATION would cut off someone who has already paid
 * for the rest of the period.
 */
function normalizeRevenueCatEvent(type: revenuecat.RevenueCatEventType): SubscriptionAction {
  switch (type) {
    case 'INITIAL_PURCHASE':
    case 'NON_RENEWING_PURCHASE':
    case 'PRODUCT_CHANGE':
    case 'TRANSFER':
      return SubscriptionAction.ACTIVATE;
    case 'RENEWAL':
    case 'UNCANCELLATION':
      return SubscriptionAction.RENEW;
    case 'CANCELLATION':
      return SubscriptionAction.CANCEL_AT_PERIOD_END;
    case 'EXPIRATION':
      return SubscriptionAction.EXPIRE;
    case 'BILLING_ISSUE':
      return SubscriptionAction.PAYMENT_FAILED;
    default:
      return SubscriptionAction.IGNORE;
  }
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

/**
 * users.id is a uuid column, so querying it with a non-uuid string makes Postgres raise rather
 * than return no rows. RevenueCat legitimately sends non-uuid ids — `$RCAnonymousID:…` for a
 * purchase made before the app called logIn() — and an unhandled 500 would make it retry forever.
 */
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

  /**
   * Confirm a store purchase the app just completed, by asking RevenueCat directly.
   *
   * The client tells us *that* it bought something; this checks with RevenueCat whether the
   * entitlement is actually held before granting anything. Also doubles as "Restore purchases"
   * and as a self-heal if a webhook was never delivered.
   */
  async syncStorePurchase(userId: string): Promise<{
    tier: AccessTier;
    subscription_end: string | null;
  }> {
    const entitlementId = loadConfig().REVENUECAT_ENTITLEMENT_ID;
    const entitlement = await revenuecat.getEntitlement(userId, entitlementId);

    if (!entitlement.active) {
      // Not an error: "restore" with nothing to restore is a normal outcome.
      logger.info({ event: 'store_purchase_sync_inactive', userId });
      return { tier: AccessTier.FREE, subscription_end: null };
    }

    await setTier(userId, AccessTier.PREMIUM);
    await upsertSubscription(userId, {
      processor: PaymentProcessor.REVENUECAT,
      processor_reference: entitlement.productId,
      status: 'active',
      current_period_end: entitlement.expiresAt,
      cancel_at_period_end: false,
    });

    logger.info({ event: 'store_purchase_synced', userId, expiresAt: entitlement.expiresAt });
    return { tier: AccessTier.PREMIUM, subscription_end: entitlement.expiresAt };
  },

  /**
   * Process a RevenueCat webhook idempotently. The Authorization secret must already be verified
   * by the caller. `app_user_id` is our own user id, set by Purchases.logIn() in the app.
   */
  async handleStoreWebhook(rawBody: Buffer): Promise<WebhookResult> {
    let payload: unknown;
    try {
      payload = JSON.parse(rawBody.toString('utf8'));
    } catch {
      logger.warn({ event: 'store_webhook_unparseable' });
      return { handled: false };
    }

    const event = revenuecat.parseEvent(payload);
    if (!event) {
      logger.warn({ event: 'store_webhook_unrecognised' });
      return { handled: false };
    }

    // Idempotency: RevenueCat retries until it gets a 2xx, so repeats are expected.
    const seen = await db(TABLES.PAYMENT_EVENTS).where({ processor_event_id: event.id }).first();
    if (seen) return { handled: true };

    // app_user_id is our users.id only if the app called logIn; an anonymous id won't match a row.
    const user =
      event.appUserId && UUID_PATTERN.test(event.appUserId)
        ? await db<UserRow>(TABLES.USERS).where({ id: event.appUserId }).first()
        : undefined;
    const userId = user?.id ?? null;

    // Recorded and acknowledged rather than retried: the event is real, we just can't attribute
    // it. A later sync from the signed-in app reconciles the entitlement.
    if (!userId && event.appUserId) {
      logger.warn({ event: 'store_webhook_unknown_user', appUserId: event.appUserId, type: event.type });
    }

    if (userId) {
      switch (normalizeRevenueCatEvent(event.type)) {
        case SubscriptionAction.ACTIVATE:
        case SubscriptionAction.RENEW:
          await setTier(userId, AccessTier.PREMIUM);
          await upsertSubscription(userId, {
            processor: PaymentProcessor.REVENUECAT,
            processor_reference: event.productId,
            status: 'active',
            current_period_end: event.expiresAt,
            cancel_at_period_end: false,
          });
          break;
        case SubscriptionAction.CANCEL_AT_PERIOD_END:
          // Auto-renew off — access continues until EXPIRATION, so tier is untouched here.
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
            message: 'There was a problem billing your subscription. Please check your payment method.',
          });
          break;
        default:
          break;
      }
    }

    await db(TABLES.PAYMENT_EVENTS).insert({
      processor: PaymentProcessor.REVENUECAT,
      processor_event_id: event.id,
      processor_reference: event.productId,
      event_type: event.type,
      user_id: userId,
      status: 'processed',
    });

    return { handled: true };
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
