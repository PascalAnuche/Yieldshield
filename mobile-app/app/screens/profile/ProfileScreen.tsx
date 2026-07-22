import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronLeft, Languages, LogOut, MapPin, Sparkles, UserRound } from 'lucide-react-native';

import { AccessTier } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { Button } from '../../components/ui/Button/Button';
import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { Tag } from '../../components/ui/Tag/Tag';
import { useAuth } from '../../hooks/useAuth';
import { useAppContext } from '../../store/AppContext';
import { translate } from '../../utils/i18n';

interface ProfileScreenProps {
  readonly onUpgrade: () => void;
  readonly onBack: () => void;
}

const ROLE_LABEL: Record<string, string> = {
  farmer: 'Farmer',
  animal_rearer: 'Animal Rearer',
  vet: 'Vet Doctor',
  plant_owner: 'Plant Owner',
  pet_owner: 'Pet Owner',
  fish_farmer: 'Fish Farmer',
};

const LANGUAGE_LABEL: Record<string, string> = {
  en: 'English',
  ha: 'Hausa',
  yo: 'Yorùbá',
  ig: 'Igbo',
};

export default function ProfileScreen({ onUpgrade, onBack }: ProfileScreenProps) {
  const { user, language } = useAppContext();
  const { signOut } = useAuth();
  const isPremium = user?.tier !== undefined && user.tier !== AccessTier.FREE;
  const name = user?.name ?? 'Guest';
  const initial = name.charAt(0).toUpperCase();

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

      <Text style={styles.title}>{translate(language, 'profile.title')}</Text>

      {/* Identity card */}
      <View style={styles.identity}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.name}>{name}</Text>
        <View style={styles.locationRow}>
          <Icon icon={MapPin} size="xs" color={colors.grey[500]} />
          <Text style={styles.location}>Kaduna, Nigeria</Text>
        </View>
        <Tag label={user?.tier ?? AccessTier.FREE} variant={isPremium ? 'success' : 'neutral'} shape="pill" />
      </View>

      {/* Details */}
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <Icon icon={UserRound} size="sm" color={colors.primary[600]} />
          </View>
          <Text style={styles.detailLabel}>Role</Text>
          <Text style={styles.detailValue}>{ROLE_LABEL[user?.role ?? ''] ?? '—'}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <Icon icon={Languages} size="sm" color={colors.primary[600]} />
          </View>
          <Text style={styles.detailLabel}>Language</Text>
          <Text style={styles.detailValue}>{LANGUAGE_LABEL[user?.language ?? 'en']}</Text>
        </View>
      </View>

      {/* Upgrade / status */}
      {!isPremium ? (
        <View style={styles.upgradeSection}>
          <View style={styles.upgrade}>
            <View style={styles.upgradeHeader}>
              <Icon icon={Sparkles} size="sm" color={colors.grey[0]} />
              <Text style={styles.upgradeTitle}>Go Premium</Text>
            </View>
            <Text style={styles.upgradeBody}>
              Unlimited diagnoses, priority AI, and expert referrals when you need them most.
            </Text>
          </View>
          <Button label="Upgrade to Premium" onPress={onUpgrade} variant="primary" fullWidth />
        </View>
      ) : (
        <View style={styles.premiumNote}>
          <Icon icon={Sparkles} size="sm" color={colors.success[600]} />
          <Text style={styles.premiumText}>You have full access. Thank you for supporting YieldShield.</Text>
        </View>
      )}

      <Button label="Sign out" onPress={signOut} variant="ghost" icon={LogOut} fullWidth />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[5] },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  backText: { ...typography.scale.titleSm, color: colors.grey[500] },
  title: { ...typography.scale.h2, color: colors.grey[900] },

  identity: {
    alignItems: 'center',
    gap: spacing[2],
    padding: spacing[5],
    borderRadius: radius.xl,
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    ...shadows.xs,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...typography.scale.h3, color: colors.grey[0] },
  name: { ...typography.scale.h4, color: colors.grey[900] },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  location: { ...typography.scale.bodySm, color: colors.grey[500] },

  details: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    paddingHorizontal: spacing[4],
  },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], paddingVertical: spacing[4] },
  detailIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.lg,
    backgroundColor: colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailLabel: { ...typography.scale.bodyMd, color: colors.grey[500], flex: 1 },
  detailValue: { ...typography.scale.titleSm, color: colors.grey[900] },
  divider: { height: 1, backgroundColor: colors.surface.borderDefault },

  upgradeSection: { gap: spacing[3] },
  upgrade: {
    gap: spacing[2],
    padding: spacing[5],
    borderRadius: radius.xl,
    backgroundColor: colors.primary[600],
    ...shadows.amberCard,
  },
  upgradeHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  upgradeTitle: { ...typography.scale.h5, color: colors.grey[0] },
  upgradeBody: { ...typography.scale.bodySm, color: colors.primary[100] },

  premiumNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    padding: spacing[4],
    borderRadius: radius.xl,
    backgroundColor: colors.success[50],
    borderWidth: 1,
    borderColor: colors.success[200],
  },
  premiumText: { ...typography.scale.bodySm, color: colors.grey[700], flex: 1 },
});
