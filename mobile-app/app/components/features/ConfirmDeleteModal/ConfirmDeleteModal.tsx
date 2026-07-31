/**
 * Centred confirmation dialog for a destructive action.
 *
 * Rendered in-tree rather than with RN's Modal, which escapes the phone frame on web. The scrim
 * dims and the card fades and scales in, so a deletion always reads as a deliberate, focused
 * choice rather than something that happened by accident.
 *
 * Extracted from the chat delete dialog so every "are you sure" in the app looks and behaves the
 * same — the copy differs, the interaction does not.
 */

import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Trash2 } from 'lucide-react-native';

import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { Button } from '../../ui/Button/Button';
import { useAppContext } from '../../../store/AppContext';
import { translate } from '../../../utils/i18n';

interface ConfirmDeleteModalProps {
  /** Shown while true; the exit animation runs when it flips back to false. */
  readonly visible: boolean;
  readonly title: string;
  readonly body: string;
  readonly confirmLabel: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

export function ConfirmDeleteModal({
  visible,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDeleteModalProps) {
  const { language } = useAppContext();
  // Kept mounted through the exit animation, so the card doesn't vanish instantly on cancel.
  const [rendered, setRendered] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setRendered(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: 160,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setRendered(false);
      });
    }
  }, [visible, progress]);

  if (!rendered) return null;
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] });

  return (
    <View style={styles.host} pointerEvents="box-none">
      <Animated.View style={[styles.scrim, { opacity: progress }]} pointerEvents="none" />
      <Pressable
        style={styles.outside}
        onPress={onCancel}
        accessibilityLabel={translate(language, 'common.cancel')}
      />
      <Animated.View style={[styles.card, { opacity: progress, transform: [{ scale }] }]}>
        <View style={styles.iconCircle}>
          <Trash2 size={26} color={colors.error[600]} strokeWidth={1.75} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
        <View style={styles.actions}>
          <Button label={confirmLabel} onPress={onConfirm} variant="destructive" size="lg" fullWidth />
          <Pressable
            onPress={onCancel}
            accessibilityRole="button"
            accessibilityLabel={translate(language, 'common.cancel')}
            hitSlop={8}
            style={styles.cancel}
          >
            <Text style={styles.cancelText}>{translate(language, 'common.cancel')}</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', padding: spacing[6] },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(17,17,17,0.45)' },
  outside: { ...StyleSheet.absoluteFillObject },
  card: {
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    gap: spacing[3],
    backgroundColor: colors.surface.backgroundCard,
    borderRadius: radius['2xl'],
    paddingHorizontal: spacing[5],
    paddingTop: spacing[5],
    paddingBottom: spacing[5],
    ...shadows.xl,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.error[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...typography.scale.h4, color: colors.grey[900], textAlign: 'center' },
  body: { ...typography.scale.bodyMd, color: colors.grey[500], textAlign: 'center' },
  actions: { alignSelf: 'stretch', gap: spacing[1], marginTop: spacing[2] },
  cancel: { paddingVertical: spacing[3], alignItems: 'center' },
  cancelText: { ...typography.scale.buttonMd, color: colors.grey[500] },
});
