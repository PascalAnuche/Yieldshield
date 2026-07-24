import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Language } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { Button } from '../../components/ui/Button/Button';
import { Screen } from '../../components/ui/Screen/Screen';
import { rem } from '../../utils/rem';
import { firstNameFrom } from '../../utils/displayName';
import { translate } from '../../utils/i18n';
import { SetupProgress } from './SetupProgress';

interface LanguageScreenProps {
  readonly userName: string | null;
  readonly initialLanguage?: Language;
  readonly onContinue: (language: Language) => void;
}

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

/**
 * First post-signup step: pick the language YieldShield speaks. Diagnoses, treatment steps,
 * chat, and alerts all follow this choice; it can be changed later in Settings.
 */
export default function LanguageScreen({ userName, initialLanguage = Language.EN, onContinue }: LanguageScreenProps) {
  const [selected, setSelected] = useState<Language>(initialLanguage);

  const firstName = firstNameFrom(userName, '');
  const welcome = firstName
    ? translate(selected, 'setup.language.greetNamed', { name: firstName })
    : translate(selected, 'setup.language.greet');

  return (
    <Screen>
      <SetupProgress step={1} />

      <View style={styles.header}>
        <Text style={styles.title}>{translate(selected, 'setup.language.title')}</Text>
        <Text style={styles.subtitle}>
          {welcome} {translate(selected, 'setup.language.subtitle')}
        </Text>
      </View>

      <View style={styles.options} accessibilityRole="radiogroup">
        {LANGUAGES.map((option) => {
          const isSelected = option.code === selected;
          return (
            <Pressable
              key={option.code}
              onPress={() => setSelected(option.code)}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected: isSelected }}
              style={[styles.option, isSelected && styles.optionSelected]}
            >
              <View style={[styles.codeBadge, isSelected && styles.codeBadgeSelected]}>
                <Text style={[styles.codeText, isSelected && styles.codeTextSelected]}>{option.code.toUpperCase()}</Text>
              </View>
              <View style={styles.optionCopy}>
                <Text style={styles.optionLabel}>{option.label}</Text>
                <Text style={styles.optionNative}>{option.native}</Text>
              </View>
              <View style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected ? <View style={styles.radioDot} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Button label={translate(selected, 'common.continue')} onPress={() => onContinue(selected)} size="lg" fullWidth />
        <Text style={styles.hint}>{translate(selected, 'setup.language.hint')}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing[2], paddingTop: spacing[4], paddingBottom: spacing[2] },
  title: { ...typography.scale.h2, color: colors.grey[900] },
  subtitle: { ...typography.scale.bodyMd, color: colors.grey[600] },
  options: { gap: spacing[3], paddingTop: spacing[2] },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.grey[200],
    backgroundColor: colors.surface.backgroundCard,
    ...shadows.sm,
  },
  optionSelected: {
    borderColor: colors.primary[600],
    backgroundColor: colors.surface.backgroundCard,
    ...shadows.amberCard,
  },
  codeBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeBadgeSelected: { backgroundColor: colors.primary[500] },
  codeText: { ...typography.scale.tagMd, color: colors.grey[600] },
  codeTextSelected: { color: colors.grey[0] },
  optionCopy: { flex: 1, gap: 2 },
  optionLabel: { ...typography.scale.titleMd, color: colors.grey[900] },
  optionNative: { ...typography.scale.bodySm, color: colors.grey[600] },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.grey[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.primary[600] },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    backgroundColor: colors.primary[600],
  },
  footer: { gap: spacing[5], paddingTop: spacing[4] },
  hint: {
    ...typography.scale.caption,
    fontSize: rem(0.75), // 12px
    lineHeight: rem(1.125),
    color: colors.grey[500],
    textAlign: 'center',
  },
});
