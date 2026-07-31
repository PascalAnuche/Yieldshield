/**
 * Premium paywall. Presents the plans, runs the native store purchase, then asks the API to
 * confirm the entitlement — the app never grants a tier itself
 * (.agent/skills/payment-integration/SKILL.md).
 *
 * Prices are read from the store rather than our constants, so each storefront shows its own
 * currency. Where in-app purchase is unavailable (Expo Go, web) the screen still renders and
 * explains why, instead of failing.
 */

import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, ChevronLeft, FileText, History, MessageCircle, Sparkles, Stethoscope } from 'lucide-react-native';

import { AccessTier } from '@shared/constants/ENUMS';
import { USAGE_LIMITS } from '@shared/constants/USAGE_LIMITS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { Button } from '../../components/ui/Button/Button';
import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { billingService } from '../../services/billing.service';
import {
  getPackages,
  isPurchaseSupported,
  purchase,
  restore,
  type StorePackage,
} from '../../services/purchases.service';
import { useAppContext } from '../../store/AppContext';
import { translate } from '../../utils/i18n';

interface PaywallScreenProps {
  readonly onBack: () => void;
  /** Called once the server confirms premium, so the caller can refresh session state. */
  readonly onUpgraded: () => void;
}

const PREMIUM = USAGE_LIMITS[AccessTier.PREMIUM];

