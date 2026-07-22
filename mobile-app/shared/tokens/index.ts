/**
 * Design token barrel — the single import surface for all AgriDiag/YieldShield tokens.
 * Usage: `import { colors, spacing, radius, shadows, typography, iconSize } from '@shared/tokens';`
 *
 * All values are generated from token/agridag-*.json and docs/token-reference.md. Never hardcode
 * raw hex, px, or box-shadow values in component code (see .agent/rules/design-system.md).
 */

export { colors } from './colors';
export type { ColorScale } from './colors';

export { spacing } from './spacing';
export type { SpacingToken } from './spacing';

export { radius } from './radius';
export type { RadiusToken } from './radius';

export { iconSize } from './icons';
export type { IconSizeToken } from './icons';

export { shadows, shadowCss } from './shadows';
export type { ShadowStyle, ShadowToken } from './shadows';

export { typography } from './typography';
export type { TypeStyle, TypeToken } from './typography';
