import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ClipboardList } from 'lucide-react-native';

import { DiagnosisCategory } from '@shared/constants/ENUMS';
import { colors, radius, spacing, typography } from '@shared/tokens';

import { DiagnosisRow } from '../../components/features/DiagnosisRow/DiagnosisRow';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { Screen } from '../../components/ui/Screen/Screen';
import { SkeletonLoader } from '../../components/ui/SkeletonLoader/SkeletonLoader';
import { useDiagnoses } from '../../hooks/useDiagnoses';
import { useAppContext } from '../../store/AppContext';
import { CATEGORIES, CATEGORY_META } from '../../utils/categoryMeta';
import { translate } from '../../utils/i18n';

interface HistoryScreenProps {
  readonly onOpen: (diagnosisId: string) => void;
  readonly onStartDiagnosis: () => void;
}

type Filter = DiagnosisCategory | 'all';

export default function HistoryScreen({ onOpen, onStartDiagnosis }: HistoryScreenProps) {
  const { language } = useAppContext();
  const { items, isLoading, refresh } = useDiagnoses();
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Fish sits under Livestock in the UI, so the Livestock filter includes fish-categorised records.
  const filtered = useMemo(
    () =>
      filter === 'all'
        ? items
        : items.filter(
            (item) =>
              item.category === filter ||
              (filter === DiagnosisCategory.LIVESTOCK && item.category === DiagnosisCategory.FISH)
          ),
    [items, filter]
  );

  const chips: readonly Filter[] = ['all', ...CATEGORIES];

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.heading}>
        <Text style={styles.title}>{translate(language, 'history.title')}</Text>
        <Text style={styles.subtitle}>{translate(language, 'history.sub')}</Text>
      </View>

      {!isLoading && items.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroll}
          contentContainerStyle={styles.chips}
        >
          {chips.map((chip) => {
            const isActive = filter === chip;
            const label = chip === 'all' ? translate(language, 'history.filter.all') : translate(language, CATEGORY_META[chip].labelKey);
            return (
              <Pressable
                key={chip}
                onPress={() => setFilter(chip)}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={label}
                style={[styles.chip, isActive ? styles.chipActive : styles.chipIdle]}
              >
                <Text style={[styles.chipText, isActive ? styles.chipTextActive : styles.chipTextIdle]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {isLoading ? (
        <View style={styles.list}>
          <SkeletonLoader width="100%" height={76} />
          <SkeletonLoader width="100%" height={76} />
          <SkeletonLoader width="100%" height={76} />
        </View>
      ) : items.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          headline={translate(language, 'history.empty.headline')}
          body={translate(language, 'history.empty.body')}
          actionLabel={translate(language, 'diagnose.cta')}
          onAction={onStartDiagnosis}
        />
      ) : (
        <View style={styles.list}>
          {filtered.map((item) => (
            <DiagnosisRow key={item.id} item={item} language={language} onPress={onOpen} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // flexGrow lets the content fill the screen so the empty state can centre in the space below
  // the heading; with a list it simply grows to the content height and scrolls as normal.
  content: { gap: spacing[4], flexGrow: 1 },
  heading: { gap: spacing[1] },
  title: { ...typography.scale.h2, color: colors.grey[900] },
  subtitle: { ...typography.scale.bodyMd, color: colors.grey[500] },
  // A horizontal ScrollView defaults to flexGrow:1; cap it so the filter row keeps its own height
  // instead of stretching to fill the (flexGrow) content.
  chipsScroll: { flexGrow: 0, flexShrink: 0 },
  chips: { gap: spacing[2], paddingVertical: spacing[1] },
  chip: { paddingVertical: spacing[2], paddingHorizontal: spacing[4], borderRadius: radius.full },
  chipActive: { backgroundColor: colors.primary[600] },
  chipIdle: { backgroundColor: colors.surface.backgroundCard, borderWidth: 1, borderColor: colors.surface.borderDefault },
  chipText: { ...typography.scale.buttonSm },
  chipTextActive: { color: colors.grey[0] },
  chipTextIdle: { color: colors.grey[500] },
  list: { gap: spacing[3] },
});
