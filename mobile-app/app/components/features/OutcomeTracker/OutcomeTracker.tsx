import { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import { Check, CircleCheck, ClipboardCheck, Clock, X, type LucideIcon } from 'lucide-react-native';

import { Language, TreatmentOutcome } from '@shared/constants/ENUMS';
import { colors, radius, spacing, typography } from '@shared/tokens';

import { Button } from '../../ui/Button/Button';
import { Icon } from '../../ui/Icon/Icon';
import { translate } from '../../../utils/i18n';

interface OutcomeInput {
  readonly treatment_outcome?: TreatmentOutcome;
  readonly outcome_note?: string;
}

interface OutcomeTrackerProps {
  readonly language: Language;
  readonly outcome: TreatmentOutcome | null;
  readonly note: string | null;
  /** Persists the outcome; resolves true on success. */
  readonly onSave: (input: OutcomeInput) => Promise<boolean>;
}

const WEB_NO_OUTLINE = (Platform.OS === 'web' ? { outlineStyle: 'none' } : null) as unknown as TextStyle | null;

const OPTIONS: readonly {
  readonly value: TreatmentOutcome;
  readonly key: string;
  readonly icon: LucideIcon;
  readonly color: string;
  readonly tint: string;
}[] = [
  { value: TreatmentOutcome.WORKED, key: 'outcome.worked', icon: Check, color: colors.success[600], tint: colors.success[50] },
  { value: TreatmentOutcome.DID_NOT_WORK, key: 'outcome.didNotWork', icon: X, color: colors.error[600], tint: colors.error[50] },
  { value: TreatmentOutcome.IN_PROGRESS, key: 'outcome.inProgress', icon: Clock, color: colors.warning[600], tint: colors.warning[50] },
];

/** Outcome tracking (spec §7): mark whether the treatment worked and add a note; the feedback
 *  improves detection over time. Available to every user. */
export function OutcomeTracker({ language, outcome, note, onSave }: OutcomeTrackerProps) {
  const [selected, setSelected] = useState<TreatmentOutcome | null>(outcome);
  const [text, setText] = useState(note ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const dirty = useMemo(
    () => selected !== outcome || text.trim() !== (note ?? '').trim(),
    [selected, text, outcome, note]
  );
  const canSave = dirty && (selected !== null || text.trim().length > 0) && !isSaving;

  const save = useCallback(async () => {
    setIsSaving(true);
    setJustSaved(false);
    const ok = await onSave({
      treatment_outcome: selected ?? undefined,
      outcome_note: text.trim() ? text.trim() : undefined,
    });
    setIsSaving(false);
    if (ok) setJustSaved(true);
  }, [onSave, selected, text]);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Icon icon={ClipboardCheck} size="sm" color={colors.grey[700]} />
        </View>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>{translate(language, 'outcome.title')}</Text>
          <Text style={styles.sub}>{translate(language, 'outcome.sub')}</Text>
        </View>
      </View>

      <View style={styles.options}>
        {OPTIONS.map((option) => {
          const active = selected === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => {
                setSelected(active ? null : option.value);
                setJustSaved(false);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={translate(language, option.key)}
              style={[
                styles.option,
                active ? { borderColor: option.color, backgroundColor: option.tint } : styles.optionIdle,
              ]}
            >
              {/* Coloured icon tile — the colour carries the meaning of each outcome. */}
              <View style={[styles.optionIcon, { backgroundColor: active ? option.color : option.tint }]}>
                <Icon icon={option.icon} size="sm" color={active ? colors.grey[0] : option.color} />
              </View>
              <Text style={[styles.optionText, active ? { color: option.color } : styles.optionTextIdle]}>
                {translate(language, option.key)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <TextInput
        value={text}
        onChangeText={(value) => {
          setText(value);
          setJustSaved(false);
        }}
        placeholder={translate(language, 'outcome.notePlaceholder')}
        placeholderTextColor={colors.grey[400]}
        accessibilityLabel={translate(language, 'outcome.notePlaceholder')}
        style={[styles.note, WEB_NO_OUTLINE]}
        multiline
      />

      {justSaved ? (
        <View style={styles.saved}>
          <Icon icon={CircleCheck} size="sm" color={colors.success[600]} />
          <Text style={styles.savedText}>{translate(language, 'outcome.saved')}</Text>
        </View>
      ) : (
        <Button
          label={translate(language, 'outcome.save')}
          onPress={() => void save()}
          variant="primary"
          size="md"
          isLoading={isSaving}
          disabled={!canSave}
          fullWidth
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    backgroundColor: colors.surface.backgroundCard,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing[3] },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.lg,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: { flex: 1, gap: spacing[1] },
  title: { ...typography.scale.titleMd, color: colors.grey[900] },
  sub: { ...typography.scale.bodySm, color: colors.grey[500] },

  options: { flexDirection: 'row', gap: spacing[2] },
  option: {
    flex: 1,
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[2],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  optionIdle: { borderColor: colors.grey[200], backgroundColor: colors.surface.backgroundCard },
  optionIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: { ...typography.scale.tagSm, textAlign: 'center' },
  optionTextIdle: { color: colors.grey[500] },

  note: {
    ...typography.scale.bodyMd,
    color: colors.grey[900],
    minHeight: 72,
    padding: spacing[3],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.grey[200],
    textAlignVertical: 'top',
  },

  saved: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[2], paddingVertical: spacing[2] },
  savedText: { ...typography.scale.buttonMd, color: colors.success[700] },
});
