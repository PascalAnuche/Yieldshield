import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { DiagnosisCategory, DiagnosisStatus } from '@shared/constants/ENUMS';
import { colors, radius, spacing, typography } from '@shared/tokens';
import type { DiagnosisSummary } from '@shared/types/diagnosis.types';

import { Tag, type TagVariant } from '../../ui/Tag/Tag';
import { formatRelativeDate } from '../../../utils/formatDate';

interface HistoryItemProps {
  readonly item: DiagnosisSummary;
  readonly onPress: (id: string) => void;
}

const CATEGORY_TAG: Record<DiagnosisCategory, TagVariant> = {
  [DiagnosisCategory.CROP]: 'crop',
  [DiagnosisCategory.LIVESTOCK]: 'livestock',
  [DiagnosisCategory.FISH]: 'fish',
  [DiagnosisCategory.PET]: 'neutral',
  [DiagnosisCategory.PLANT]: 'success',
};

export function HistoryItem({ item, onPress }: HistoryItemProps) {
  const title = item.top_diagnosis ?? (item.status === DiagnosisStatus.PENDING ? 'Pending…' : 'No result');

  return (
    <Pressable
      onPress={() => onPress(item.id)}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${item.category}`}
      style={styles.row}
    >
      {item.thumbnail ? (
        <Image source={{ uri: item.thumbnail }} style={styles.thumb} accessibilityLabel="Diagnosis photo" />
      ) : (
        <View style={[styles.thumb, styles.thumbPlaceholder]} />
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.meta}>{formatRelativeDate(item.created_at)}</Text>
        <Tag label={item.category} variant={CATEGORY_TAG[item.category]} />
      </View>
    </Pressable>
  );
}

const THUMB = 64;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing[3],
    padding: spacing[3],
    backgroundColor: colors.surface.backgroundCard,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.grey[200],
  },
  thumb: { width: THUMB, height: THUMB, borderRadius: radius.sm, backgroundColor: colors.grey[100] },
  thumbPlaceholder: { borderWidth: 1, borderColor: colors.grey[200] },
  body: { flex: 1, gap: spacing[1], justifyContent: 'center' },
  title: { ...typography.scale.titleMd, color: colors.grey[900] },
  meta: { ...typography.scale.bodySm, color: colors.grey[500] },
});
