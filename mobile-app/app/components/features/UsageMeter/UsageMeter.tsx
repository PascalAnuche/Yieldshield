/**
 * Compact monthly-allowance meter.
 *
 * Shows what is left before the limit rather than only reporting it once it's spent — a farmer
 * mid-outbreak should not discover the cap at the moment they need a diagnosis. It stays quiet
 * while there is plenty of headroom, and turns amber as the allowance runs low.
 */

import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '@shared/tokens';

import { billingService, type UsageSummary } from '../../../services/billing.service';
import { useAppContext } from '../../../store/AppContext';
import { translate } from '../../../utils/i18n';
import { Icon } from '../../ui/Icon/Icon';

interface UsageMeterProps {
  readonly onUpgrade: () => void;
}

/** Below this share remaining, the meter draws attention to itself. */
const LOW_THRESHOLD = 0.34;

export function UsageMeter({ onUpgrade }: UsageMeterProps) {
  const { language } = useAppContext();
  const [usage, setUsage] = useState<UsageSummary | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const result = await billingService.getUsage();
      // A failure here must never block the home screen — the meter simply doesn't render.
      if (active && result.data) setUsage(result.data);
    })();
    return () => {
      active = false;
    };
  }, []);

  if (!usage || usage.diagnoses.limit === 0) return null;

  const fraction = usage.diagnoses.remaining / usage.diagnoses.limit;
  const isLow = fraction <= LOW_THRESHOLD;
  const filled = Math.max(0, Math.min(1, usage.diagnoses.used / usage.diagnoses.limit));

  return (
    <View style={[styles.container, isLow && styles.containerLow]}>
      <View style={styles.row}>
        <Text style={styles.label}>
          {translate(language, 'usage.diagnoses', {
            used: String(usage.diagnoses.used),
            limit: String(usage.diagnoses.limit),
          })}
        </Text>
        {isLow ? (
          <Pressable onPress={onUpgrade} accessibilityRole="button" style={styles.upgrade}>
            <Text style={styles.upgradeText}>{translate(language, 'usage.upgradePrompt')}</Text>
            <Icon icon={ChevronRight} size="xs" color={colors.primary[600]} />
          </Pressable>
        ) : null}
      </View>

      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: usage.diagnoses.limit, now: usage.diagnoses.used }}
      >
        <View
          style={[styles.fill, { width: `${filled * 100}%` }, isLow && styles.fillLow]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[2],
    padding: spacing[3],
    borderRadius: radius.lg,
    backgroundColor: colors.grey[50],
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
  },
  containerLow: { backgroundColor: colors.warning[50], borderColor: colors.warning[200] },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing[2] },
  label: { ...typography.scale.bodySm, color: colors.grey[700], flex: 1 },
  upgrade: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  upgradeText: { ...typography.scale.bodySm, color: colors.primary[600] },
  track: {
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.grey[200],
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.full, backgroundColor: colors.grey[400] },
  fillLow: { backgroundColor: colors.warning[500] },
});
