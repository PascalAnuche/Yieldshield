import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@shared/tokens';

interface SetupProgressProps {
  readonly step: 1 | 2;
}

const TOTAL_STEPS = 2;

/** Step indicator for the post-signup setup flow: a segmented progress track (no label text —
 *  the step is announced to screen readers via the accessibility label). */
export function SetupProgress({ step }: SetupProgressProps) {
  return (
    <View style={styles.track} accessibilityLabel={`Step ${step} of ${TOTAL_STEPS}`}>
      {Array.from({ length: TOTAL_STEPS }, (_, index) => (
        <View key={index} style={[styles.segment, index < step && styles.segmentDone]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', gap: spacing[2] },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.grey[200],
  },
  segmentDone: { backgroundColor: colors.primary[500] },
});
