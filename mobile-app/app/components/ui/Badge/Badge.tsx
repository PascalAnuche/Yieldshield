import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@shared/tokens';

interface BadgeProps {
  readonly count: number;
  /** Caps the displayed value, e.g. "9+". */
  readonly max?: number;
  readonly accessibilityLabel?: string;
}

export function Badge({ count, max = 9, accessibilityLabel }: BadgeProps) {
  if (count <= 0) return null;
  const display = count > max ? `${max}+` : String(count);

  return (
    <View
      style={styles.badge}
      accessible
      accessibilityLabel={accessibilityLabel ?? `${count} unread`}
    >
      <Text style={styles.text}>{display}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: spacing[4],
    height: spacing[4],
    paddingHorizontal: spacing[1],
    borderRadius: radius.full,
    backgroundColor: colors.error[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { ...typography.scale.tagSm, color: colors.grey[0] },
});
