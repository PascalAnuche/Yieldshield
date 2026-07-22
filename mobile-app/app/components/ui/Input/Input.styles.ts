import { StyleSheet } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

/** Input anatomy and states from .agent/rules/component-rules.md. Label is always above the field;
 *  error state shows a colored border AND a message (never color alone — accessibility.md). */
export const styles = StyleSheet.create({
  container: { gap: spacing[1] },
  label: { ...typography.scale.label, color: colors.grey[700] },
  fieldWrap: { position: 'relative' },
  field: {
    height: 52,
    // Fill the wrapper and never size to the typed content, so long values (e.g. a long email)
    // clip inside the field instead of stretching it or its column.
    width: '100%',
    minWidth: 0,
    paddingHorizontal: spacing[4],
    borderRadius: radius.sm,
    borderWidth: 1,
    ...typography.scale.bodyLg,
  },
  fieldSecure: { paddingRight: spacing[12] },
  eyeButton: {
    position: 'absolute',
    right: spacing[4],
    top: 0,
    height: 52,
    justifyContent: 'center',
  },
  default: { borderColor: colors.grey[200], backgroundColor: colors.grey[0], color: colors.grey[700] },
  focused: { borderColor: colors.primary[600], backgroundColor: colors.grey[0], color: colors.grey[900], ...shadows.brandGlow },
  filled: { borderColor: colors.grey[300], backgroundColor: colors.grey[0], color: colors.grey[800] },
  error: { borderColor: colors.error[600], backgroundColor: colors.error[50], color: colors.grey[800], ...shadows.errorGlow },
  disabled: { borderColor: colors.grey[200], backgroundColor: colors.grey[100], color: colors.grey[400] },
  helper: { ...typography.scale.bodySm, color: colors.grey[500] },
  errorText: { ...typography.scale.bodySm, color: colors.error[600] },
  // Blurred long values: the input's own text is hidden and this ellipsized copy shows instead.
  fieldTextHidden: { color: 'transparent' },
  valueOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
  },
  valueOverlayText: { ...typography.scale.bodyLg, color: colors.grey[800] },
  valueOverlayTextDisabled: { color: colors.grey[400] },
});