export default function PaywallScreen({ onBack, onUpgraded }: PaywallScreenProps) {
  const { user, language } = useAppContext();
  const isPremium = user?.tier !== undefined && user.tier !== AccessTier.FREE;

  const [packages, setPackages] = useState<readonly StorePackage[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const available = await getPackages();
      if (!active) return;
      setPackages(available);
      // Default to annual when offered — it is the better value and the usual default.
      setSelected(available.find((p) => p.billing === 'annual')?.id ?? available[0]?.id ?? null);
      setLoadingPlans(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  /** Confirm with the server after any store interaction; its answer is the source of truth. */
  const syncWithServer = useCallback(async (): Promise<boolean> => {
    const result = await billingService.syncStorePurchase();
    if (result.error || result.data?.tier === AccessTier.FREE) return false;
    onUpgraded();
    return true;
  }, [onUpgraded]);

  const handlePurchase = useCallback(async () => {
    if (!selected) return;
    setNotice(null);
    setBusy(true);

    const outcome = await purchase(selected);
    if (outcome.status === 'purchased') {
      const granted = await syncWithServer();
      if (!granted) setNotice(translate(language, 'paywall.purchaseFailed'));
    } else if (outcome.status === 'unavailable') {
      setNotice(outcome.reason);
    } else if (outcome.status === 'error') {
      setNotice(outcome.message);
    }
    // 'cancelled' is deliberate — the user backed out, so say nothing.

    setBusy(false);
  }, [selected, syncWithServer, language]);

  const handleRestore = useCallback(async () => {
    setNotice(null);
    setBusy(true);

    const outcome = await restore();
    if (outcome.status === 'purchased') {
      const granted = await syncWithServer();
      setNotice(granted ? translate(language, 'paywall.restored') : translate(language, 'paywall.purchaseFailed'));
    } else if (outcome.status === 'unavailable') {
      setNotice(outcome.reason);
    } else if (outcome.status === 'error') {
      setNotice(outcome.message);
    }

    setBusy(false);
  }, [syncWithServer, language]);

  const benefits = [
    {
      icon: Stethoscope,
      text: translate(language, 'paywall.benefitDiagnoses', { count: String(PREMIUM.diagnosesPerMonth) }),
    },
    {
      icon: MessageCircle,
      text: translate(language, 'paywall.benefitChat', { count: String(PREMIUM.chatMessagesPerMonth) }),
    },
    { icon: History, text: translate(language, 'paywall.benefitHistory') },
    { icon: FileText, text: translate(language, 'paywall.benefitExport') },
  ];

  return (
    <Screen contentStyle={styles.content}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={translate(language, 'common.back')}
        style={styles.back}
      >
        <Icon icon={ChevronLeft} size="sm" color={colors.grey[500]} />
        <Text style={styles.backText}>{translate(language, 'common.back')}</Text>
      </Pressable>

      <View style={styles.hero}>
        <View style={styles.heroBadge}>
          <Icon icon={Sparkles} size="sm" color={colors.primary[600]} />
        </View>
        <Text style={styles.title}>{translate(language, 'paywall.title')}</Text>
        <Text style={styles.subtitle}>{translate(language, 'paywall.subtitle')}</Text>
      </View>

      <View style={styles.benefits}>
        {benefits.map((benefit) => (
          <View key={benefit.text} style={styles.benefitRow}>
            <View style={styles.benefitIcon}>
              <Icon icon={benefit.icon} size="sm" color={colors.primary[600]} />
            </View>
            <Text style={styles.benefitText}>{benefit.text}</Text>
          </View>
        ))}
      </View>

      {isPremium ? (
        <View style={styles.currentPlan}>
          <Icon icon={Check} size="sm" color={colors.success[600]} />
          <Text style={styles.currentPlanText}>{translate(language, 'paywall.currentPlan')}</Text>
        </View>
      ) : (
        <>
          {loadingPlans ? (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.primary[600]} />
              <Text style={styles.loadingText}>{translate(language, 'paywall.loadingPlans')}</Text>
            </View>
          ) : packages.length === 0 ? (
            <Text style={styles.noPlans}>
              {isPurchaseSupported()
                ? translate(language, 'paywall.noPlans')
                : translate(language, 'paywall.unavailable')}
            </Text>
          ) : (
            <View style={styles.plans}>
              {packages.map((pkg) => {
                const active = pkg.id === selected;
                return (
                  <Pressable
                    key={pkg.id}
                    onPress={() => setSelected(pkg.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    style={[styles.plan, active && styles.planActive]}
                  >
                    <View style={styles.planCopy}>
                      <Text style={styles.planName}>
                        {translate(
                          language,
                          pkg.billing === 'annual' ? 'paywall.planAnnual' : 'paywall.planMonthly'
                        )}
                      </Text>
                      {pkg.billing === 'annual' ? (
                        <Text style={styles.planNote}>{translate(language, 'paywall.planAnnualNote')}</Text>
                      ) : null}
                    </View>
                    <Text style={[styles.planPrice, active && styles.planPriceActive]}>{pkg.priceLabel}</Text>
                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active ? <Icon icon={Check} size="xs" color={colors.grey[0]} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          <Button
            label={translate(language, 'paywall.cta')}
            onPress={handlePurchase}
            variant="primary"
            fullWidth
            isLoading={busy}
            disabled={busy || selected === null}
          />
        </>
      )}

      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      <Pressable onPress={handleRestore} disabled={busy} accessibilityRole="button">
        <Text style={styles.restore}>{translate(language, 'paywall.restore')}</Text>
      </Pressable>

      <Text style={styles.fineprint}>
        {isPremium
          ? translate(language, 'paywall.manageInStore')
          : translate(language, 'paywall.fineprint')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[5] },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  backText: { ...typography.scale.titleSm, color: colors.grey[500] },

  hero: { alignItems: 'center', gap: spacing[2] },
  heroBadge: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[50],
  },
  title: { ...typography.scale.h2, color: colors.grey[900], textAlign: 'center' },
  subtitle: {
    ...typography.scale.bodyMd,
    color: colors.grey[600],
    textAlign: 'center',
    paddingHorizontal: spacing[3],
  },

  benefits: {
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.xl,
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    ...shadows.xs,
  },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  benefitIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[50],
  },
  benefitText: { ...typography.scale.bodyMd, color: colors.grey[800], flex: 1 },

  plans: { gap: spacing[3] },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.grey[0],
  },
  // Selected state keeps the white surface; only the border and tick carry the brand colour.
  planActive: { borderColor: colors.primary[600], borderWidth: 2 },
  planCopy: { flex: 1, gap: spacing[1] },
  planName: { ...typography.scale.titleSm, color: colors.grey[900] },
  planNote: { ...typography.scale.bodySm, color: colors.success[600] },
  planPrice: { ...typography.scale.titleSm, color: colors.grey[700] },
  planPriceActive: { color: colors.grey[900] },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { backgroundColor: colors.primary[600], borderColor: colors.primary[600] },

  loading: { alignItems: 'center', gap: spacing[2], paddingVertical: spacing[4] },
  loadingText: { ...typography.scale.bodySm, color: colors.grey[500] },
  noPlans: { ...typography.scale.bodySm, color: colors.grey[600], textAlign: 'center' },

  currentPlan: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    padding: spacing[4],
    borderRadius: radius.lg,
    backgroundColor: colors.success[50],
  },
  currentPlanText: { ...typography.scale.titleSm, color: colors.success[700] },

  notice: { ...typography.scale.bodySm, color: colors.grey[700], textAlign: 'center' },
  restore: { ...typography.scale.bodySm, color: colors.primary[600], textAlign: 'center' },
  fineprint: {
    ...typography.scale.bodySm,
    color: colors.grey[500],
    textAlign: 'center',
    lineHeight: 18,
  },
});
