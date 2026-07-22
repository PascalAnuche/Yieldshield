import { StyleSheet } from 'react-native';

import { colors, radius, shadows, spacing } from '@shared/tokens';

/** Card types from .agent/rules/component-rules.md. Padding is space-4 on mobile; cards never nest. */
export const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.surface.backgroundCard,
    borderRadius: radius.md,
    padding: spacing[4],
  },
  default: { borderWidth: 1, borderColor: colors.grey[200], ...shadows.sm },
  elevated: { ...shadows.md },
  highlighted: { borderWidth: 1, borderColor: colors.primary[200], ...shadows.amberCard },
  success: { borderWidth: 1, borderColor: colors.success[200], ...shadows.successGlow },
  error: { borderWidth: 1, borderColor: colors.error[200], ...shadows.errorGlow },
});
