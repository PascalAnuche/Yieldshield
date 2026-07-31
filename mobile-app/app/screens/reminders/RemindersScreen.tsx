/**
 * Care schedule — the reminders a user has set for medication, vaccination, feeding, watering,
 * treatment, and check-ups.
 *
 * Overdue and today's reminders are separated from the rest: a list sorted purely by date buries
 * the one thing that actually needs doing now among things due next month. Overdue carries a rose
 * accent rather than amber, because amber is the brand colour and is reserved for primary actions
 * — here, only the add button.
 */

import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CalendarClock, ChevronLeft, Plus, Repeat } from 'lucide-react-native';

import { ReminderRepeat } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';
import type { Reminder } from '@shared/types/reminder.types';

import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { SkeletonLoader } from '../../components/ui/SkeletonLoader/SkeletonLoader';
import { ConfirmDeleteModal } from '../../components/features/ConfirmDeleteModal/ConfirmDeleteModal';
import { useReminders } from '../../hooks/useReminders';
import { useAppContext } from '../../store/AppContext';
import { REMINDER_KIND_ICON, reminderKindKey, reminderRepeatKey } from '../../utils/reminderMeta';
import { formatReminderDue } from '../../utils/formatDate';
import { translate } from '../../utils/i18n';

interface RemindersScreenProps {
  readonly onBack: () => void;
  readonly onCreate: () => void;
  readonly onEdit: (reminder: Reminder) => void;
}

