import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Bell,
  CalendarClock,
  ChevronRight,
  FileText,
  Languages,
  LogOut,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';

import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { LegalModal, type LegalDoc } from '../auth/LegalModal';
import { LanguageSheet } from './LanguageSheet';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { useReminders } from '../../hooks/useReminders';
import { useAppContext } from '../../store/AppContext';
import { translate } from '../../utils/i18n';
import type { Language } from '@shared/constants/ENUMS';

interface SettingsScreenProps {
  readonly onOpenProfile: () => void;
  readonly onOpenNotifications: () => void;
  readonly onOpenReminders: () => void;
}

const LANGUAGE_LABEL: Record<string, string> = {
  en: 'English',
  ha: 'Hausa',
  yo: 'Yorùbá',
  ig: 'Igbo',
};

interface RowProps {
  readonly icon: LucideIcon;
  readonly label: string;
  readonly value?: string;
  readonly onPress?: () => void;
}

function SettingsRow({ icon, label, value, onPress }: RowProps) {
  const content = (
    <>
      <View style={styles.rowIcon}>
        <Icon icon={icon} size="sm" color={colors.grey[600]} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      {onPress ? <Icon icon={ChevronRight} size="sm" color={colors.grey[400]} /> : null}
    </>
  );
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.row}>
      {content}
    </Pressable>
  );
}

/** Settings tab: account shortcuts, preferences, legal, and sign out. Neutral throughout —
 *  brand color is reserved for primary actions elsewhere in the app. */
export default function SettingsScreen({
  onOpenProfile,
  onOpenNotifications,
  onOpenReminders,
}: SettingsScreenProps) {
  const { user, language } = useAppContext();
  const { signOut } = useAuth();
  const { changeLanguage } = useProfile();
  const { items: reminders, refresh: refreshReminders } = useReminders();
  const [legalDoc, setLegalDoc] = useState<LegalDoc | null>(null);
  const [languageOpen, setLanguageOpen] = useState(false);

  // The count makes the row informative rather than just another link.
  useEffect(() => {
    void refreshReminders();
  }, [refreshReminders]);

  const name = user?.name ?? 'Guest';
  const initial = name.charAt(0).toUpperCase();

  const onPickLanguage = (next: Language) => {
    setLanguageOpen(false);
    if (next !== language) void changeLanguage(next);
  };

  return (
    <View style={styles.root}>
      <Screen contentStyle={styles.content}>
        <Text style={styles.title}>{translate(language, 'settings.title')}</Text>

        {/* Account card */}
        <Pressable
          onPress={onOpenProfile}
          accessibilityRole="button"
          accessibilityLabel={translate(language, 'profile.title')}
          style={styles.account}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={styles.accountText}>
            <Text style={styles.accountName} numberOfLines={1}>
              {name}
            </Text>
            <Text style={styles.accountHint}>{translate(language, 'common.viewProfile')}</Text>
          </View>
          <Icon icon={ChevronRight} size="sm" color={colors.grey[400]} />
        </Pressable>

        {/* Preferences */}
        <Text style={styles.sectionLabel}>{translate(language, 'settings.preferences')}</Text>
        <View style={styles.group}>
          <SettingsRow icon={UserRound} label={translate(language, 'profile.title')} onPress={onOpenProfile} />
          <View style={styles.divider} />
          <SettingsRow icon={Languages} label={translate(language, 'profile.language')} value={LANGUAGE_LABEL[language] ?? 'English'} onPress={() => setLanguageOpen(true)} />
          <View style={styles.divider} />
          <SettingsRow icon={Bell} label={translate(language, 'settings.notifications')} onPress={onOpenNotifications} />
          <View style={styles.divider} />
          <SettingsRow
            icon={CalendarClock}
            label={translate(language, 'reminders.title')}
            value={
              reminders.length > 0
                ? translate(language, 'reminders.activeCount', { count: String(reminders.length) })
                : undefined
            }
            onPress={onOpenReminders}
          />
        </View>

        {/* Legal */}
        <Text style={styles.sectionLabel}>{translate(language, 'settings.legal')}</Text>
        <View style={styles.group}>
          <SettingsRow icon={FileText} label={translate(language, 'settings.terms')} onPress={() => setLegalDoc('terms')} />
          <View style={styles.divider} />
          <SettingsRow icon={ShieldCheck} label={translate(language, 'settings.privacy')} onPress={() => setLegalDoc('privacy')} />
        </View>

        {/* Sign out */}
        <Pressable onPress={signOut} accessibilityRole="button" accessibilityLabel={translate(language, 'common.signOut')} style={styles.signOut}>
          <Icon icon={LogOut} size="sm" color={colors.error[600]} />
          <Text style={styles.signOutText}>{translate(language, 'common.signOut')}</Text>
        </Pressable>
      </Screen>

      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
      <LanguageSheet
        open={languageOpen}
        current={language}
        onSelect={onPickLanguage}
        onClose={() => setLanguageOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { gap: spacing[4] },
  title: { ...typography.scale.h2, color: colors.grey[900] },

  account: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.xl,
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    ...shadows.xs,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...typography.scale.titleMd, color: colors.grey[700] },
  accountText: { flex: 1, minWidth: 0, gap: 2 },
  accountName: { ...typography.scale.titleMd, color: colors.grey[900] },
  accountHint: { ...typography.scale.bodySm, color: colors.grey[500] },

  sectionLabel: { ...typography.scale.tagMd, color: colors.grey[500], marginTop: spacing[2] },
  group: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    paddingHorizontal: spacing[4],
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], paddingVertical: spacing[4], minHeight: 56 },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.lg,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { ...typography.scale.bodyMd, color: colors.grey[800], flex: 1 },
  rowValue: { ...typography.scale.bodySm, color: colors.grey[500] },
  divider: { height: 1, backgroundColor: colors.surface.borderDefault },

  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[4],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.error[200],
    backgroundColor: colors.surface.backgroundCard,
    marginTop: spacing[2],
  },
  signOutText: { ...typography.scale.buttonMd, color: colors.error[600] },
});
