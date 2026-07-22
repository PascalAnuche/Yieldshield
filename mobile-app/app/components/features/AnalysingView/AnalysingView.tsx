import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { Check, Leaf } from 'lucide-react-native';

import { Language } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { Icon } from '../../ui/Icon/Icon';
import { Spinner } from '../../ui/Spinner/Spinner';
import { translate } from '../../../utils/i18n';

interface AnalysingViewProps {
  readonly language?: Language;
  /** The snapped/uploaded photo being analysed — shown with a scanning sweep over it. */
  readonly imageUri?: string;
}

const STEP_KEYS = ['diagnose.step1', 'diagnose.step2', 'diagnose.step3'] as const;
// When each step ticks off — paced against the scanner's minimum analysis duration (~6s).
const STEP_TIMES_MS = [1600, 3400, 5300] as const;

/**
 * Post-snap analysis screen: the captured photo in a card with an animated scan line sweeping
 * over it, the AI progress title, and a checklist that ticks through the analysis stages.
 */
export function AnalysingView({ language = Language.EN, imageUri }: AnalysingViewProps) {
  const [stepsDone, setStepsDone] = useState(0);
  const [photoHeight, setPhotoHeight] = useState(0);

  useEffect(() => {
    const timers = STEP_TIMES_MS.map((ms, index) => setTimeout(() => setStepsDone(index + 1), ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  // Scan line sweeping the photo while the AI works.
  const sweep = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sweep, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(sweep, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [sweep]);
  const sweepY = sweep.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(photoHeight - 3, 0)] });

  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      {/* The photo under analysis */}
      {imageUri ? (
        <View style={styles.photoCard} onLayout={(e) => setPhotoHeight(e.nativeEvent.layout.height)}>
          <Image source={{ uri: imageUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <View style={styles.photoTint} />
          <Animated.View style={[styles.sweepLine, { transform: [{ translateY: sweepY }] }]} />
          <View style={[styles.corner, styles.tl]} />
          <View style={[styles.corner, styles.tr]} />
          <View style={[styles.corner, styles.bl]} />
          <View style={[styles.corner, styles.br]} />
        </View>
      ) : (
        <View style={styles.ring}>
          <View style={styles.ringIcon}>
            <Icon icon={Leaf} size="xl" color={colors.primary[600]} />
          </View>
          <View style={styles.spinnerFill}>
            <Spinner size="large" accessibilityLabel={translate(language, 'diagnose.analysing')} />
          </View>
        </View>
      )}

      <View style={styles.titleRow}>
        {imageUri ? <Spinner size="small" accessibilityLabel={translate(language, 'diagnose.analysing')} /> : null}
        <Text style={styles.title}>{translate(language, 'diagnose.analysing')}</Text>
      </View>
      <Text style={styles.subtitle}>{translate(language, 'diagnose.analysingSub')}</Text>

      <View style={styles.steps}>
        {STEP_KEYS.map((key, index) => {
          const done = stepsDone > index;
          return (
            <View key={key} style={styles.step}>
              {done ? (
                <View style={styles.stepDone}>
                  <Icon icon={Check} size="xs" color={colors.grey[0]} />
                </View>
              ) : (
                <View style={styles.stepPending} />
              )}
              <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>
                {translate(language, key)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const BRACKET = 26;
const B = 3;
const WHITE = 'rgba(255,255,255,0.9)';

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing[3], paddingVertical: spacing[8] },

  photoCard: {
    width: '78%',
    maxWidth: 280,
    aspectRatio: 4 / 5,
    borderRadius: radius['2xl'],
    overflow: 'hidden',
    backgroundColor: colors.grey[100],
    marginBottom: spacing[4],
    ...shadows.lg,
  },
  photoTint: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.12)' },
  sweepLine: {
    position: 'absolute',
    left: spacing[3],
    right: spacing[3],
    height: 3,
    borderRadius: radius.full,
    backgroundColor: colors.primary[500],
    opacity: 0.9,
  },
  corner: { position: 'absolute', width: BRACKET, height: BRACKET },
  tl: { top: spacing[3], left: spacing[3], borderTopWidth: B, borderLeftWidth: B, borderColor: WHITE, borderTopLeftRadius: spacing[2] },
  tr: { top: spacing[3], right: spacing[3], borderTopWidth: B, borderRightWidth: B, borderColor: WHITE, borderTopRightRadius: spacing[2] },
  bl: { bottom: spacing[3], left: spacing[3], borderBottomWidth: B, borderLeftWidth: B, borderColor: WHITE, borderBottomLeftRadius: spacing[2] },
  br: { bottom: spacing[3], right: spacing[3], borderBottomWidth: B, borderRightWidth: B, borderColor: WHITE, borderBottomRightRadius: spacing[2] },

  ring: { width: 110, height: 110, alignItems: 'center', justifyContent: 'center', marginBottom: spacing[2] },
  ringIcon: { position: 'absolute' },
  spinnerFill: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },

  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  title: { ...typography.scale.h4, color: colors.grey[900], textAlign: 'center' },
  subtitle: {
    ...typography.scale.bodyMd,
    color: colors.grey[500],
    textAlign: 'center',
    width: 264,
    maxWidth: '100%',
  },
  // Same fixed column as the subtitle so the check icons sit flush with the description text edge.
  steps: { marginTop: spacing[4], gap: spacing[3], alignSelf: 'center', width: 264, maxWidth: '100%' },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  stepDone: {
    width: 18,
    height: 18,
    borderRadius: radius.full,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPending: {
    width: 18,
    height: 18,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.grey[300],
  },
  // Line height matches the 18px check circle so icon and text share the same vertical centre.
  stepLabel: { ...typography.scale.bodyMd, lineHeight: 18, color: colors.grey[400], fontWeight: '600' },
  stepLabelDone: { color: colors.primary[700] },
});
