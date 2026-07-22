import { StyleSheet } from 'react-native';

import { colors, radius, spacing, typography } from '@shared/tokens';

/** Tag variants from .agent/rules/component-rules.md. Tags use uppercase tag-md with positive
 *  tracking (the only element with positive letter-spacing). Radius xs for rectangular, full for pills. */
export const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    // RULES.md non-negotiable #2 (4px grid) overrides the 10px in component-rules.md.
    paddingVertical: spacing[1], // 4
    paddingHorizontal: spacing[2], // 8
  },
  rect: { borderRadius: radius.xs },
  pill: { borderRadius: radius.full },
  label: { ...typography.scale.tagMd },
  // Variant backgrounds + text (category and status colors)
  crop: { backgroundColor: colors.primary[100] },
  cropText: { color: colors.primary[800] },
  livestock: { backgroundColor: colors.secondary[100] },
  livestockText: { color: colors.secondary[800] },
  fish: { backgroundColor: colors.info[100] },
  fishText: { color: colors.info[800] },
  success: { backgroundColor: colors.success[100] },
  successText: { color: colors.success[700] },
  error: { backgroundColor: colors.error[100] },
  errorText: { color: colors.error[700] },
  warning: { backgroundColor: colors.warning[100] },
  warningText: { color: colors.warning[800] },
  neutral: { backgroundColor: colors.grey[100] },
  neutralText: { color: colors.grey[700] },
});
