import { useCallback, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Camera, Check, ChevronDown, ChevronLeft, ChevronUp, ImagePlus } from 'lucide-react-native';

import { DiagnosisCategory } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';
import type { ApiErrorBody } from '@shared/types/api.types';

import { Icon } from '../../components/ui/Icon/Icon';
import { Input } from '../../components/ui/Input/Input';
import { Screen } from '../../components/ui/Screen/Screen';
import type { LocalImage } from '../../components/features/ImageUploader/ImageUploader';
import { useAppContext } from '../../store/AppContext';
import { CATEGORIES, CATEGORY_META } from '../../utils/categoryMeta';
import { imagePicker } from '../../utils/imagePicker';
import { translate, translateError } from '../../utils/i18n';

// DOM globals for the web upload path; every use is web-guarded.
const dom = globalThis as unknown as {
  document?: { createElement: (tag: string) => any };
  FileReader?: new () => any;
};

interface DiagnoseFormScreenProps {
  /** Draft state lives in the navigator so it survives the trip to the scanner. */
  readonly category: DiagnosisCategory | null;
  readonly onCategoryChange: (category: DiagnosisCategory) => void;
  readonly species: string;
  readonly onSpeciesChange: (value: string) => void;
  readonly symptoms: string;
  readonly onSymptomsChange: (value: string) => void;
  /** Opens the scanner; capture auto-runs the diagnosis. */
  readonly onScan: () => void;
  /** A picked photo auto-runs the diagnosis the same way a scan does. */
  readonly onPhotoReady: (image: LocalImage) => void;
  readonly diagnosisError: ApiErrorBody | null;
  readonly onBack: () => void;
}

const TIP_KEYS = ['diagnose.tipLight', 'diagnose.tipClose', 'diagnose.tipSteady'];

