import { StyleSheet, Text, View } from 'react-native';

import { classifyConfidence, ConfidenceLevel } from '@shared/constants/CONFIDENCE_THRESHOLDS';
import { Language } from '@shared/constants/ENUMS';
import { colors, spacing, typography } from '@shared/tokens';

import { ProgressBar } from '../../ui/ProgressBar/ProgressBar';
import { translate } from '../../../utils/i18n';

interface ConfidenceBadgeProps {
  /** Confidence as a fraction in [0, 1]. */
  readonly score: number;
  readonly language?: Language;
}

const LEVEL_COLOR: Record<ConfidenceLevel, string> = {
  [ConfidenceLevel.HIGH]: colors.success[600],
  [ConfidenceLevel.MODERATE]: colors.warning[600],
  [ConfidenceLevel.LOW]: colors.error[600],
};

const LEVEL_KEY: Record<ConfidenceLevel, string> = {
  [ConfidenceLevel.HIGH]: 'confidence.high',
  [ConfidenceLevel.MODERATE]: 'confidence.moderate',
  [ConfidenceLevel.LOW]: 'confidence.low',
};

/** Confidence is communicated by percentage + label + color — never color alone (accessibility.md).
 *  Banding follows the shared thresholds (component-builder/SKILL.md). */
export function ConfidenceBadge({ score, language = Language.EN }: ConfidenceBadgeProps) {
  const level = classifyConfidence(score);
  const color = LEVEL_COLOR[level];
  const percent = Math.round(score * 100);
  const label = translate(language, LEVEL_KEY[level]);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={[styles.percent, { color }]}>{percent}%</Text>
        <Text style={[styles.label, { color }]}>{label}</Text>
      </View>
      <ProgressBar value={score} color={color} accessibilityLabel={`${percent} percent — ${label}`} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing[2] },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: spacing[2] },
  percent: { ...typography.scale.h4 },
  label: { ...typography.scale.titleSm, flexShrink: 1 },
});
