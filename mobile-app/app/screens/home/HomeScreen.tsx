import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Bell,
  CalendarClock,
  ChevronRight,
  Mic,
  Plus,
  ScanLine,
  Search,
  TriangleAlert,
} from 'lucide-react-native';

import { DiagnosisCategory } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { DiagnosisRow } from '../../components/features/DiagnosisRow/DiagnosisRow';
import { UsageMeter } from '../../components/features/UsageMeter/UsageMeter';
import { useDiagnoses } from '../../hooks/useDiagnoses';
import { useNotifications } from '../../hooks/useNotifications';
import { useReminders } from '../../hooks/useReminders';
import { useAppContext } from '../../store/AppContext';
import { CATEGORIES, CATEGORY_META } from '../../utils/categoryMeta';
import { firstNameFrom } from '../../utils/displayName';
import { formatReminderDue } from '../../utils/formatDate';
import { REMINDER_KIND_ICON } from '../../utils/reminderMeta';
import { translate } from '../../utils/i18n';

interface HomeScreenProps {
  readonly onStartDiagnosis: (category?: DiagnosisCategory) => void;
  readonly onOpenProfile: () => void;
  readonly onOpenNotifications: () => void;
  readonly onOpenChat: () => void;
  readonly onSeeAllHistory: () => void;
  readonly onOpenRecent: (diagnosisId: string) => void;
  readonly onUpgrade: () => void;
  readonly onOpenReminders: () => void;
}

