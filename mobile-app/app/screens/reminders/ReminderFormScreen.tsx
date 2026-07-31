/**
 * Create or edit a reminder.
 *
 * Date entry avoids a native picker: the common cases are "in a few days" or "next week", so
 * quick offsets do the work and a plain date field covers everything else. That keeps the form
 * usable in Expo Go and on web, where a native picker would not render.
 */

import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';

import { ReminderKind, ReminderRepeat } from '@shared/constants/ENUMS';
import { colors, radius, spacing, typography } from '@shared/tokens';
import type { Reminder } from '@shared/types/reminder.types';

import { Button } from '../../components/ui/Button/Button';
import { Icon } from '../../components/ui/Icon/Icon';
import { Input } from '../../components/ui/Input/Input';
import { Screen } from '../../components/ui/Screen/Screen';
import { useReminders } from '../../hooks/useReminders';
import { useAppContext } from '../../store/AppContext';
import {
  REMINDER_KIND_ICON,
  REMINDER_KINDS,
  REMINDER_REPEATS,
  reminderKindKey,
  reminderRepeatKey,
} from '../../utils/reminderMeta';
import { translate, translateError } from '../../utils/i18n';

interface ReminderFormScreenProps {
  /** The reminder being edited, or null to create a new one. */
  readonly reminder: Reminder | null;
  readonly onBack: () => void;
  readonly onSaved: () => void;
}

/** Quick offsets in days — the shapes a care schedule actually takes. */
const QUICK_OFFSETS: readonly { readonly days: number; readonly key: string }[] = [
  { days: 0, key: 'reminders.form.today' },
  { days: 1, key: 'reminders.form.tomorrow' },
  { days: 3, key: 'reminders.form.in3Days' },
  { days: 7, key: 'reminders.form.inWeek' },
];

