/**
 * Spacing tokens — 4px base grid (see .agent/rules/RULES.md non-negotiable #2 and
 * docs/token-reference.md). Values are in px. Every spacing value in the product must be
 * one of these tokens; arbitrary pixel values are forbidden in component code.
 */

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
} as const;

export type SpacingToken = keyof typeof spacing;