export default function RemindersScreen({ onBack, onCreate, onEdit }: RemindersScreenProps) {
  const { language } = useAppContext();
  const { items, isLoading, refresh, remove } = useReminders();
  const [pendingDelete, setPendingDelete] = useState<Reminder | null>(null);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const confirmDelete = useCallback(async () => {
    if (!pendingDelete) return;
    await remove(pendingDelete.id);
    setPendingDelete(null);
  }, [pendingDelete, remove]);

  // Anything due before the end of today needs attention now; the rest is planning.
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  const dueNow = items.filter((item) => new Date(item.due_at) <= endOfToday);
  const upcoming = items.filter((item) => new Date(item.due_at) > endOfToday);

  const renderCard = (reminder: Reminder, urgent: boolean) => {
    const icon = REMINDER_KIND_ICON[reminder.kind] ?? CalendarClock;
    const repeats = reminder.repeat !== ReminderRepeat.ONCE;

    return (
      <Pressable
        key={reminder.id}
        onPress={() => onEdit(reminder)}
        onLongPress={() => setPendingDelete(reminder)}
        accessibilityRole="button"
        accessibilityLabel={`${reminder.title}. ${formatReminderDue(reminder.due_at, language)}`}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
        {/* A rail rather than a filled card: urgent enough to find, quiet enough to read. */}
        {urgent ? <View style={styles.urgentRail} /> : null}

        <View style={[styles.tile, urgent ? styles.tileUrgent : styles.tileNeutral]}>
          <Icon icon={icon} size="sm" color={urgent ? colors.error[600] : colors.grey[600]} />
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {reminder.title}
          </Text>

          <View style={styles.metaRow}>
            <Text style={styles.metaKind}>{translate(language, reminderKindKey(reminder.kind))}</Text>
            {reminder.subject ? (
              <>
                <Text style={styles.metaDot}>·</Text>
                <Text style={styles.metaSubject} numberOfLines={1}>
                  {reminder.subject}
                </Text>
              </>
            ) : null}
          </View>

          {repeats ? (
            <View style={styles.repeatRow}>
              <Icon icon={Repeat} size="xs" color={colors.grey[400]} />
              <Text style={styles.repeatText}>
                {translate(language, reminderRepeatKey(reminder.repeat))}
              </Text>
            </View>
          ) : null}
        </View>

        {/* The date as a pill on the right — the thing being scanned for down the list. */}
        <View style={[styles.duePill, urgent ? styles.duePillUrgent : styles.duePillNeutral]}>
          <Text style={[styles.dueText, urgent && styles.dueTextUrgent]} numberOfLines={1}>
            {formatReminderDue(reminder.due_at, language)}
          </Text>
        </View>
      </Pressable>
    );
  };

  const renderSection = (
    labelKey: string,
    list: readonly Reminder[],
    urgent: boolean
  ) =>
    list.length === 0 ? null : (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>{translate(language, labelKey)}</Text>
          <View style={[styles.countChip, urgent && styles.countChipUrgent]}>
            <Text style={[styles.countText, urgent && styles.countTextUrgent]}>{list.length}</Text>
          </View>
        </View>
        <View style={styles.list}>{list.map((item) => renderCard(item, urgent))}</View>
      </View>
    );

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

      <View style={styles.titleRow}>
        <Text style={styles.title}>{translate(language, 'reminders.title')}</Text>
        <Pressable
          onPress={onCreate}
          accessibilityRole="button"
          accessibilityLabel={translate(language, 'reminders.add')}
          style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
        >
          <Icon icon={Plus} size="sm" color={colors.grey[0]} />
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.list}>
          <SkeletonLoader width="100%" height={84} />
          <SkeletonLoader width="100%" height={84} />
          <SkeletonLoader width="100%" height={84} />
        </View>
      ) : items.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          headline={translate(language, 'reminders.empty.headline')}
          body={translate(language, 'reminders.empty.body')}
          actionLabel={translate(language, 'reminders.add')}
          onAction={onCreate}
        />
      ) : (
        <>
          {/* Orientation before detail: how much needs doing now versus later. */}
          <View style={styles.summary}>
            <View style={styles.summaryStat}>
              <Text style={[styles.summaryValue, dueNow.length > 0 && styles.summaryValueUrgent]}>
                {dueNow.length}
              </Text>
              <Text style={styles.summaryLabel}>{translate(language, 'reminders.stat.due')}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryStat}>
              <Text style={styles.summaryValue}>{upcoming.length}</Text>
              <Text style={styles.summaryLabel}>{translate(language, 'reminders.stat.upcoming')}</Text>
            </View>
          </View>

          {renderSection('reminders.dueNow', dueNow, true)}
          {renderSection('reminders.upcoming', upcoming, false)}

          <Text style={styles.hint}>{translate(language, 'reminders.longPressHint')}</Text>
        </>
      )}

      <ConfirmDeleteModal
        visible={pendingDelete !== null}
        title={translate(language, 'reminders.delete.title')}
        body={translate(language, 'reminders.delete.body', { name: pendingDelete?.title ?? '' })}
        confirmLabel={translate(language, 'reminders.delete.confirm')}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[4], flexGrow: 1 },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1], alignSelf: 'flex-start' },
  backText: { ...typography.scale.titleSm, color: colors.grey[700] },

  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { ...typography.scale.h2, color: colors.grey[900] },
  // The one brand-coloured element on the page — adding a reminder is the primary action.
  addButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[600],
  },
  addButtonPressed: { opacity: 0.85 },

  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[4],
    borderRadius: radius.xl,
    backgroundColor: colors.grey[50],
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
  },
  summaryStat: { flex: 1, alignItems: 'center', gap: spacing[1] },
  summaryDivider: { width: 1, alignSelf: 'stretch', backgroundColor: colors.surface.borderDefault },
  summaryValue: { ...typography.scale.h3, color: colors.grey[900] },
  summaryValueUrgent: { color: colors.error[600] },
  summaryLabel: { ...typography.scale.caption, color: colors.grey[500] },

  section: { gap: spacing[2] },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  sectionLabel: { ...typography.scale.tagMd, color: colors.grey[500] },
  countChip: {
    minWidth: 20,
    paddingHorizontal: spacing[1],
    paddingVertical: 1,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
  },
  countChipUrgent: { backgroundColor: colors.error[50] },
  countText: { ...typography.scale.caption, color: colors.grey[600] },
  countTextUrgent: { color: colors.error[600] },

  list: { gap: spacing[3] },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[4],
    paddingLeft: spacing[4],
    borderRadius: radius.xl,
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    overflow: 'hidden',
    ...shadows.xs,
  },
  cardPressed: { opacity: 0.7 },
  urgentRail: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: colors.error[500],
  },

  tile: { width: 40, height: 40, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  tileNeutral: { backgroundColor: colors.grey[100] },
  tileUrgent: { backgroundColor: colors.error[50] },

  cardBody: { flex: 1, gap: 2, minWidth: 0 },
  cardTitle: { ...typography.scale.titleSm, color: colors.grey[900] },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  metaKind: { ...typography.scale.bodySm, color: colors.grey[600] },
  metaDot: { ...typography.scale.bodySm, color: colors.grey[300] },
  metaSubject: { ...typography.scale.bodySm, color: colors.grey[500], flexShrink: 1 },
  repeatRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[1], marginTop: 2 },
  repeatText: { ...typography.scale.caption, color: colors.grey[400] },

  duePill: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: radius.full,
  },
  duePillNeutral: { backgroundColor: colors.grey[100] },
  duePillUrgent: { backgroundColor: colors.error[50] },
  dueText: { ...typography.scale.caption, color: colors.grey[600] },
  dueTextUrgent: { color: colors.error[700] },

  hint: { ...typography.scale.caption, color: colors.grey[400], textAlign: 'center' },
});
