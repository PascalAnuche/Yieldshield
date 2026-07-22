import { StyleSheet } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

/** All values are design tokens — no raw hex, px, or shadow strings (.agent/rules/design-system.md). */
export const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    borderRadius: radius.md, // never radius-full on buttons (component-rules.md)
    ...shadows.sm,
  },
  // Variants
  primary: { backgroundColor: colors.primary[600] },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.primary[600] },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.grey[200] },
  destructive: { backgroundColor: colors.error[600] },
  disabled: { backgroundColor: colors.grey[200], borderWidth: 0 },
  // Pressed (darken one stop; RN cannot render inset shadow)
  pressedPrimary: { backgroundColor: colors.primary[700] },
  pressedDestructive: { backgroundColor: colors.error[700] },
  pressedOutline: { backgroundColor: colors.primary[50] },
  // Focus ring — accessibility (shadow-brand-glow)
  focused: { ...shadows.brandGlow },
  // Sizes (heights from component-rules.md)
  lg: { height: 52, paddingHorizontal: spacing[6] },
  md: { height: 44, paddingHorizontal: spacing[5] },
  sm: { height: 36, paddingHorizontal: spacing[3] },
  fullWidth: { alignSelf: 'stretch' },
  // Labels
  label_lg: { ...typography.scale.buttonLg },
  label_md: { ...typography.scale.buttonMd },
  label_sm: { ...typography.scale.buttonSm },
  labelPrimary: { color: colors.grey[0] },
  labelSecondary: { color: colors.primary[600] },
  labelGhost: { color: colors.grey[700] },
  labelDestructive: { color: colors.grey[0] },
  labelDisabled: { color: colors.grey[400] },
});
