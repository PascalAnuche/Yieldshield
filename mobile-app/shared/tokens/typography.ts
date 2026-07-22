/**
 * Typography tokens — sourced from token/agridag-typography.json.
 *
 * The source defines line-height as a unitless ratio and letter-spacing in `em`. React Native
 * needs both as absolute px, so they are computed here from the px font size. The original
 * spec values live in token/agridag-typography.json and docs/token-reference.md.
 *
 * Rules (see .agent/rules/RULES.md): DM Serif Display for H1–H3 + display; Inter for everything
 * else. Display sizes (`display-*`) are web/landing-page only. Minimum app size is tag-sm (10px).
 */

type FontWeight = '400' | '500' | '600' | '700';

export interface TypeStyle {
  readonly fontFamily: string;
  readonly fontSize: number;
  readonly fontWeight: FontWeight;
  readonly lineHeight: number;
  readonly letterSpacing: number;
  readonly textTransform?: 'uppercase';
}

const DISPLAY = 'DM Serif Display';
const BODY = 'Inter';

/** Compute absolute line-height (px) from a unitless ratio. */
const lh = (size: number, ratio: number): number => Math.round(size * ratio);
/** Compute absolute letter-spacing (px) from an `em` value. */
const ls = (size: number, em: number): number => Math.round(size * em * 100) / 100;

export const typography = {
  fonts: {
    display: { family: DISPLAY, fallback: 'Georgia, serif' },
    body: { family: BODY, fallback: 'system-ui, sans-serif' },
  },
  /** Convenience aliases used by component styles (e.g. typography.body.family). */
  display: { family: DISPLAY },
  body: { family: BODY },
  scale: {
    // Display — web / landing page only
    display2xl: { fontFamily: DISPLAY, fontSize: 64, fontWeight: '400', lineHeight: lh(64, 1.05), letterSpacing: ls(64, -0.04) },
    displayXl: { fontFamily: DISPLAY, fontSize: 56, fontWeight: '400', lineHeight: lh(56, 1.07), letterSpacing: ls(56, -0.04) },
    displayLg: { fontFamily: DISPLAY, fontSize: 48, fontWeight: '400', lineHeight: lh(48, 1.08), letterSpacing: ls(48, -0.03) },
    // Headings
    h1: { fontFamily: DISPLAY, fontSize: 40, fontWeight: '400', lineHeight: lh(40, 1.1), letterSpacing: ls(40, -0.03) },
    h2: { fontFamily: DISPLAY, fontSize: 32, fontWeight: '400', lineHeight: lh(32, 1.15), letterSpacing: ls(32, -0.03) },
    h3: { fontFamily: DISPLAY, fontSize: 24, fontWeight: '400', lineHeight: lh(24, 1.2), letterSpacing: ls(24, -0.025) },
    h4: { fontFamily: BODY, fontSize: 20, fontWeight: '600', lineHeight: lh(20, 1.25), letterSpacing: ls(20, -0.02) },
    h5: { fontFamily: BODY, fontSize: 18, fontWeight: '600', lineHeight: lh(18, 1.3), letterSpacing: ls(18, -0.02) },
    h6: { fontFamily: BODY, fontSize: 16, fontWeight: '600', lineHeight: lh(16, 1.35), letterSpacing: ls(16, -0.015) },
    // Titles
    titleLg: { fontFamily: BODY, fontSize: 18, fontWeight: '700', lineHeight: lh(18, 1.3), letterSpacing: ls(18, -0.02) },
    titleMd: { fontFamily: BODY, fontSize: 16, fontWeight: '600', lineHeight: lh(16, 1.35), letterSpacing: ls(16, -0.015) },
    titleSm: { fontFamily: BODY, fontSize: 14, fontWeight: '600', lineHeight: lh(14, 1.35), letterSpacing: ls(14, -0.01) },
    // Body
    bodyLg: { fontFamily: BODY, fontSize: 16, fontWeight: '400', lineHeight: lh(16, 1.5), letterSpacing: ls(16, -0.01) },
    bodyMd: { fontFamily: BODY, fontSize: 14, fontWeight: '400', lineHeight: lh(14, 1.5), letterSpacing: ls(14, -0.01) },
    bodySm: { fontFamily: BODY, fontSize: 12, fontWeight: '400', lineHeight: lh(12, 1.5), letterSpacing: ls(12, -0.005) },
    // Buttons
    buttonLg: { fontFamily: BODY, fontSize: 16, fontWeight: '600', lineHeight: lh(16, 1.2), letterSpacing: ls(16, -0.01) },
    buttonMd: { fontFamily: BODY, fontSize: 14, fontWeight: '600', lineHeight: lh(14, 1.2), letterSpacing: ls(14, -0.01) },
    buttonSm: { fontFamily: BODY, fontSize: 12, fontWeight: '600', lineHeight: lh(12, 1.2), letterSpacing: ls(12, -0.005) },
    // Tags — only tokens with positive tracking + uppercase
    tagMd: { fontFamily: BODY, fontSize: 12, fontWeight: '500', lineHeight: lh(12, 1.2), letterSpacing: ls(12, 0.02), textTransform: 'uppercase' },
    tagSm: { fontFamily: BODY, fontSize: 10, fontWeight: '600', lineHeight: lh(10, 1.2), letterSpacing: ls(10, 0.03), textTransform: 'uppercase' },
    // Misc
    label: { fontFamily: BODY, fontSize: 13, fontWeight: '500', lineHeight: lh(13, 1.35), letterSpacing: ls(13, -0.01) },
    caption: { fontFamily: BODY, fontSize: 11, fontWeight: '400', lineHeight: lh(11, 1.45), letterSpacing: ls(11, -0.005) },
  },
} as const satisfies {
  fonts: Record<string, { family: string; fallback: string }>;
  display: { family: string };
  body: { family: string };
  scale: Record<string, TypeStyle>;
};

export type TypeToken = keyof typeof typography.scale;
