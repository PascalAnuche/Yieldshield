import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';

import { Language } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { translate } from '../../utils/i18n';

interface LanguageOption {
  readonly code: Language;
  readonly label: string;
  readonly native: string;
}

const LANGUAGES: readonly LanguageOption[] = [
  { code: Language.EN, label: 'English', native: 'English' },
  { code: Language.HA, label: 'Hausa', native: 'Harshen Hausa' },
  { code: Language.YO, label: 'Yorùbá', native: 'Èdè Yorùbá' },
  { code: Language.IG, label: 'Igbo', native: 'Asụsụ Igbo' },
];

interface LanguageSheetProps {
  readonly open: boolean;
  readonly current: Language;
  readonly onSelect: (language: Language) => void;
  readonly onClose: () => void;
}

// Travel distance for the slide animation — larger than the sheet so it starts fully offscreen.
const SLIDE_DISTANCE = 700;

/**
 * Bottom-sheet language picker. Rendered in-tree (not via RN Modal, which portals to the page root
 * on web and escapes the phone mockup) and animated with a slide from/to the bottom, matching the
 * LegalModal pattern. Selecting a language applies it immediately and closes the sheet.
 */
export function LanguageSheet({ open, current, onSelect, onClose }: LanguageSheetProps) {
  const [rendered, setRendered] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (open) {
      setRendered(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: 240,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setRendered(false);
      });
    }
  }, [open, progress]);

  if (!rendered) return null;
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [SLIDE_DISTANCE, 0] });

  return (
    <View style={styles.host} pointerEvents="box-none">
      <Pressable style={styles.outside} onPress={onClose} accessibilityLabel="Close the language picker" />
      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>{translate(current, 'setup.language.title')}</Text>
            <Text style={styles.subtitle}>{translate(current, 'settings.languageSheetSub')}</Text>
          </View>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={translate(current, 'common.back')} style={styles.close}>
            <X size={20} color={colors.grey[600]} strokeWidth={1.5} />
          </Pressable>
        </View>

        <View style={styles.options} accessibilityRole="radiogroup">
          {LANGUAGES.map((option) => {
            const isSelected = option.code === current;
            return (
              <Pressable
                key={option.code}
                onPress={() => onSelect(option.code)}
                accessibilityRole="radio"
                accessibilityLabel={option.label}
                accessibilityState={{ selected: isSelected }}
                style={[styles.option, isSelected && styles.optionSelected]}
              >
                <View style={[styles.codeBadge, isSelected && styles.codeBadgeSelected]}>
                  <Text style={[styles.codeText, isSelected && styles.codeTextSelected]}>
                    {option.code.toUpperCase()}
                  </Text>
                </View>
                <View style={styles.optionCopy}>
                  <Text style={styles.optionLabel}>{option.label}</Text>
                  <Text style={styles.optionNative}>{option.native}</Text>
                </View>
                {isSelected ? <Check size={20} color={colors.primary[600]} strokeWidth={2} /> : null}
              </Pressable>
            );
          })}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end' },
  outside: { ...StyleSheet.absoluteFillObject },
  sheet: {
    backgroundColor: colors.surface.backgroundCard,
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.surface.borderDefault,
    paddingTop: spacing[5],
    paddingBottom: spacing[8],
    ...shadows.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
  },
  headerText: { flex: 1, gap: spacing[1] },
  title: { ...typography.scale.h4, color: colors.grey[900] },
  subtitle: { ...typography.scale.bodySm, color: colors.grey[500] },
  close: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  options: { paddingHorizontal: spacing[5], gap: spacing[2] },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[3],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.grey[200],
    backgroundColor: colors.surface.backgroundCard,
  },
  optionSelected: { borderColor: colors.primary[600], ...shadows.amberCard },
  codeBadge: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeBadgeSelected: { backgroundColor: colors.primary[500] },
  codeText: { ...typography.scale.tagMd, color: colors.grey[600] },
  codeTextSelected: { color: colors.grey[0] },
  optionCopy: { flex: 1, gap: 2 },
  optionLabel: { ...typography.scale.titleSm, color: colors.grey[900] },
  optionNative: { ...typography.scale.bodySm, color: colors.grey[600] },
});
