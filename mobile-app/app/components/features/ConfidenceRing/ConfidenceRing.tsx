import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Language } from '@shared/constants/ENUMS';
import { colors, typography } from '@shared/tokens';

import { translate } from '../../../utils/i18n';

interface ConfidenceRingProps {
  /** Confidence as a fraction in [0, 1]. */
  readonly score: number;
  readonly language?: Language;
  readonly size?: number;
  /** Ring/percentage colour — defaults to the confidence band colour supplied by the caller. */
  readonly color?: string;
}

const STROKE = 12;
const VIEW = 130;
const R = 52;

/** Circular confidence gauge. The percentage sits in the centre and is always paired with the
 *  "confidence" label — meaning is never carried by the ring alone (accessibility.md). */
export function ConfidenceRing({
  score,
  language = Language.EN,
  size = 150,
  color = colors.grey[900],
}: ConfidenceRingProps) {
  const clamped = Math.max(0, Math.min(1, score));
  const percent = Math.round(clamped * 100);
  const circumference = 2 * Math.PI * R;
  const offset = circumference * (1 - clamped);
  const center = VIEW / 2;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${VIEW} ${VIEW}`}>
        <Circle cx={center} cy={center} r={R} fill="none" stroke={colors.surface.borderDefault} strokeWidth={STROKE} />
        <Circle
          cx={center}
          cy={center}
          r={R}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Text style={[styles.percent, { color }]}>{percent}%</Text>
        <Text style={styles.label}>{translate(language, 'result.confidence')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  percent: { ...typography.scale.h2 },
  label: { ...typography.scale.tagSm, color: colors.grey[500] },
});
