import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MessageCircle, ShieldCheck } from 'lucide-react-native';

import { classifyConfidence, ConfidenceLevel } from '@shared/constants/CONFIDENCE_THRESHOLDS';
import { Language, RecommendationType } from '@shared/constants/ENUMS';
import { colors, radius, spacing, typography } from '@shared/tokens';
import type { Diagnosis } from '@shared/types/diagnosis.types';

import { Button } from '../../ui/Button/Button';
import { Icon } from '../../ui/Icon/Icon';
import { ConfidenceRing } from '../ConfidenceRing/ConfidenceRing';
import { ExpertReferral } from '../ExpertReferral/ExpertReferral';
import { CATEGORY_META } from '../../../utils/categoryMeta';
import { translate } from '../../../utils/i18n';

interface DiagnosisCardProps {
  readonly diagnosis: Diagnosis;
  readonly language?: Language;
  readonly onAskAi: () => void;
}

const BAND_COLOR: Record<ConfidenceLevel, string> = {
  [ConfidenceLevel.HIGH]: colors.success[600],
  [ConfidenceLevel.MODERATE]: colors.warning[600],
  [ConfidenceLevel.LOW]: colors.error[600],
};

const BAND_KEY: Record<ConfidenceLevel, string> = {
  [ConfidenceLevel.HIGH]: 'confidence.high',
  [ConfidenceLevel.MODERATE]: 'confidence.moderate',
  [ConfidenceLevel.LOW]: 'confidence.low',
};

