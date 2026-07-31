/**
 * RevenueCat adapter — the billing rail for App Store and Play Store purchases.
 *
 * Apple and Google require in-app purchase for digital subscriptions, so the app cannot charge
 * through Paystack or Stripe. RevenueCat sits in front of both stores: the app completes the native
 * purchase, RevenueCat validates the receipt with the store, and then tells us. Tier is granted
 * from that server-to-server signal, never from anything the client reports
 * (.agent/skills/payment-integration/SKILL.md).
 *
 * Webhook auth is a shared secret sent in the Authorization header — RevenueCat does not HMAC the
 * body, so the secret is compared in constant time and must be configured on both ends.
 */

import { loadConfig } from '../../config/env';
import { safeEqual } from '../../utils/crypto';

const API_BASE = 'https://api.revenuecat.com/v1';

/** The lifecycle events we act on. Anything else is recorded and ignored. */
export type RevenueCatEventType =
  | 'INITIAL_PURCHASE'
  | 'RENEWAL'
  | 'UNCANCELLATION'
  | 'NON_RENEWING_PURCHASE'
  | 'PRODUCT_CHANGE'
  | 'TRANSFER'
  | 'CANCELLATION'
  | 'EXPIRATION'
  | 'BILLING_ISSUE'
  | 'SUBSCRIBER_ALIAS'
  | 'TEST';

export interface RevenueCatEvent {
  readonly id: string;
  readonly type: RevenueCatEventType;
  /** Our own user id — the app calls Purchases.logIn(userId) so this maps straight to users.id. */
  readonly appUserId: string | null;
  readonly productId: string | null;
  readonly entitlementIds: readonly string[];
  /** When access lapses, ISO. Null for events that don't carry one. */
  readonly expiresAt: string | null;
  readonly store: string | null;
  readonly environment: string | null;
}

/**
 * Constant-time check of the shared secret RevenueCat sends in `Authorization`.
 * Returns false when unconfigured, so a missing secret fails closed rather than accepting anything.
 */
export function verifyWebhook(authorization: string | undefined): boolean {
  const secret = loadConfig().REVENUECAT_WEBHOOK_SECRET;
  if (!secret || !authorization) return false;

  // Accept both the bare secret and a "Bearer <secret>" form, since the dashboard allows either.
  const provided = authorization.startsWith('Bearer ') ? authorization.slice(7) : authorization;
  return safeEqual(provided, secret);
}

/** Narrow the webhook body to the fields we use. Returns null when it isn't a RevenueCat event. */
export function parseEvent(payload: unknown): RevenueCatEvent | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const event = (payload as { event?: unknown }).event;
  if (typeof event !== 'object' || event === null) return null;

  const raw = event as Record<string, unknown>;
  const type = typeof raw.type === 'string' ? (raw.type as RevenueCatEventType) : null;
  if (!type) return null;

  const expiresMs = typeof raw.expiration_at_ms === 'number' ? raw.expiration_at_ms : null;

  return {
    // RevenueCat guarantees event ids are unique — they drive our idempotency check.
    id: typeof raw.id === 'string' ? raw.id : `revenuecat:${type}:${Date.now()}`,
    type,
    appUserId: typeof raw.app_user_id === 'string' ? raw.app_user_id : null,
    productId: typeof raw.product_id === 'string' ? raw.product_id : null,
    entitlementIds: Array.isArray(raw.entitlement_ids)
      ? raw.entitlement_ids.filter((id): id is string => typeof id === 'string')
      : [],
    expiresAt: expiresMs ? new Date(expiresMs).toISOString() : null,
    store: typeof raw.store === 'string' ? raw.store : null,
    environment: typeof raw.environment === 'string' ? raw.environment : null,
  };
}

export interface SubscriberEntitlement {
  readonly active: boolean;
  readonly expiresAt: string | null;
  readonly productId: string | null;
}

/**
 * Ask RevenueCat directly whether a user currently holds the entitlement.
 *
 * Used to confirm a purchase the app just completed, and to reconcile if a webhook was missed —
 * so access never depends on a delivery we might not have received.
 */
export async function getEntitlement(
  appUserId: string,
  entitlementId: string
): Promise<SubscriberEntitlement> {
  const config = loadConfig();
  if (!config.REVENUECAT_API_KEY) {
    throw new Error('REVENUECAT_API_KEY is not set; cannot verify a purchase server-side.');
  }

  const response = await fetch(`${API_BASE}/subscribers/${encodeURIComponent(appUserId)}`, {
    headers: {
      Authorization: `Bearer ${config.REVENUECAT_API_KEY}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`RevenueCat ${response.status}: ${detail.slice(0, 200)}`);
  }

  const json = (await response.json()) as {
    subscriber?: {
      entitlements?: Record<string, { expires_date?: string | null; product_identifier?: string }>;
    };
  };

  const entitlement = json.subscriber?.entitlements?.[entitlementId];
  if (!entitlement) return { active: false, expiresAt: null, productId: null };

  // A null expiry means a lifetime/non-expiring entitlement, which is active.
  const expiresAt = entitlement.expires_date ?? null;
  const active = expiresAt === null || new Date(expiresAt).getTime() > Date.now();

  return { active, expiresAt, productId: entitlement.product_identifier ?? null };
}
