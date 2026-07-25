import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { DiagnosisStatus, Language } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';
import type { DiagnosisSummary } from '@shared/types/diagnosis.types';

import { Icon } from '../../ui/Icon/Icon';
import { CATEGORY_META } from '../../../utils/categoryMeta';
import { diagnosisStatusStyle } from '../../../utils/diagnosisStatus';
import { formatRelativeDate } from '../../../utils/formatDate';
import { translate } from '../../../utils/i18n';

interface DiagnosisRowProps {
  readonly item: DiagnosisSummary;
  readonly language?: Language;
  readonly onPress: (id: string) => void;
}

/** Recent-check / history row: category icon tile, title, meta line, and a confidence + status
 *  column. Shared by the Home dashboard and the History screen so they stay visually identical. */
export function DiagnosisRow({ item, language = Language.EN, onPress }: DiagnosisRowProps) {
  const meta = CATEGORY_META[item.category];
  const status = diagnosisStatusStyle(item.status);
  const statusLabel = translate(language, status.labelKey);
  const title =
    item.top_diagnosis ??
    translate(language, item.status === DiagnosisStatus.PENDING ? 'diagnose.analysingShort' : 'result.noResult');
  const categoryLabel = translate(language, meta.labelKey);
  const percent = item.confidence_score != null ? `${Math.round(item.confidence_score * 100)}%` : '—';

  return (
    <Pressable
      onPress={() => onPress(item.id)}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${categoryLabel}, ${statusLabel}`}
      style={styles.row}
    >
      {item.thumbnail ? (
        <Image source={{ uri: item.thumbnail }} style={styles.thumb} accessibilityLabel={categoryLabel} />
      ) : (
        <View style={styles.tile}>
          <Icon icon={meta.icon} size="md" color={colors.grey[600]} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {categoryLabel} · {formatRelativeDate(item.created_at, language)}
        </Text>
      </View>
      <View style={styles.trailing}>
        <Text style={styles.percent}>{percent}</Text>
        <Text style={[styles.status, { color: status.color }]}>{statusLabel}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[3],
    backgroundColor: colors.surface.backgroundCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    ...shadows.xs,
  },
  tile: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: { width: 48, height: 48, borderRadius: radius.lg, backgroundColor: colors.grey[100] },
  body: { flex: 1, minWidth: 0, gap: spacing[1] },
  title: { ...typography.scale.titleMd, color: colors.grey[900] },
  meta: { ...typography.scale.bodySm, color: colors.grey[500] },
  trailing: { alignItems: 'flex-end', gap: spacing[1] },
  percent: { ...typography.scale.titleMd, color: colors.grey[900] },
  status: { ...typography.scale.tagSm },
});
