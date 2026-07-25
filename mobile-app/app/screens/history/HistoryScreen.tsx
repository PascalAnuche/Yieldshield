import { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import { Calendar, ChevronDown, ChevronUp, ClipboardList, ListFilter, Search } from 'lucide-react-native';

import { DiagnosisCategory } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { DiagnosisRow } from '../../components/features/DiagnosisRow/DiagnosisRow';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { Icon } from '../../components/ui/Icon/Icon';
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

type CategoryFilter = DiagnosisCategory | 'all';
type DateRange = 'all' | '7d' | '30d' | '3m';
type OpenMenu = 'category' | 'date' | null;

const DATE_RANGES: readonly DateRange[] = ['all', '7d', '30d', '3m'];
const RANGE_DAYS: Record<DateRange, number | null> = { all: null, '7d': 7, '30d': 30, '3m': 90 };
const DAY_MS = 24 * 60 * 60 * 1000;

const WEB_NO_OUTLINE = (Platform.OS === 'web' ? { outlineStyle: 'none' } : null) as unknown as TextStyle | null;

interface Option {
  readonly key: string;
  readonly label: string;
}

export default function HistoryScreen({ onOpen, onStartDiagnosis }: HistoryScreenProps) {
  const { language } = useAppContext();
  const { items, isLoading, refresh } = useDiagnoses();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [range, setRange] = useState<DateRange>('all');
  const [species, setSpecies] = useState('');
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Records arrive newest-first from the API; apply the category, date-range, and species filters.
  const filtered = useMemo(() => {
    const speciesQ = species.trim().toLowerCase();
    const days = RANGE_DAYS[range];
    const cutoff = days != null ? Date.now() - days * DAY_MS : null;
    return items.filter((item) => {
      const categoryOk =
        category === 'all' ||
        item.category === category ||
        (category === DiagnosisCategory.LIVESTOCK && item.category === DiagnosisCategory.FISH);
      const dateOk = cutoff == null || new Date(item.created_at).getTime() >= cutoff;
      const speciesOk = !speciesQ || (item.species_or_variety ?? '').toLowerCase().includes(speciesQ);
      return categoryOk && dateOk && speciesOk;
    });
  }, [items, category, range, species]);

  const categoryOptions: readonly Option[] = [
    { key: 'all', label: translate(language, 'history.filter.all') },
    ...CATEGORIES.map((c) => ({ key: c, label: translate(language, CATEGORY_META[c].labelKey) })),
  ];
  const dateOptions: readonly Option[] = DATE_RANGES.map((r) => ({
    key: r,
    label: translate(language, `history.range.${r}`),
  }));

  const categoryLabel =
    category === 'all'
      ? translate(language, 'history.filter.all')
      : translate(language, CATEGORY_META[category].labelKey);
  const hasItems = !isLoading && items.length > 0;

  // Menu overlays the content (absolute), so opening a dropdown never pushes the list down.
  const renderMenu = (options: readonly Option[], selectedKey: string, onSelect: (key: string) => void) => (
    <View style={styles.menu}>
      {options.map((option, index) => {
        const active = option.key === selectedKey;
        return (
          <Pressable
            key={option.key}
            onPress={() => onSelect(option.key)}
            accessibilityRole="menuitem"
            accessibilityState={{ selected: active }}
            style={[styles.menuRow, index > 0 && styles.menuRowBorder]}
          >
            <Text style={[styles.menuText, active && styles.menuTextActive]} numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.heading}>
        <Text style={styles.title}>{translate(language, 'history.title')}</Text>
        <Text style={styles.subtitle}>{translate(language, 'history.sub')}</Text>
      </View>

      {hasItems ? (
        <View style={styles.filters}>
          <View style={styles.filterRow}>
            <View style={styles.dropdown}>
              <Pressable
                onPress={() => setOpenMenu(openMenu === 'category' ? null : 'category')}
                accessibilityRole="button"
                accessibilityState={{ expanded: openMenu === 'category' }}
                accessibilityLabel={categoryLabel}
                style={styles.pill}
              >
                <Icon icon={ListFilter} size="sm" color={colors.grey[600]} />
                <Text style={styles.pillText} numberOfLines={1}>
                  {categoryLabel}
                </Text>
                <Icon icon={openMenu === 'category' ? ChevronUp : ChevronDown} size="sm" color={colors.grey[500]} />
              </Pressable>
              {openMenu === 'category'
                ? renderMenu(categoryOptions, category, (key) => {
                    setCategory(key as CategoryFilter);
                    setOpenMenu(null);
                  })
                : null}
            </View>

            <View style={styles.dropdown}>
              <Pressable
                onPress={() => setOpenMenu(openMenu === 'date' ? null : 'date')}
                accessibilityRole="button"
                accessibilityState={{ expanded: openMenu === 'date' }}
                accessibilityLabel={translate(language, `history.range.${range}`)}
                style={styles.pill}
              >
                <Icon icon={Calendar} size="sm" color={colors.grey[600]} />
                <Text style={styles.pillText} numberOfLines={1}>
                  {translate(language, `history.range.${range}`)}
                </Text>
                <Icon icon={openMenu === 'date' ? ChevronUp : ChevronDown} size="sm" color={colors.grey[500]} />
              </Pressable>
              {openMenu === 'date'
                ? renderMenu(dateOptions, range, (key) => {
                    setRange(key as DateRange);
                    setOpenMenu(null);
                  })
                : null}
            </View>
          </View>

          <View style={styles.search}>
            <Icon icon={Search} size="sm" color={colors.grey[400]} />
            <TextInput
              value={species}
              onChangeText={setSpecies}
              placeholder={translate(language, 'history.speciesSearch')}
              placeholderTextColor={colors.grey[400]}
              accessibilityLabel={translate(language, 'history.speciesSearch')}
              style={[styles.searchInput, WEB_NO_OUTLINE]}
              autoCapitalize="none"
            />
          </View>
        </View>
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
      ) : filtered.length === 0 ? (
        <View style={styles.noMatch}>
          <Text style={styles.noMatchText}>{translate(language, 'history.noMatch')}</Text>
        </View>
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

  // Raised above the list (a later sibling) so the absolutely-positioned menus overlay it.
  filters: { gap: spacing[2], zIndex: 30, position: 'relative' },
  filterRow: { flexDirection: 'row', gap: spacing[2], zIndex: 30, position: 'relative' },
  dropdown: { flex: 1, position: 'relative' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.surface.backgroundCard,
  },
  pillText: { ...typography.scale.buttonSm, color: colors.grey[800], flex: 1 },

  // Absolute so it floats over the list (matching the pill's width via left/right:0).
  menu: {
    position: 'absolute',
    top: 46,
    left: 0,
    right: 0,
    zIndex: 40,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.surface.backgroundCard,
    paddingHorizontal: spacing[3],
    ...shadows.lg,
  },
  menuRow: { paddingVertical: spacing[3], minHeight: 44, justifyContent: 'center' },
  menuRowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.grey[100] },
  menuText: { ...typography.scale.bodyMd, color: colors.grey[600] },
  menuTextActive: { color: colors.primary[700], fontWeight: '600' },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
  },
  searchInput: { flex: 1, ...typography.scale.bodyMd, color: colors.grey[900], paddingVertical: spacing[1] },

  noMatch: { paddingVertical: spacing[8], alignItems: 'center' },
  noMatchText: { ...typography.scale.bodyMd, color: colors.grey[500], textAlign: 'center' },

  list: { gap: spacing[3] },
});
