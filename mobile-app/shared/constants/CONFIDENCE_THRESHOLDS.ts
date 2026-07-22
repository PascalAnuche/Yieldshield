/**
 * Confidence score thresholds and labels for diagnosis results.
 *
 * These exact bands are mandated by .agent/rules/component-rules.md and
 * .agent/skills/component-builder/SKILL.md. The DiagnosisCard and ConfidenceBadge components
 * must implement this logic precisely. Color is paired with a label and icon — never color alone
 * (.agent/rules/accessibility.md).
 *
 * Scores are fractions in [0, 1] (e.g. 0.87 = 87%).
 */

export const CONFIDENCE_THRESHOLDS = {
  /** >= 80% — show result normally. */
  HIGH: 0.8,
  /** 50%–79% — show result and suggest more photos / detail. */
  MODERATE: 0.5,
} as const;

export enum ConfidenceLevel {
  HIGH = 'high',
  MODERATE = 'moderate',
  LOW = 'low',
}

export interface ConfidencePresentation {
  readonly level: ConfidenceLevel;
  readonly labelKey: string;
  readonly colorToken: string;
  readonly shadowToken: string;
}

/** Maps a confidence level to its design-token presentation (token names, not raw values). */
export const CONFIDENCE_PRESENTATION: Readonly<
  Record<ConfidenceLevel, ConfidencePresentation>
> = {
  [ConfidenceLevel.HIGH]: {
    level: ConfidenceLevel.HIGH,
    labelKey: 'confidence.high',
    colorToken: 'success-600',
    shadowToken: 'shadow-success-glow',
  },
  [ConfidenceLevel.MODERATE]: {
    level: ConfidenceLevel.MODERATE,
    labelKey: 'confidence.moderate',
    colorToken: 'warning-600',
    shadowToken: 'shadow-amber-card',
  },
  [ConfidenceLevel.LOW]: {
    level: ConfidenceLevel.LOW,
    labelKey: 'confidence.low',
    colorToken: 'error-600',
    shadowToken: 'shadow-error-glow',
  },
};

/** Pure classifier — the same banding used on client and server. */
export function classifyConfidence(score: number): ConfidenceLevel {
  if (score >= CONFIDENCE_THRESHOLDS.HIGH) return ConfidenceLevel.HIGH;
  if (score >= CONFIDENCE_THRESHOLDS.MODERATE) return ConfidenceLevel.MODERATE;
  return ConfidenceLevel.LOW;
}
