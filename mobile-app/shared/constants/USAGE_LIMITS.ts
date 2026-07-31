/**
 * Per-tier usage allowances.
 *
 * Every AI call costs real money, so these are the ceiling on what a single account can spend.
 * They are shared with the app purely so it can *display* remaining allowance — enforcement is
 * always server-side (.agent/skills/payment-integration/SKILL.md).
 *
 * ## Why these numbers
 *
 * Premium is ₦2,500/month, which nets roughly $1.10 after app-store commission. Measured cost per
 * diagnosis (see AI_SETUP.md) puts break-even at about 22 diagnoses on Opus, 51 on Gemini Pro, or
 * 111 on Haiku — so the diagnosis model chosen by the benchmark decides what these caps can be.
 *
 * The premium cap is deliberately far above what a real farmer needs in a month. It exists to bound
 * an abusive or runaway account, not to ration ordinary use: profitability is decided by the
 * *average* user, the cap only protects against the tail. If a meaningful share of premium users
 * start approaching the cap, that is the signal to move diagnosis to a cheaper model or raise the
 * price — not to quietly lower the cap on people who are paying.
 *
 * Chat is capped too. It looks cheap per message but replays up to ten turns of history each time,
 * which made it comparable to diagnosis in the cost model. Setting AI_CHAT_MODEL to a cheaper model
 * is the intended lever there.
 */

import { AccessTier } from './ENUMS';

export interface TierLimits {
  /** Diagnoses per calendar month. */
  readonly diagnosesPerMonth: number;
  /** Chat messages per calendar month. */
  readonly chatMessagesPerMonth: number;
  /** How far back history stays visible, in days. Null means unlimited. */
  readonly historyDays: number | null;
}

export const USAGE_LIMITS: Readonly<Record<AccessTier, TierLimits>> = {
  [AccessTier.FREE]: {
    diagnosesPerMonth: 10,
    chatMessagesPerMonth: 30,
    historyDays: 30,
  },
  [AccessTier.PREMIUM]: {
    diagnosesPerMonth: 100,
    chatMessagesPerMonth: 500,
    historyDays: null,
  },
  [AccessTier.INSTITUTIONAL]: {
    diagnosesPerMonth: 1_000,
    chatMessagesPerMonth: 5_000,
    historyDays: null,
  },
};

export const limitsFor = (tier: AccessTier): TierLimits =>
  USAGE_LIMITS[tier] ?? USAGE_LIMITS[AccessTier.FREE];

/** First instant of the current calendar month, UTC — the window all monthly quotas reset on. */
export function startOfMonthIso(now: Date = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}