/** `YYYY-MM-DD` for a date input, in local time so "today" means the user's today. */
function toDateInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export default function ReminderFormScreen({ reminder, onBack, onSaved }: ReminderFormScreenProps) {
  const { language } = useAppContext();
  const { create, update, error } = useReminders();
  const isEdit = reminder !== null;

  const [title, setTitle] = useState(reminder?.title ?? '');
  const [subject, setSubject] = useState(reminder?.subject ?? '');
  const [notes, setNotes] = useState(reminder?.notes ?? '');
  const [kind, setKind] = useState<ReminderKind>(reminder?.kind ?? ReminderKind.MEDICATION);
  const [repeat, setRepeat] = useState<ReminderRepeat>(reminder?.repeat ?? ReminderRepeat.ONCE);
  const [dueDate, setDueDate] = useState(
    toDateInput(reminder ? new Date(reminder.due_at) : new Date())
  );
  // 24-hour clock: unambiguous, and it sidesteps AM/PM wording in four languages.
  const [dueTime, setDueTime] = useState(() => {
    const base = reminder ? new Date(reminder.due_at) : new Date();
    return `${String(base.getHours()).padStart(2, '0')}:${String(base.getMinutes()).padStart(2, '0')}`;
  });
  const [isSaving, setIsSaving] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const dueAtIso = useMemo(() => {
    const [year, month, day] = dueDate.split('-').map(Number);
    const [hour, minute] = dueTime.split(':').map(Number);
    if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(minute)) return null;
    const date = new Date(year, month - 1, day, hour, minute, 0, 0);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }, [dueDate, dueTime]);

  const applyOffset = useCallback((days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    setDueDate(toDateInput(date));
  }, []);

  const handleSave = useCallback(async () => {
    setLocalError(null);

    if (!title.trim()) {
      setLocalError(translate(language, 'reminders.form.titleRequired'));
      return;
    }
    if (!dueAtIso) {
      setLocalError(translate(language, 'reminders.form.dateInvalid'));
      return;
    }

    setIsSaving(true);
    const payload = {
      title: title.trim(),
      subject: subject.trim() || undefined,
      notes: notes.trim() || undefined,
      kind,
      repeat,
      due_at: dueAtIso,
    };

    const saved = isEdit
      ? await update(reminder.id, payload)
      : await create({ ...payload, repeat });
    setIsSaving(false);

    if (saved) onSaved();
  }, [title, subject, notes, kind, repeat, dueAtIso, isEdit, reminder, create, update, language, onSaved]);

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

      <Text style={styles.title}>
        {translate(language, isEdit ? 'reminders.form.editTitle' : 'reminders.form.newTitle')}
      </Text>

      <Input
        label={translate(language, 'reminders.form.name')}
        value={title}
        onChangeText={setTitle}
        placeholder={translate(language, 'reminders.form.namePlaceholder')}
      />

      <Input
        label={translate(language, 'reminders.form.subject')}
        value={subject}
        onChangeText={setSubject}
        placeholder={translate(language, 'reminders.form.subjectPlaceholder')}
      />

      {/* Kind — a grid of tiles rather than a dropdown, so the choice is one tap and readable. */}
      <View style={styles.field}>
        <Text style={styles.label}>{translate(language, 'reminders.form.kind')}</Text>
        <View style={styles.kindGrid}>
          {REMINDER_KINDS.map((option) => {
            const active = option === kind;
            const icon = REMINDER_KIND_ICON[option];
            return (
              <Pressable
                key={option}
                onPress={() => setKind(option)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                accessibilityLabel={translate(language, reminderKindKey(option))}
                style={[styles.kindTile, active && styles.kindTileActive]}
              >
                <Icon icon={icon} size="sm" color={active ? colors.primary[600] : colors.grey[500]} />
                <Text style={[styles.kindLabel, active && styles.kindLabelActive]} numberOfLines={1}>
                  {translate(language, reminderKindKey(option))}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* When */}
      <View style={styles.field}>
        <Text style={styles.label}>{translate(language, 'reminders.form.when')}</Text>
        <View style={styles.quickRow}>
          {QUICK_OFFSETS.map((offset) => (
            <Pressable
              key={offset.key}
              onPress={() => applyOffset(offset.days)}
              accessibilityRole="button"
              style={styles.quickChip}
            >
              <Text style={styles.quickChipText}>{translate(language, offset.key)}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            <Input label={translate(language, 'reminders.form.date')} value={dueDate} onChangeText={setDueDate} placeholder="YYYY-MM-DD" />
          </View>
          <View style={styles.timeField}>
            <Input label={translate(language, 'reminders.form.time')} value={dueTime} onChangeText={setDueTime} placeholder="HH:MM" />
          </View>
        </View>
      </View>

      {/* Repeat */}
      <View style={styles.field}>
        <Text style={styles.label}>{translate(language, 'reminders.form.repeat')}</Text>
        <View style={styles.repeatRow}>
          {REMINDER_REPEATS.map((option) => {
            const active = option === repeat;
            return (
              <Pressable
                key={option}
                onPress={() => setRepeat(option)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                style={[styles.repeatChip, active && styles.repeatChipActive]}
              >
                <Text style={[styles.repeatText, active && styles.repeatTextActive]}>
                  {translate(language, reminderRepeatKey(option))}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Input
        label={translate(language, 'reminders.form.notes')}
        value={notes}
        onChangeText={setNotes}
        placeholder={translate(language, 'reminders.form.notesPlaceholder')}
        multiline
      />

      {localError ? <Text style={styles.error}>{localError}</Text> : null}
      {error ? <Text style={styles.error}>{translateError(language, error.code)}</Text> : null}

      <Button
        label={translate(language, isEdit ? 'common.save' : 'reminders.form.create')}
        onPress={() => void handleSave()}
        variant="primary"
        fullWidth
        isLoading={isSaving}
        disabled={isSaving}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[4] },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1], alignSelf: 'flex-start' },
  backText: { ...typography.scale.titleSm, color: colors.grey[700] },
  title: { ...typography.scale.h2, color: colors.grey[900] },

  field: { gap: spacing[2] },
  label: { ...typography.scale.titleSm, color: colors.grey[700] },

  kindGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  kindTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.grey[0],
  },
  // Selected keeps the white surface; the brand colour marks the choice, not a fill.
  kindTileActive: { borderColor: colors.primary[600], borderWidth: 2 },
  kindLabel: { ...typography.scale.bodySm, color: colors.grey[600] },
  kindLabelActive: { color: colors.grey[900] },

  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  quickChip: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[3],
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
  },
  quickChipText: { ...typography.scale.bodySm, color: colors.grey[700] },

  dateRow: { flexDirection: 'row', gap: spacing[3] },
  dateField: { flex: 3 },
  timeField: { flex: 2 },

  repeatRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  repeatChip: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.grey[0],
  },
  repeatChipActive: { borderColor: colors.primary[600], borderWidth: 2 },
  repeatText: { ...typography.scale.bodySm, color: colors.grey[600] },
  repeatTextActive: { color: colors.grey[900] },

  error: { ...typography.scale.bodySm, color: colors.error[600] },
});