export default function DiagnoseFormScreen({
  category,
  onCategoryChange,
  species,
  onSpeciesChange,
  symptoms,
  onSymptomsChange,
  onScan,
  onPhotoReady,
  diagnosisError,
  onBack,
}: DiagnoseFormScreenProps) {
  const { language } = useAppContext();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const canScan = category !== null;
  const selectedMeta = category ? CATEGORY_META[category] : null;

  const upload = useCallback(async () => {
    if (!canScan) return;
    if (Platform.OS === 'web' && dom.document && dom.FileReader) {
      const input = dom.document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new dom.FileReader!();
        reader.onload = () => onPhotoReady({ uri: String(reader.result), isAcceptable: true });
        reader.readAsDataURL(file);
      };
      input.click();
      return;
    }
    const picked = await imagePicker.pickFromGallery();
    if (picked) onPhotoReady(picked);
  }, [canScan, onPhotoReady]);

  return (
    <Screen contentStyle={styles.content}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={translate(language, 'common.back')}
        style={styles.back}
      >
        <Icon icon={ChevronLeft} size="sm" color={colors.grey[700]} />
        <Text style={styles.backText}>{translate(language, 'common.back')}</Text>
      </Pressable>

      <View style={styles.heading}>
        <Text style={styles.title}>{translate(language, 'diagnose.title')}</Text>
        <Text style={styles.subtitle}>{translate(language, 'diagnose.scanHint')}</Text>
      </View>

      {/* Category dropdown */}
      <View style={styles.field}>
        <Text style={styles.label}>{translate(language, 'diagnose.pickCategory')}</Text>
        <Pressable
          onPress={() => setDropdownOpen((open) => !open)}
          accessibilityRole="button"
          accessibilityState={{ expanded: dropdownOpen }}
          accessibilityLabel={translate(language, 'diagnose.pickCategory')}
          style={[styles.select, dropdownOpen && styles.selectOpen]}
        >
          {selectedMeta ? (
            <>
              <View style={styles.selectIcon}>
                <Icon icon={selectedMeta.icon} size="sm" color={colors.grey[600]} />
              </View>
              <Text style={styles.selectValue}>{translate(language, selectedMeta.labelKey)}</Text>
            </>
          ) : (
            <Text style={styles.selectPlaceholder}>{translate(language, 'diagnose.pickCategorySub')}</Text>
          )}
          <Icon icon={dropdownOpen ? ChevronUp : ChevronDown} size="sm" color={colors.grey[500]} />
        </Pressable>

        {dropdownOpen ? (
          <View style={styles.menu} accessibilityRole="radiogroup">
            {CATEGORIES.map((option, index) => {
              const meta = CATEGORY_META[option];
              const isSelected = option === category;
              return (
                <Pressable
                  key={option}
                  onPress={() => {
                    onCategoryChange(option);
                    setDropdownOpen(false);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={translate(language, meta.labelKey)}
                  style={[styles.menuRow, index > 0 && styles.menuRowBorder]}
                >
                  <View style={styles.selectIcon}>
                    <Icon icon={meta.icon} size="sm" color={colors.grey[600]} />
                  </View>
                  <View style={styles.menuCopy}>
                    <Text style={styles.menuLabel}>{translate(language, meta.labelKey)}</Text>
                    <Text style={styles.menuHint} numberOfLines={1}>
                      {translate(language, meta.examplesKey)}
                    </Text>
                  </View>
                  {isSelected ? <Icon icon={Check} size="sm" color={colors.primary[600]} /> : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      {/* Optional context — known before the scan, so it feeds the diagnosis */}
      <Input
        label={translate(language, 'diagnose.speciesLabel')}
        value={species}
        onChangeText={onSpeciesChange}
        placeholder={translate(language, 'diagnose.speciesPlaceholder')}
      />
      <Input
        label={translate(language, 'diagnose.symptomsLabel')}
        value={symptoms}
        onChangeText={onSymptomsChange}
        placeholder={translate(language, 'diagnose.symptomsPlaceholder')}
        multiline
      />

      {/* Scan tips */}
      <View style={styles.tips}>
        {TIP_KEYS.map((key) => (
          <View key={key} style={styles.tip}>
            <Text style={styles.tipText}>{translate(language, key)}</Text>
          </View>
        ))}
      </View>

      {diagnosisError ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {translateError(language, diagnosisError.code)}
        </Text>
      ) : null}

      {/* Actions: scan (auto-diagnoses on capture) or upload (auto-diagnoses on pick) */}
      <Pressable
        onPress={onScan}
        accessibilityRole="button"
        accessibilityLabel={translate(language, 'diagnose.scan')}
        accessibilityState={{ disabled: !canScan }}
        disabled={!canScan}
        style={[styles.scanCta, !canScan && styles.scanCtaDisabled]}
      >
        <Icon icon={Camera} size="md" color={colors.grey[0]} />
        <Text style={styles.scanCtaText}>{translate(language, 'diagnose.scan')}</Text>
      </Pressable>
      <Pressable
        onPress={upload}
        accessibilityRole="button"
        accessibilityLabel={translate(language, 'capture.upload')}
        accessibilityState={{ disabled: !canScan }}
        disabled={!canScan}
        style={[styles.uploadCta, !canScan && styles.uploadCtaDisabled]}
      >
        <Icon icon={ImagePlus} size="sm" color={canScan ? colors.grey[700] : colors.grey[400]} />
        <Text style={[styles.uploadCtaText, !canScan && styles.uploadCtaTextDisabled]}>
          {translate(language, 'capture.upload')}
        </Text>
      </Pressable>
      {!canScan ? <Text style={styles.gateHint}>{translate(language, 'diagnose.gateHint')}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[4] },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1], alignSelf: 'flex-start' },
  backText: { ...typography.scale.titleSm, color: colors.grey[700] },
  heading: { gap: spacing[1] },
  title: { ...typography.scale.h2, color: colors.grey[900] },
  subtitle: { ...typography.scale.bodyMd, color: colors.grey[500] },

  field: { gap: spacing[2] },
  label: { ...typography.scale.label, color: colors.grey[700] },

  select: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    minHeight: 52,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.grey[200],
    backgroundColor: colors.surface.backgroundCard,
  },
  selectOpen: { borderColor: colors.grey[300] },
  selectIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectValue: { ...typography.scale.bodyLg, color: colors.grey[900], flex: 1 },
  selectPlaceholder: { ...typography.scale.bodyLg, color: colors.grey[400], flex: 1 },

  menu: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.grey[200],
    backgroundColor: colors.surface.backgroundCard,
    paddingHorizontal: spacing[4],
    ...shadows.md,
  },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], paddingVertical: spacing[3], minHeight: 56 },
  menuRowBorder: { borderTopWidth: 1, borderTopColor: colors.surface.borderDefault },
  menuCopy: { flex: 1, minWidth: 0, gap: 1 },
  menuLabel: { ...typography.scale.titleSm, color: colors.grey[900] },
  menuHint: { ...typography.scale.caption, color: colors.grey[500] },

  tips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  tip: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[3],
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
  },
  tipText: { ...typography.scale.tagSm, color: colors.grey[600] },

  scanCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[3],
    paddingVertical: spacing[4],
    borderRadius: radius.xl,
    backgroundColor: colors.primary[600],
    ...shadows.amberCard,
  },
  scanCtaDisabled: { backgroundColor: colors.grey[300], ...shadows.none },
  scanCtaText: { ...typography.scale.buttonLg, color: colors.grey[0] },
  uploadCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[4],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.grey[200],
    backgroundColor: colors.surface.backgroundCard,
  },
  uploadCtaDisabled: { backgroundColor: colors.grey[100] },
  uploadCtaText: { ...typography.scale.buttonMd, color: colors.grey[700] },
  uploadCtaTextDisabled: { color: colors.grey[400] },
  gateHint: { ...typography.scale.bodySm, color: colors.grey[500], textAlign: 'center' },

  error: { ...typography.scale.bodyMd, color: colors.error[600] },
});
