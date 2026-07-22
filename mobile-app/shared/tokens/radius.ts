/**
 * Border-radius tokens (px) — from docs/token-reference.md.
 * `radius-full` is for pills, tags, avatars, and toggles only (see .agent/rules/RULES.md).
 * `radius-2xl` is web/landing-page only (see .agent/rules/platform-rules.md).
 */

export const radius = {
  none: 0,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
} as const;

export type RadiusToken = keyof typeof radius;
