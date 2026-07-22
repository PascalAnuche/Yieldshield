import { StyleSheet, Text, View } from 'react-native';

import { RecommendationType } from '@shared/constants/ENUMS';
import { colors, radius, spacing, typography } from '@shared/tokens';

interface TreatmentStepProps {
  readonly step: number;
  readonly description: string;
  readonly type: RecommendationType;
}

export function TreatmentStep({ step, description, type }: TreatmentStepProps) {
  const accent = type === RecommendationType.TREATMENT ? colors.primary[600] : colors.success[600];
  return (
    <View style={styles.row}>
      <View style={[styles.bullet, { backgroundColor: accent }]}>
        <Text style={styles.bulletText}>{step}</Text>
      </View>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing[3], alignItems: 'flex-start' },
  bullet: {
    width: spacing[6],
    height: spacing[6],
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulletText: { ...typography.scale.titleSm, color: colors.grey[0] },
  description: { ...typography.scale.bodyMd, color: colors.grey[700], flex: 1 },
});
