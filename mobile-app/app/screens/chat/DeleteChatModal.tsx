import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Trash2 } from 'lucide-react-native';

import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { Button } from '../../components/ui/Button/Button';
import { useAppContext } from '../../store/AppContext';
import type { Conversation } from '../../store/ChatStore';
import { translate } from '../../utils/i18n';

interface DeleteChatModalProps {
  /** The conversation to confirm deletion for, or null when hidden. */
  readonly conversation: Conversation | null;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

/**
 * Centred confirmation dialog for deleting a chat. Rendered in-tree (not RN Modal, which escapes
 * the phone frame on web) with a dimmed scrim, fading and scaling in — so a deletion is always a
 * deliberate, focused choice.
 */
export function DeleteChatModal({ conversation, onConfirm, onClose }: DeleteChatModalProps) {
  const { language } = useAppContext();
  const [rendered, setRendered] = useState<Conversation | null>(null);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (conversation) {
      setRendered(conversation);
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
        if (finished) setRendered(null);
      });
    }
  }, [conversation, progress]);

  if (!rendered) return null;
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] });

  return (
    <View style={styles.host} pointerEvents="box-none">
      <Animated.View style={[styles.scrim, { opacity: progress }]} pointerEvents="none" />
      <Pressable
        style={styles.outside}
        onPress={onClose}
        accessibilityLabel={translate(language, 'common.cancel')}
      />
      <Animated.View style={[styles.card, { opacity: progress, transform: [{ scale }] }]}>
        <View style={styles.iconCircle}>
          <Trash2 size={26} color={colors.error[600]} strokeWidth={1.75} />
        </View>
        <Text style={styles.title}>{translate(language, 'chat.delete.title')}</Text>
        <Text style={styles.body}>{translate(language, 'chat.delete.body')}</Text>
        <View style={styles.actions}>
          <Button
            label={translate(language, 'chat.delete.confirm')}
            onPress={onConfirm}
            variant="destructive"
            size="lg"
            fullWidth
          />
          <Pressable
            onPress={onClose}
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
