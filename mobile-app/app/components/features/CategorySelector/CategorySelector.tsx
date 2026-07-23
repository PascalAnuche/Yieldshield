import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, ChevronRight } from 'lucide-react-native';

import { DiagnosisCategory, Language } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { Icon } from '../../ui/Icon/Icon';
import { CATEGORIES, CATEGORY_META } from '../../../utils/categoryMeta';
import { translate } from '../../../utils/i18n';

interface CategorySelectorProps {
  readonly selected: DiagnosisCategory | null;
  readonly onSelect: (category: DiagnosisCategory) => void;
  readonly language?: Language;
}

/** Rich vertical category rows: icon tile, name, example species, and a selection affordance.
 *  Selecting a row highlights its border and swaps the chevron for a check (component-rules.md). */
export function CategorySelector({ selected, onSelect, language = Language.EN }: CategorySelectorProps) {
  return (
    <View style={styles.list}>
      {CATEGORIES.map((category) => {
        const meta = CATEGORY_META[category];
        const isSelected = selected === category;
        const label = translate(language, meta.labelKey);
        return (
          <Pressable
            key={category}
            onPress={() => onSelect(category)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={label}
            style={[styles.row, isSelected && styles.rowSelected]}
          >
            <View style={[styles.tile, isSelected && styles.tileSelected]}>
              <Icon icon={meta.icon} size="md" color={isSelected ? colors.grey[0] : colors.primary[600]} />
            </View>
            <View style={styles.body}>
              <Text style={styles.name}>{label}</Text>
              <Text style={styles.examples} numberOfLines={1}>
                {translate(language, meta.examplesKey)}
              </Text>
            </View>
            <Icon
              icon={isSelected ? Check : ChevronRight}
              size="sm"
              color={isSelected ? colors.primary[600] : colors.grey[400]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing[3] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    padding: spacing[4],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.surface.backgroundCard,
    ...shadows.xs,
  },
  rowSelected: { borderColor: colors.primary[400], ...shadows.amberCard },
  tile: {
    width: 50,
    height: 50,
    borderRadius: radius.lg,
    backgroundColor: colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileSelected: { backgroundColor: colors.primary[600] },
  body: { flex: 1, gap: spacing[1] },
  name: { ...typography.scale.titleMd, color: colors.grey[900] },
  examples: { ...typography.scale.bodySm, color: colors.grey[500] },
});
