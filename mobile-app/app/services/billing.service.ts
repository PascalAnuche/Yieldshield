/**
 * Frontend billing/usage service. Calls the API and maps responses; no business logic, no rendering
 * (.agent/rules/architecture.md).
 *
 * Tier is whatever the server says it is. The app never grants access from a purchase result — it
 * reports the purchase and re-reads the server's answer.
 */

import type { AccessTier } from '@shared/constants/ENUMS';
import type { ServiceResult } from '@shared/types/api.types';

import { request } from './apiClient';

export interface FeatureUsage {
  readonly used: number;
  readonly limit: number;
  readonly remaining: number;
}

export interface UsageSummary {
  readonly tier: AccessTier;
  readonly diagnoses: FeatureUsage;
  readonly chat: FeatureUsage;
  readonly resets_at: string;
}

export interface SubscriptionStatus {
  readonly tier: AccessTier;
  readonly plan: string | null;
  readonly subscription_end: string | null;
  readonly cancel_at_period_end: boolean;
}

export const billingService = {
  /** This month's allowance and consumption, for showing remaining use before a limit is hit. */
  async getUsage(): Promise<ServiceResult<UsageSummary>> {
    return request<UsageSummary>('/users/usage');
  },

  async getSubscription(): Promise<ServiceResult<SubscriptionStatus>> {
    return request<SubscriptionStatus>('/payments/subscription');
  },

  /**
   * Tell the API a store purchase completed so it can verify with RevenueCat and grant the tier.
   * Also the "Restore purchases" path — the server re-checks entitlements either way.
   */
  async syncStorePurchase(): Promise<ServiceResult<{ tier: AccessTier; subscription_end: string | null }>> {
    return request<{ tier: AccessTier; subscription_end: string | null }>('/payments/store/sync', {
      method: 'POST',
    });
  },

  async cancel(): Promise<ServiceResult<{ subscription_end: string | null }>> {
    return request<{ subscription_end: string | null }>('/payments/cancel', { method: 'POST' });
  },
};
