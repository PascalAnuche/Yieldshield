/**
 * Subscription plan definitions. Plan IDs are constants — never hardcoded strings in service or
 * route files (.agent/skills/payment-integration/SKILL.md).
 */

export enum PaymentProcessor {
  PAYSTACK = 'paystack',
  STRIPE = 'stripe',
  /** App Store / Play Store billing, brokered by RevenueCat. */
  REVENUECAT = 'revenuecat',
}

export enum PaymentPlanId {
  PREMIUM_MONTHLY = 'premium_monthly',
  PREMIUM_ANNUAL = 'premium_annual',
}

export interface PaymentPlan {
  readonly id: PaymentPlanId;
  readonly processorPlanKey: string;
  readonly billing: 'monthly' | 'annual';
  readonly priceNgnKobo: number; // Paystack charges in kobo
  readonly priceUsdCents: number; // Stripe charges in cents
  readonly periodDays: number;
}

export const PAYMENT_PLANS: Readonly<Record<PaymentPlanId, PaymentPlan>> = {
  [PaymentPlanId.PREMIUM_MONTHLY]: {
    id: PaymentPlanId.PREMIUM_MONTHLY,
    processorPlanKey: 'yieldshield-premium-monthly',
    billing: 'monthly',
    priceNgnKobo: 250_000, // ₦2,500
    priceUsdCents: 200, // $2
    periodDays: 30,
  },
  [PaymentPlanId.PREMIUM_ANNUAL]: {
    id: PaymentPlanId.PREMIUM_ANNUAL,
    processorPlanKey: 'yieldshield-premium-annual',
    billing: 'annual',
    priceNgnKobo: 2_400_000, // ₦24,000
    priceUsdCents: 1_900, // $19
    periodDays: 365,
  },
};
