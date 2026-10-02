/**
 * Retry and fallback for AI provider calls.
 *
 * Providers refuse requests when a model is busy (HTTP 429/503 — free tiers are turned away
 * first) and usually recover within seconds, so a transient failure is retried with backoff before
 * the user sees an error. Permanent failures (bad key, unknown model, declined content, a malformed
 * reply) fail immediately: retrying those only adds latency.
 *
 * Every attempt runs inside one wall-clock budget, and each attempt is told how much of it is
 * left, so retries can never outlast the app's own request timeout.
 */

/** HTTP statuses that mean "try again shortly" rather than "this request is wrong". */
const TRANSIENT_STATUS = new Set([408, 429, 500, 502, 503, 504]);

/** Providers report HTTP failures as "<Name> <status>: <detail>" (see ai/*.ts). */
const STATUS_PATTERN = /^\w+ (\d{3}):/;

export function isTransientAiError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  // AbortSignal.timeout() rejects with TimeoutError; a stalled call is worth another try.
  if (error.name === 'TimeoutError' || error.name === 'AbortError') return true;
  // fetch() rejects with a TypeError when the connection itself fails.
  if (error instanceof TypeError) return true;
  const match = STATUS_PATTERN.exec(error.message);
  return match ? TRANSIENT_STATUS.has(Number(match[1])) : false;
}

/** One call to one model, given the time it may use. */
export type AiAttempt<T> = (timeoutMs: number) => Promise<T>;

export interface RetryPlan<T> {
  readonly attempts: readonly AiAttempt<T>[];
  /** Wall-clock budget across every attempt and pause. */
  readonly budgetMs: number;
  /** Ceiling for any single attempt, even when more budget remains. */
  readonly maxAttemptMs: number;
  /** Pause before attempt `index` (1-based for retries). */
  readonly backoffMs: (index: number) => number;
  /** Too little time left to be worth starting another attempt. */
  readonly minAttemptMs?: number;
  readonly onRetry?: (index: number, error: unknown) => void;
  readonly sleep?: (ms: number) => Promise<void>;
  readonly now?: () => number;
}

export async function runWithRetry<T>(plan: RetryPlan<T>): Promise<T> {
  const sleep = plan.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const now = plan.now ?? Date.now;
  const minAttemptMs = plan.minAttemptMs ?? 5000;
  const start = now();
  let lastError: unknown = new Error('No AI attempt was made');

  for (const [index, attempt] of plan.attempts.entries()) {
    if (index > 0) {
      const pause = plan.backoffMs(index);
      if (plan.budgetMs - (now() - start) - pause < minAttemptMs) break;
      plan.onRetry?.(index, lastError);
      await sleep(pause);
    }
    const remaining = plan.budgetMs - (now() - start);
    if (remaining < minAttemptMs) break;
    try {
      return await attempt(Math.min(plan.maxAttemptMs, remaining));
    } catch (error) {
      lastError = error;
      if (!isTransientAiError(error)) throw error;
    }
  }
  throw lastError;
}