export default function HomeScreen({
  onStartDiagnosis,
  onOpenProfile,
  onOpenNotifications,
  onOpenChat,
  onSeeAllHistory,
  onOpenRecent,
  onUpgrade,
  onOpenReminders,
}: HomeScreenProps) {
  const { user, language, notificationCount } = useAppContext();
  const { items, refresh } = useDiagnoses();
  const { refresh: refreshNotifications } = useNotifications();
  const { items: reminders, refresh: refreshReminders } = useReminders();

  useEffect(() => {
    void refresh();
    void refreshNotifications();
    void refreshReminders();
  }, [refresh, refreshNotifications, refreshReminders]);

  const firstName = firstNameFrom(user?.name);
  const initial = firstName.charAt(0).toUpperCase();
  const recent = items.slice(0, 3);
  // Already sorted soonest-first by the API; the rail shows only what is nearly due.
  const upcomingReminders = reminders.slice(0, 4);

  return (
    <Screen contentStyle={styles.content}>
      {/* Header: avatar beside the name on the left, alerts bell on the right */}
      <View style={styles.header}>
        <Pressable
          onPress={onOpenProfile}
          accessibilityRole="button"
          accessibilityLabel={translate(language, 'profile.title')}
          style={styles.identity}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={styles.identityText}>
            <Text style={styles.greeting}>{translate(language, 'home.greet')},</Text>
            <Text style={styles.name} numberOfLines={1}>
              {firstName}
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={onOpenNotifications}
          accessibilityRole="button"
          accessibilityLabel={`${translate(language, 'notifications.title')}${notificationCount > 0 ? `, ${notificationCount} unread` : ''}`}
          style={styles.bell}
        >
          <Icon icon={Bell} size="md" color={colors.grey[700]} />
          {notificationCount > 0 ? <View style={styles.bellDot} /> : null}
        </Pressable>
      </View>

      {/* Search — hands off to the AI assistant */}
      <Pressable
        onPress={onOpenChat}
        accessibilityRole="button"
        accessibilityLabel={translate(language, 'chat.placeholder')}
        style={styles.search}
      >
        <Icon icon={Search} size="sm" color={colors.grey[500]} />
        <Text style={styles.searchPlaceholder} numberOfLines={1}>
          {translate(language, 'chat.placeholder')}
        </Text>
        <Icon icon={Mic} size="sm" color={colors.grey[400]} />
      </Pressable>

      {/* Remaining allowance — sits above the scan CTA so the limit is known before it bites */}
      <UsageMeter onUpgrade={onUpgrade} />

      {/* Primary action — the one loud brand moment on the page */}
      <Pressable
        onPress={() => onStartDiagnosis()}
        accessibilityRole="button"
        accessibilityLabel={translate(language, 'diagnose.cta')}
        style={styles.cta}
      >
        <View style={styles.ctaGlow} />
        <View style={styles.ctaIcon}>
          <Icon icon={ScanLine} size="lg" color={colors.grey[0]} />
        </View>
        <View style={styles.ctaText}>
          <Text style={styles.ctaTitle}>{translate(language, 'diagnose.cta')}</Text>
          <Text style={styles.ctaSub}>{translate(language, 'home.diagSub')}</Text>
        </View>
        <Icon icon={ChevronRight} size="sm" color={colors.grey[0]} />
      </Pressable>

      {/* Category shortcuts — one grouped card, categories as quiet columns inside */}
      <Text style={styles.sectionLabel}>{translate(language, 'diagnose.pickCategory')}</Text>
      <View style={styles.catCard}>
        {CATEGORIES.map((category) => {
          const meta = CATEGORY_META[category];
          return (
            <Pressable
              key={category}
              onPress={() => onStartDiagnosis(category)}
              accessibilityRole="button"
              accessibilityLabel={translate(language, meta.labelKey)}
              style={styles.catItem}
            >
              <View style={styles.catIcon}>
                <Icon icon={meta.icon} size="md" color={colors.grey[600]} />
              </View>
              <Text style={styles.catLabel} numberOfLines={1}>
                {translate(language, meta.labelKey)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Reminders — the soonest care schedules, tap to open the full list */}
      <View style={styles.remindersSection}>
        <View style={styles.recentHeader}>
          <Text style={styles.sectionLabel}>{translate(language, 'home.reminders')}</Text>
          <Pressable
            onPress={onOpenReminders}
            accessibilityRole="button"
            accessibilityLabel={translate(language, 'home.seeAll')}
            style={styles.seeAll}
          >
            <Text style={styles.seeAllText}>{translate(language, 'home.seeAll')}</Text>
            <Icon icon={ChevronRight} size="xs" color={colors.primary[600]} />
          </Pressable>
        </View>

        {upcomingReminders.length === 0 ? (
          // An invitation rather than an empty rail — this is where the feature is discovered.
          <Pressable
            onPress={onOpenReminders}
            accessibilityRole="button"
            accessibilityLabel={translate(language, 'reminders.add')}
            style={styles.reminderEmpty}
          >
            <View style={styles.reminderIcon}>
              <Icon icon={Plus} size="sm" color={colors.grey[600]} />
            </View>
            <Text style={styles.reminderEmptyText}>{translate(language, 'reminders.emptyRail')}</Text>
          </Pressable>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.reminderRow}>
            {upcomingReminders.map((reminder) => {
              const ReminderIcon = REMINDER_KIND_ICON[reminder.kind] ?? CalendarClock;
              return (
                <Pressable
                  key={reminder.id}
                  onPress={onOpenReminders}
                  accessibilityRole="button"
                  accessibilityLabel={`${reminder.title}. ${formatReminderDue(reminder.due_at, language)}`}
                  style={styles.reminderCard}
                >
                  <View style={styles.reminderIcon}>
                    <Icon icon={ReminderIcon} size="sm" color={colors.grey[600]} />
                  </View>
                  <Text style={styles.reminderTitle} numberOfLines={1}>
                    {reminder.title}
                  </Text>
                  <Text style={styles.reminderBody} numberOfLines={2}>
                    {formatReminderDue(reminder.due_at, language)}
                    {reminder.subject ? ` · ${reminder.subject}` : ''}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* Outbreak notice — dark informational card; only the action chip carries brand color */}
      <Pressable
        onPress={onOpenNotifications}
        accessibilityRole="button"
        accessibilityLabel={`${translate(language, 'home.outbreak.title')}. ${translate(language, 'home.outbreak.body')}`}
        style={styles.outbreak}
      >
        <View style={styles.outbreakIcon}>
          <Icon icon={TriangleAlert} size="sm" color={colors.grey[0]} />
        </View>
        <View style={styles.outbreakText}>
          <Text style={styles.outbreakTitle}>{translate(language, 'home.outbreak.title')}</Text>
          <Text style={styles.outbreakBody} numberOfLines={2}>
            {translate(language, 'home.outbreak.body')}
          </Text>
        </View>
        <View style={styles.outbreakAction}>
          <Text style={styles.outbreakActionText}>{translate(language, 'common.view')}</Text>
        </View>
      </Pressable>

      {/* Recent checks */}
      {recent.length > 0 ? (
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text style={styles.sectionLabel}>{translate(language, 'home.recent')}</Text>
            <Pressable
              onPress={onSeeAllHistory}
              accessibilityRole="button"
              accessibilityLabel={translate(language, 'home.seeAll')}
              style={styles.seeAll}
            >
              <Text style={styles.seeAllText}>{translate(language, 'home.seeAll')}</Text>
              <Icon icon={ChevronRight} size="xs" color={colors.primary[600]} />
            </Pressable>
          </View>
          <View style={styles.recentList}>
            {recent.map((item) => (
              <DiagnosisRow key={item.id} item={item} language={language} onPress={onOpenRecent} />
            ))}
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[5] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing[3] },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], flex: 1, minWidth: 0 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...typography.scale.titleMd, color: colors.grey[700] },
  identityText: { flex: 1, minWidth: 0, gap: 1 },
  greeting: { ...typography.scale.bodySm, color: colors.grey[500] },
  name: { ...typography.scale.h5, color: colors.grey[900] },
  // Plain bell — no circular border; the 44px box keeps the thumb-sized touch target.
  bell: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: spacing[2],
    right: spacing[2],
    width: spacing[2],
    height: spacing[2],
    borderRadius: radius.full,
    backgroundColor: colors.error[600],
    borderWidth: 1.5,
    borderColor: colors.surface.backgroundApp,
  },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
  },
  searchPlaceholder: { ...typography.scale.bodyMd, color: colors.grey[500], flex: 1 },

  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    padding: spacing[5],
    borderRadius: radius.xl,
    backgroundColor: colors.primary[600],
    overflow: 'hidden',
    ...shadows.amberCard,
  },
  ctaGlow: {
    position: 'absolute',
    right: -26,
    bottom: -26,
    width: 120,
    height: 120,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  ctaIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { flex: 1, gap: spacing[1] },
  ctaTitle: { ...typography.scale.h4, color: colors.grey[0] },
  ctaSub: { ...typography.scale.bodySm, color: colors.primary[100] },

  sectionLabel: { ...typography.scale.tagMd, color: colors.grey[500] },
  catCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[2],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.surface.backgroundCard,
    ...shadows.xs,
  },
  catItem: { flex: 1, minWidth: 0, alignItems: 'center', gap: spacing[2] },
  catIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: { ...typography.scale.caption, color: colors.grey[700], fontWeight: '600' },

  remindersSection: { gap: spacing[3] },
  reminderEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.surface.borderDefault,
  },
  reminderEmptyText: { ...typography.scale.bodySm, color: colors.grey[600], flex: 1 },
  reminderRow: { gap: spacing[3], paddingVertical: spacing[1] },
  reminderCard: {
    width: 200,
    gap: spacing[2],
    padding: spacing[4],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.surface.backgroundCard,
    ...shadows.xs,
  },
  reminderIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.lg,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderTitle: { ...typography.scale.titleSm, color: colors.grey[900] },
  reminderBody: { ...typography.scale.bodySm, color: colors.grey[500] },

  outbreak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.xl,
    backgroundColor: colors.grey[900],
  },
  outbreakIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.lg,
    backgroundColor: colors.grey[800],
    alignItems: 'center',
    justifyContent: 'center',
  },
  outbreakText: { flex: 1, minWidth: 0, gap: 2 },
  outbreakTitle: { ...typography.scale.titleSm, color: colors.grey[0] },
  outbreakBody: { ...typography.scale.bodySm, color: colors.grey[400] },
  outbreakAction: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radius.full,
    backgroundColor: colors.primary[600],
  },
  outbreakActionText: { ...typography.scale.buttonSm, color: colors.grey[0] },

  recentSection: { gap: spacing[3] },
  recentHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  seeAllText: { ...typography.scale.buttonSm, color: colors.primary[600] },
  recentList: { gap: spacing[2] },
});
