import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@shared/tokens';

interface ProgressBarProps {
  /** Progress as a fraction in [0, 1]. */
  readonly value: number;
  /** Fill color token value (e.g. confidence color). Defaults to primary. */
  readonly color?: string;
  readonly accessibilityLabel?: string;
}

export function ProgressBar({ value, color = colors.primary[600], accessibilityLabel }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, value));
  const percent = Math.round(clamped * 100);

  return (
    <View
      style={styles.track}
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      accessibilityLabel={accessibilityLabel ?? `${percent} percent`}
    >
      <View style={[styles.fill, { width: `${percent}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: spacing[2],
    borderRadius: radius.full,
    backgroundColor: colors.grey[200],
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.full },
});
