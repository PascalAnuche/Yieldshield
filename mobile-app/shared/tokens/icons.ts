/**
 * Icon size tokens (px) — from docs/token-reference.md.
 * Library is Lucide (outline, 1.5px stroke at 24px). Default icon color grey-600,
 * active primary-600 — see .agent/skills/iconography/SKILL.md and .agent/rules/RULES.md.
 */

export const iconSize = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 40,
  '2xl': 48,
} as const;

export type IconSizeToken = keyof typeof iconSize;
