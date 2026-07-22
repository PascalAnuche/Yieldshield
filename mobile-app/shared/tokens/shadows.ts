/**
 * Shadow tokens — sourced from token/agridag-shadows.json.
 *
 * Two representations are provided because the platforms differ:
 *  - `shadows`     : React Native style objects (spread into a StyleSheet entry).
 *  - `shadowCss`   : raw CSS box-shadow strings for the web / landing page.
 *
 * Rules (see .agent/rules/RULES.md, .agent/skills/shadows/SKILL.md):
 *  - All shadow bases are warm-tinted (primary-800) or a semantic color — never cool grey/black.
 *  - `shadow-2xl` is web/landing-page only.
 *  - `shadow-brand-glow` is the accessibility focus ring for primary interactive elements.
 *  - `shadow-inner` is for pressed/active states only (RN has no inset shadow — see note).
 */

export interface ShadowStyle {
  readonly shadowColor: string;
  readonly shadowOffset: { readonly width: number; readonly height: number };
  readonly shadowOpacity: number;
  readonly shadowRadius: number;
  /** Android elevation — approximates the iOS shadow layer. */
  readonly elevation: number;
}

const PRIMARY_800 = '#92400E';
const PRIMARY_600 = '#D97706';
const SUCCESS_600 = '#65A30D';
const ERROR_600 = '#E11D48';

const empty: ShadowStyle = {
  shadowColor: PRIMARY_800,
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0,
  shadowRadius: 0,
  elevation: 0,
};

export const shadows = {
  xs: { ...empty, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 2, elevation: 1 },
  sm: { ...empty, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3, elevation: 2 },
  md: { ...empty, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 6, elevation: 3 },
  lg: { ...empty, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.08, shadowRadius: 15, elevation: 4 },
  xl: { ...empty, shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.09, shadowRadius: 25, elevation: 5 },
  /** Web/landing-page only — do not use in the mobile app (.agent/rules/platform-rules.md). */
  '2xl': { ...empty, shadowOffset: { width: 0, height: 25 }, shadowOpacity: 0.12, shadowRadius: 50, elevation: 6 },
  /** RN cannot render inset shadows; components express pressed state with a darker fill instead. */
  inner: { ...empty },
  brandGlow: { ...empty, shadowColor: PRIMARY_600, shadowOpacity: 0.2, shadowRadius: 3, elevation: 0 },
  amberCard: {
    ...empty,
    shadowColor: PRIMARY_600,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 3,
  },
  successGlow: { ...empty, shadowColor: SUCCESS_600, shadowOpacity: 0.18, shadowRadius: 3, elevation: 0 },
  errorGlow: { ...empty, shadowColor: ERROR_600, shadowOpacity: 0.16, shadowRadius: 3, elevation: 0 },
  none: { ...empty },
} as const satisfies Record<string, ShadowStyle>;

export const shadowCss = {
  'shadow-xs': '0px 1px 2px rgba(146, 64, 14, 0.06)',
  'shadow-sm': '0px 1px 3px rgba(146, 64, 14, 0.08), 0px 1px 2px rgba(146, 64, 14, 0.06)',
  'shadow-md': '0px 4px 6px rgba(146, 64, 14, 0.07), 0px 2px 4px rgba(146, 64, 14, 0.06)',
  'shadow-lg': '0px 10px 15px rgba(146, 64, 14, 0.08), 0px 4px 6px rgba(146, 64, 14, 0.05)',
  'shadow-xl': '0px 20px 25px rgba(146, 64, 14, 0.09), 0px 8px 10px rgba(146, 64, 14, 0.05)',
  'shadow-2xl': '0px 25px 50px rgba(146, 64, 14, 0.12)',
  'shadow-inner': 'inset 0px 2px 4px rgba(146, 64, 14, 0.08)',
  'shadow-brand-glow': '0px 0px 0px 3px rgba(217, 119, 6, 0.20), 0px 1px 3px rgba(146, 64, 14, 0.10)',
  'shadow-amber-card': '0px 4px 12px rgba(217, 119, 6, 0.14), 0px 1px 4px rgba(217, 119, 6, 0.08)',
  'shadow-success-glow': '0px 0px 0px 3px rgba(101, 163, 13, 0.18), 0px 2px 6px rgba(77, 124, 15, 0.10)',
  'shadow-error-glow': '0px 0px 0px 3px rgba(225, 29, 72, 0.16), 0px 2px 6px rgba(190, 18, 60, 0.10)',
  'shadow-none': 'none',
} as const;

export type ShadowToken = keyof typeof shadows;
