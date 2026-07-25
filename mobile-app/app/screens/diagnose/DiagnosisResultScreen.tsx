import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';

import { colors, spacing, typography } from '@shared/tokens';
import type { Diagnosis } from '@shared/types/diagnosis.types';

import { DiagnosisCard } from '../../components/features/DiagnosisCard/DiagnosisCard';
import { OutcomeTracker } from '../../components/features/OutcomeTracker/OutcomeTracker';
import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { SkeletonLoader } from '../../components/ui/SkeletonLoader/SkeletonLoader';
import { diagnosisService } from '../../services/diagnosis.service';
import { useAppContext } from '../../store/AppContext';
import { translate, translateError } from '../../utils/i18n';
import type { ApiErrorBody } from '@shared/types/api.types';

interface DiagnosisResultScreenProps {
  readonly diagnosisId: string;
  readonly onAskAi: (diagnosisId: string) => void;
  readonly onBack: () => void;
}

export default function DiagnosisResultScreen({ diagnosisId, onAskAi, onBack }: DiagnosisResultScreenProps) {
  const { language } = useAppContext();
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [error, setError] = useState<ApiErrorBody | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    diagnosisService.getById(diagnosisId).then((result) => {
      if (!active) return;
      setIsLoading(false);
      if (result.error) setError(result.error);
      else setDiagnosis(result.data);
    });
    return () => {
      active = false;
    };
  }, [diagnosisId]);

  return (
    <Screen contentStyle={styles.content}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={translate(language, 'common.back')}
        style={styles.back}
      >
        <Icon icon={ChevronLeft} size="sm" color={colors.grey[500]} />
        <Text style={styles.backText}>{translate(language, 'result.title')}</Text>
      </Pressable>

      {isLoading ? (
        <View style={styles.skeleton}>
          <SkeletonLoader width={150} height={150} />
          <SkeletonLoader width="60%" height={28} />
          <SkeletonLoader width="100%" height={12} />
          <SkeletonLoader width="100%" height={120} />
        </View>
      ) : error ? (
        <Text style={styles.error}>{translateError(language, error.code)}</Text>
      ) : diagnosis ? (
        <View style={styles.stack}>
          <DiagnosisCard diagnosis={diagnosis} language={language} onAskAi={() => onAskAi(diagnosisId)} />
          <OutcomeTracker
            language={language}
            outcome={diagnosis.treatment_outcome}
            note={diagnosis.outcome_note}
            onSave={async (input) => {
              const result = await diagnosisService.addOutcome(diagnosisId, input);
              if (result.error) return false;
              setDiagnosis(result.data);
              return true;
            }}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[4] },
  stack: { gap: spacing[5] },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  backText: { ...typography.scale.titleSm, color: colors.grey[500] },
  skeleton: { gap: spacing[3], alignItems: 'center' },
  error: { ...typography.scale.bodyLg, color: colors.error[600] },
});
