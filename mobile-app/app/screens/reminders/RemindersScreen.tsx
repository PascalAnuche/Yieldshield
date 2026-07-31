/**
 * Care schedule — the reminders a user has set for medication, vaccination, feeding, watering,
 * treatment, and check-ups.
 *
 * Overdue and today's reminders are separated from the rest: a list sorted purely by date buries
 * the one thing that actually needs doing now among things due next month.
 */

import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CalendarClock, ChevronLeft, Plus } from 'lucide-react-native';

import { ReminderRepeat } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';
import type { Reminder } from '@shared/types/reminder.types';

import { Button } from '../../components/ui/Button/Button';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { SkeletonLoader } from '../../components/ui/SkeletonLoader/SkeletonLoader';
import { ConfirmDeleteModal } from '../../components/features/ConfirmDeleteModal/ConfirmDeleteModal';
import { useReminders } from '../../hooks/useReminders';
import { useAppContext } from '../../store/AppContext';
import { REMINDER_KIND_ICON } from '../../utils/reminderMeta';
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

  const renderCard = (reminder: Reminder, overdue: boolean) => {
    const icon = REMINDER_KIND_ICON[reminder.kind] ?? CalendarClock;
    return (
      <Pressable
        key={reminder.id}
        onPress={() => onEdit(reminder)}
        onLongPress={() => setPendingDelete(reminder)}
        accessibilityRole="button"
        accessibilityLabel={`${reminder.title}. ${formatReminderDue(reminder.due_at, language)}`}
        style={({ pressed }) => [styles.card, overdue && styles.cardOverdue, pressed && styles.cardPressed]}
      >
        <View style={[styles.tile, overdue ? styles.tileDue : styles.tileSoft]}>
          <Icon icon={icon} size="sm" color={overdue ? colors.grey[0] : colors.primary[600]} />
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {reminder.title}
          </Text>
          {reminder.subject ? (
            <Text style={styles.cardSubject} numberOfLines={1}>
              {reminder.subject}
            </Text>
          ) : null}
          <View style={styles.cardMetaRow}>
            <Text style={[styles.cardDueLabel, overdue && styles.cardDueLabelOverdue]}>
              {formatReminderDue(reminder.due_at, language)}
            </Text>
            {reminder.repeat !== ReminderRepeat.ONCE ? (
              <Text style={styles.cardRepeat}>
                · {translate(language, `reminders.repeat.${reminder.repeat}`)}
              </Text>
            ) : null}
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.headerRow}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={translate(language, 'common.back')}
          style={styles.back}
        >
          <Icon icon={ChevronLeft} size="sm" color={colors.grey[700]} />
          <Text style={styles.backText}>{translate(language, 'common.back')}</Text>
        </Pressable>

        <Pressable
          onPress={onCreate}
          accessibilityRole="button"
          accessibilityLabel={translate(language, 'reminders.add')}
          style={styles.addButton}
        >
          <Icon icon={Plus} size="sm" color={colors.grey[0]} />
        </Pressable>
      </View>

      <Text style={styles.title}>{translate(language, 'reminders.title')}</Text>

      {isLoading ? (
        <View style={styles.list}>
          <SkeletonLoader width="100%" height={76} />
          <SkeletonLoader width="100%" height={76} />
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
          {dueNow.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{translate(language, 'reminders.dueNow')}</Text>
              <View style={styles.list}>{dueNow.map((item) => renderCard(item, true))}</View>
            </View>
          ) : null}

          {upcoming.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{translate(language, 'reminders.upcoming')}</Text>
              <View style={styles.list}>{upcoming.map((item) => renderCard(item, false))}</View>
            </View>
          ) : null}

          <Text style={styles.hint}>{translate(language, 'reminders.longPressHint')}</Text>
          <Button
            label={translate(language, 'reminders.add')}
            onPress={onCreate}
            variant="secondary"
            icon={Plus}
            fullWidth
          />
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
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  backText: { ...typography.scale.titleSm, color: colors.grey[700] },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[600],
  },
  title: { ...typography.scale.h2, color: colors.grey[900] },

  section: { gap: spacing[2] },
  sectionLabel: { ...typography.scale.titleSm, color: colors.grey[500] },
  list: { gap: spacing[3] },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.lg,
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    ...shadows.xs,
  },
  cardOverdue: { borderColor: colors.warning[300], backgroundColor: colors.warning[50] },
  cardPressed: { opacity: 0.7 },
  tile: { width: 40, height: 40, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  tileSoft: { backgroundColor: colors.primary[100] },
  tileDue: { backgroundColor: colors.warning[500] },
  cardBody: { flex: 1, gap: spacing[1] },
  cardTitle: { ...typography.scale.titleSm, color: colors.grey[900] },
  cardSubject: { ...typography.scale.bodySm, color: colors.grey[600] },
  cardMetaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  cardDueLabel: { ...typography.scale.bodySm, color: colors.grey[600] },
  cardDueLabelOverdue: { color: colors.warning[700] },
  cardRepeat: { ...typography.scale.caption, color: colors.grey[500] },

  hint: { ...typography.scale.caption, color: colors.grey[400], textAlign: 'center' },
});
