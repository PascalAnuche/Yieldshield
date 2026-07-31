/**
 * Usage metering. Every AI call costs money, so each tier's monthly allowance is enforced here —
 * server-side, never from client state (.agent/skills/payment-integration/SKILL.md).
 *
 * One module owns both quotas so the limit a user is shown is always the limit they hit. The
 * allowances themselves live in @shared/constants/USAGE_LIMITS, which documents the economics.
 */

import { AccessTier } from '@shared/constants/ENUMS';
import { ApiErrorCode } from '@shared/constants/ERROR_CODES';
import { limitsFor, startOfMonthIso } from '@shared/constants/USAGE_LIMITS';

import { db } from '../db/knex';
import { TABLES } from '../models/tables';
import { AppError } from '../utils/AppError';

export interface FeatureUsage {
  readonly used: number;
  readonly limit: number;
  readonly remaining: number;
}

export interface UsageSummary {
  readonly tier: AccessTier;
  readonly diagnoses: FeatureUsage;
  readonly chat: FeatureUsage;
  /** When the current allowance resets — the first instant of next month, UTC. */
  readonly resets_at: string;
}

/** First instant of next month, UTC. */
function nextMonthIso(now: Date = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString();
}

async function countDiagnosesThisMonth(userId: string): Promise<number> {
  const [row] = await db(TABLES.DIAGNOSES)
    .where({ user_id: userId })
    .andWhere('created_at', '>=', startOfMonthIso())
    .count<{ count: string }[]>('* as count');
  return Number(row?.count ?? 0);
}

/** Only the user's own turns count — assistant replies are not something they chose to spend. */
async function countChatMessagesThisMonth(userId: string): Promise<number> {
  const [row] = await db(TABLES.CHAT_MESSAGES)
    .where({ user_id: userId, role: 'user' })
    .andWhere('created_at', '>=', startOfMonthIso())
    .count<{ count: string }[]>('* as count');
  return Number(row?.count ?? 0);
}

const toFeature = (used: number, limit: number): FeatureUsage => ({
  used,
  limit,
  remaining: Math.max(0, limit - used),
});

export const usageService = {
  /** Throws DIAGNOSIS_LIMIT_REACHED when the tier's monthly diagnosis allowance is spent. */
  async assertDiagnosisAllowed(userId: string, tier: AccessTier): Promise<void> {
    const limit = limitsFor(tier).diagnosesPerMonth;
    const used = await countDiagnosesThisMonth(userId);
    if (used < limit) return;

    throw new AppError(
      ApiErrorCode.DIAGNOSIS_LIMIT_REACHED,
      tier === AccessTier.FREE
        ? `You have used all ${limit} free diagnoses this month. Upgrade to Premium for more.`
        : `You have reached this month's limit of ${limit} diagnoses. It resets at the start of next month.`
    );
  },

  /** Throws CHAT_LIMIT_REACHED when the tier's monthly chat allowance is spent. */
  async assertChatAllowed(userId: string, tier: AccessTier): Promise<void> {
    const limit = limitsFor(tier).chatMessagesPerMonth;
    const used = await countChatMessagesThisMonth(userId);
    if (used < limit) return;

    throw new AppError(
      ApiErrorCode.CHAT_LIMIT_REACHED,
      tier === AccessTier.FREE
        ? `You have used all ${limit} free questions this month. Upgrade to Premium to keep asking.`
        : `You have reached this month's limit of ${limit} questions. It resets at the start of next month.`
    );
  },

  /** Current allowance and consumption, for the app to display before a limit is hit. */
  async summary(userId: string, tier: AccessTier): Promise<UsageSummary> {
    const limits = limitsFor(tier);
    const [diagnoses, chat] = await Promise.all([
      countDiagnosesThisMonth(userId),
      countChatMessagesThisMonth(userId),
    ]);

    return {
      tier,
      diagnoses: toFeature(diagnoses, limits.diagnosesPerMonth),
      chat: toFeature(chat, limits.chatMessagesPerMonth),
      resets_at: nextMonthIso(),
    };
  },
};
