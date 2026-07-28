import { useCallback } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Camera, Check, ChevronLeft, ImagePlus } from 'lucide-react-native';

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
  const canScan = category !== null;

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
        hitSlop={8}
      >
        <Icon icon={ChevronLeft} size="sm" color={colors.grey[700]} />
        <Text style={styles.backText}>{translate(language, 'common.back')}</Text>
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.title}>{translate(language, 'diagnose.title')}</Text>
        <Text style={styles.subtitle}>{translate(language, 'diagnose.scanHint')}</Text>
      </View>

      {/* Category — neutral selection so the only brand accent on the page is the scan action. */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>{translate(language, 'diagnose.pickCategory')}</Text>
        <View style={styles.grid} accessibilityRole="radiogroup">
          {CATEGORIES.map((option) => {
            const meta = CATEGORY_META[option];
            const selected = option === category;
            return (
              <Pressable
                key={option}
                onPress={() => onCategoryChange(option)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={translate(language, meta.labelKey)}
                style={[styles.card, selected && styles.cardSelected]}
              >
                <View style={[styles.cardIcon, selected && styles.cardIconSelected]}>
                  <Icon icon={meta.icon} size="md" color={selected ? colors.grey[0] : colors.grey[600]} />
                </View>
                <View style={styles.cardCopy}>
                  <Text style={styles.cardLabel}>{translate(language, meta.labelKey)}</Text>
                  <Text style={styles.cardExamples} numberOfLines={1}>
                    {translate(language, meta.examplesKey)}
                  </Text>
                </View>
                {selected ? (
                  <View style={styles.checkBadge}>
                    <Icon icon={Check} size="xs" color={colors.grey[0]} />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Optional context — known before the scan, so it feeds the diagnosis. */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>{translate(language, 'diagnose.details')}</Text>
        <View style={styles.detailsCard}>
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
        </View>
      </View>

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

      {/* Actions — the scan CTA is the single brand-coloured element on the page. */}
      <View style={styles.actions}>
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
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[5], paddingBottom: spacing[4] },

  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1], alignSelf: 'flex-start' },
  backText: { ...typography.scale.titleSm, color: colors.grey[700] },

  header: { gap: spacing[1] },
  title: { ...typography.scale.h2, color: colors.grey[900] },
  subtitle: { ...typography.scale.bodyMd, color: colors.grey[500], maxWidth: 320 },

  section: { gap: spacing[3] },
  sectionLabel: { ...typography.scale.tagMd, color: colors.grey[500] },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3] },
  card: {
    flexBasis: '47%',
    flexGrow: 1,
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.surface.backgroundCard,
    ...shadows.xs,
  },
  // Neutral (not brand) selection — dark border + filled icon + dark check.
  cardSelected: { borderColor: colors.grey[900], borderWidth: 1.5, backgroundColor: colors.grey[50] },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconSelected: { backgroundColor: colors.grey[900] },
  cardCopy: { gap: 2 },
  cardLabel: { ...typography.scale.titleMd, color: colors.grey[900] },
  cardExamples: { ...typography.scale.caption, color: colors.grey[500] },
  checkBadge: {
    position: 'absolute',
    top: spacing[3],
    right: spacing[3],
    width: 22,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: colors.grey[900],
    alignItems: 'center',
    justifyContent: 'center',
  },

  detailsCard: {
    gap: spacing[4],
    padding: spacing[4],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.surface.backgroundCard,
  },

  tips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  tip: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[3],
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
  },
  tipText: { ...typography.scale.tagSm, color: colors.grey[600] },

  actions: { gap: spacing[3] },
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