export function DiagnosisCard({ diagnosis, language = Language.EN, onAskAi }: DiagnosisCardProps) {
  const aiResult = diagnosis.ai_result;
  const score = aiResult?.top_diagnosis.confidence_score ?? diagnosis.confidence_score ?? 0;
  const band = classifyConfidence(score);
  const categoryLabel = translate(language, CATEGORY_META[diagnosis.category].labelKey);

  const treatments = useMemo(
    () => diagnosis.recommendations.filter((rec) => rec.type === RecommendationType.TREATMENT),
    [diagnosis.recommendations]
  );
  const preventions = useMemo(
    () => diagnosis.recommendations.filter((rec) => rec.type === RecommendationType.PREVENTION),
    [diagnosis.recommendations]
  );

  if (!aiResult) return null;
  const top = aiResult.top_diagnosis;

  return (
    <View style={styles.container}>
      {/* Result summary — the confidence ring takes the band colour, not the brand colour. */}
      <View style={styles.hero}>
        <ConfidenceRing score={score} language={language} size={132} color={BAND_COLOR[band]} />
        <View style={styles.heroCopy}>
          <Text style={styles.name}>{top.name}</Text>
          <Text style={styles.subline}>
            {top.local_name ? `${top.local_name} · ` : ''}
            {categoryLabel}
          </Text>
        </View>
        <View style={[styles.bandBadge, { borderColor: BAND_COLOR[band] }]}>
          <Text style={[styles.bandText, { color: BAND_COLOR[band] }]}>
            {translate(language, BAND_KEY[band])}
          </Text>
        </View>
        <Text style={styles.blurb}>{top.description}</Text>
      </View>

      {band === ConfidenceLevel.MODERATE ? (
        <View style={styles.note}>
          <Text style={styles.noteText}>
            <Text style={styles.noteBold}>{translate(language, 'result.notSure.title')} </Text>
            {translate(language, 'result.notSure.body')}
          </Text>
        </View>
      ) : null}

      {band === ConfidenceLevel.LOW ? <ExpertReferral language={language} /> : null}

      {/* Alternatives */}
      {aiResult.alternatives.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{translate(language, 'result.alternatives')}</Text>
          <View style={styles.altList}>
            {aiResult.alternatives.map((alt) => {
              const pct = Math.round(alt.confidence_score * 100);
              // Each bar is coloured by its own confidence band, so likelihood reads at a glance.
              const altColor = BAND_COLOR[classifyConfidence(alt.confidence_score)];
              return (
                <View key={alt.name} style={styles.altRow}>
                  <Text style={styles.altName} numberOfLines={1}>
                    {alt.name}
                  </Text>
                  <View style={styles.altTrack}>
                    <View style={[styles.altFill, { width: `${pct}%`, backgroundColor: altColor }]} />
                  </View>
                  <Text style={[styles.altPct, { color: altColor }]}>{pct}%</Text>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* What to do */}
      {treatments.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{translate(language, 'result.treatment')}</Text>
          <View style={styles.steps}>
            {treatments.map((rec, index) => (
              <View key={`t-${rec.step}`} style={styles.stepRow}>
                <View style={styles.stepNum}>
                  <Text style={styles.stepNumText}>{index + 1}</Text>
                </View>
                <Text style={styles.stepText}>{rec.description}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Prevent it */}
      {preventions.length > 0 ? (
        <View style={styles.prevent}>
          <View style={styles.preventIcon}>
            <Icon icon={ShieldCheck} size="sm" color={colors.success[700]} />
          </View>
          <View style={styles.preventBody}>
            <Text style={styles.preventTitle}>{translate(language, 'result.prevention')}</Text>
            {preventions.map((rec) => (
              <Text key={`p-${rec.step}`} style={styles.preventText}>
                {rec.description}
              </Text>
            ))}
          </View>
        </View>
      ) : null}

      <Button
        label={translate(language, 'result.askAi')}
        onPress={onAskAi}
        variant="primary"
        size="lg"
        icon={MessageCircle}
        fullWidth
      />

      <Text style={styles.disclaimer}>{translate(language, 'result.disclaimer')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing[5] },
  hero: {
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[5],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.surface.backgroundCard,
  },
  heroCopy: { alignItems: 'center', gap: spacing[1] },
  name: { ...typography.scale.h3, color: colors.grey[900], textAlign: 'center' },
  subline: { ...typography.scale.bodyMd, color: colors.grey[500] },
  bandBadge: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[3],
    borderRadius: radius.full,
    borderWidth: 1,
  },
  bandText: { ...typography.scale.tagSm },
  blurb: { ...typography.scale.bodyMd, color: colors.grey[600], textAlign: 'center' },

  note: {
    padding: spacing[3],
    borderRadius: radius.lg,
    backgroundColor: colors.warning[50],
    borderWidth: 1,
    borderColor: colors.warning[200],
  },
  noteText: { ...typography.scale.bodySm, color: colors.warning[800] },
  noteBold: { fontWeight: '700' },

  section: { gap: spacing[3] },
  sectionLabel: { ...typography.scale.tagMd, color: colors.grey[500] },

  altList: { gap: spacing[2] },
  altRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[3],
    borderRadius: radius.lg,
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
  },
  altName: { ...typography.scale.bodyMd, color: colors.grey[800], flex: 1 },
  altTrack: { width: 54, height: 6, borderRadius: radius.full, backgroundColor: colors.grey[200], overflow: 'hidden' },
  altFill: { height: '100%', borderRadius: radius.full, backgroundColor: colors.grey[400] },
  altPct: { ...typography.scale.titleSm, color: colors.grey[500], width: 36, textAlign: 'right' },

  steps: { gap: spacing[2] },
  // Treatment steps read as "the fix": a soft success tint and green markers, keeping the brand
  // amber reserved for primary actions.
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.success[200],
    backgroundColor: colors.success[50],
  },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    backgroundColor: colors.success[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { ...typography.scale.tagSm, color: colors.grey[0] },
  stepText: { ...typography.scale.bodyMd, color: colors.grey[700], flex: 1 },

  prevent: {
    flexDirection: 'row',
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.success[200],
    backgroundColor: colors.success[50],
  },
  preventIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.lg,
    backgroundColor: colors.grey[0],
    alignItems: 'center',
    justifyContent: 'center',
  },
  preventBody: { flex: 1, gap: spacing[1] },
  preventTitle: { ...typography.scale.titleSm, color: colors.grey[900] },
  preventText: { ...typography.scale.bodySm, color: colors.grey[600] },

  disclaimer: { ...typography.scale.caption, color: colors.grey[400], textAlign: 'center' },
});
