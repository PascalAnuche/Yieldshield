/**
 * Store purchases (App Store / Play Store) via RevenueCat.
 *
 * Apple and Google require in-app purchase for digital subscriptions, so premium is bought through
 * the native store rather than a card form. This module is the only place that touches the
 * purchase SDK.
 *
 * `react-native-purchases` is a native module: it does not exist in Expo Go or on web. Rather than
 * crash there, every function reports `unavailable` so the paywall can still be designed, reviewed
 * and translated before the dev build exists. Import is deferred for the same reason — a top-level
 * import would throw at module load on those platforms.
 *
 * Buying never grants access by itself. The app tells the API a purchase happened and the server
 * confirms it with RevenueCat before changing the tier (.agent/skills/payment-integration/SKILL.md).
 */

import { Platform } from 'react-native';

/** Matches REVENUECAT_ENTITLEMENT_ID on the API. */
const ENTITLEMENT_ID = 'premium';

export interface StorePackage {
  /** RevenueCat package identifier, passed back to purchase(). */
  readonly id: string;
  /** Localised price string from the store, e.g. "₦2,500". Already in the user's currency. */
  readonly priceLabel: string;
  readonly billing: 'monthly' | 'annual';
}

export type PurchaseOutcome =
  | { readonly status: 'purchased' }
  | { readonly status: 'cancelled' }
  | { readonly status: 'unavailable'; readonly reason: string }
  | { readonly status: 'error'; readonly message: string };

/** Native purchases exist only in a real build; Expo Go and web have no store to talk to. */
export const isPurchaseSupported = (): boolean =>
  Platform.OS === 'ios' || Platform.OS === 'android';

/**
 * Load the SDK only when it can work. Returns null anywhere it can't, so callers degrade instead
 * of throwing.
 */
async function loadSdk(): Promise<typeof import('react-native-purchases') | null> {
  if (!isPurchaseSupported()) return null;
  try {
    return await import('react-native-purchases');
  } catch {
    // Expected until the dev build includes the native module.
    return null;
  }
}

/**
 * Identify the user to RevenueCat so store events carry our user id as `app_user_id` — that is
 * what lets the webhook find the right account. Safe to call on every sign-in.
 */
export async function identify(userId: string): Promise<void> {
  const sdk = await loadSdk();
  if (!sdk) return;
  try {
    await sdk.default.logIn(userId);
  } catch {
    // Non-fatal: the purchase flow will surface a real error if it matters.
  }
}

/** Clear the store identity on sign-out so the next user isn't attributed to the previous one. */
export async function forgetUser(): Promise<void> {
  const sdk = await loadSdk();
  if (!sdk) return;
  try {
    await sdk.default.logOut();
  } catch {
    // Non-fatal.
  }
}

/**
 * Available subscription packages with store-localised prices.
 *
 * Prices come from the store rather than our own constants: Apple and Google convert and display
 * currency per storefront, and a hardcoded "₦2,500" would be wrong for anyone outside Nigeria.
 */
export async function getPackages(): Promise<readonly StorePackage[]> {
  const sdk = await loadSdk();
  if (!sdk) return [];

  try {
    const offerings = await sdk.default.getOfferings();
    const current = offerings.current;
    if (!current) return [];

    return current.availablePackages.map((pkg) => ({
      id: pkg.identifier,
      priceLabel: pkg.product.priceString,
      billing: /annual|year/i.test(pkg.identifier) ? ('annual' as const) : ('monthly' as const),
    }));
  } catch {
    return [];
  }
}

/** Run the native purchase sheet. The caller must then sync with the API to have tier granted. */
export async function purchase(packageId: string): Promise<PurchaseOutcome> {
  const sdk = await loadSdk();
  if (!sdk) {
    return {
      status: 'unavailable',
      reason: isPurchaseSupported()
        ? 'In-app purchases need the full app build, not Expo Go.'
        : 'Subscriptions are purchased in the mobile app.',
    };
  }

  try {
    const offerings = await sdk.default.getOfferings();
    const target = offerings.current?.availablePackages.find((p) => p.identifier === packageId);
    if (!target) return { status: 'error', message: 'That plan is not available right now.' };

    const { customerInfo } = await sdk.default.purchasePackage(target);
    const active = customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
    return active ? { status: 'purchased' } : { status: 'error', message: 'Purchase did not complete.' };
  } catch (error) {
    // The SDK flags a user-cancelled sheet, which is not an error worth showing.
    if (typeof error === 'object' && error !== null && 'userCancelled' in error) {
      if ((error as { userCancelled?: boolean }).userCancelled) return { status: 'cancelled' };
    }
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Could not complete the purchase.',
    };
  }
}

/** Re-check entitlements after a reinstall or device change. */
export async function restore(): Promise<PurchaseOutcome> {
  const sdk = await loadSdk();
  if (!sdk) {
    return { status: 'unavailable', reason: 'Restoring purchases needs the mobile app.' };
  }

  try {
    const customerInfo = await sdk.default.restorePurchases();
    return customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined
      ? { status: 'purchased' }
      : { status: 'error', message: 'No previous subscription was found for this account.' };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Could not restore purchases.',
    };
  }
}
