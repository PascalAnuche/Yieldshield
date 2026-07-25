import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Trash2 } from 'lucide-react-native';

import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { Button } from '../../components/ui/Button/Button';
import { useAppContext } from '../../store/AppContext';
import type { Conversation } from '../../store/ChatStore';
import { translate } from '../../utils/i18n';

interface DeleteChatSheetProps {
  /** The conversation to confirm deletion for, or null when hidden. */
  readonly conversation: Conversation | null;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

// Larger than the sheet so it starts fully offscreen.
const SLIDE_DISTANCE = 600;

/**
 * Slide-up confirmation for deleting a chat. Rendered in-tree (not RN Modal, which escapes the
 * phone frame on web) with a dimmed scrim, so an accidental long-press never deletes without a
 * clear, deliberate confirm.
 */
export function DeleteChatSheet({ conversation, onConfirm, onClose }: DeleteChatSheetProps) {
  const { language } = useAppContext();
  const [rendered, setRendered] = useState<Conversation | null>(null);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (conversation) {
      setRendered(conversation);
      Animated.timing(progress, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setRendered(null);
      });
    }
  }, [conversation, progress]);

  if (!rendered) return null;
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [SLIDE_DISTANCE, 0] });

  return (
    <View style={styles.host} pointerEvents="box-none">
      <Animated.View style={[styles.scrim, { opacity: progress }]} pointerEvents="none" />
      <Pressable
        style={styles.outside}
        onPress={onClose}
        accessibilityLabel={translate(language, 'common.cancel')}
      />
      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
        <View style={styles.handle} />
        <View style={styles.iconCircle}>
          <Trash2 size={26} color={colors.error[600]} strokeWidth={1.75} />
        </View>
        <Text style={styles.prompt}>{translate(language, 'chat.delete.title')}</Text>
        <Text style={styles.chatTitle} numberOfLines={2}>
          {rendered.title}
        </Text>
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
  host: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(17,17,17,0.38)' },
  outside: { ...StyleSheet.absoluteFillObject },
  sheet: {
    alignItems: 'center',
    gap: spacing[3],
    backgroundColor: colors.surface.backgroundCard,
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    paddingHorizontal: spacing[5],
    paddingTop: spacing[3],
    paddingBottom: spacing[8],
    ...shadows.xl,
  },
  handle: { width: 40, height: 4, borderRadius: radius.full, backgroundColor: colors.grey[200] },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.error[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing[2],
  },
  prompt: { ...typography.scale.bodyMd, color: colors.grey[500], textAlign: 'center' },
  chatTitle: { ...typography.scale.h4, color: colors.grey[900], textAlign: 'center' },
  body: { ...typography.scale.bodyMd, color: colors.grey[500], textAlign: 'center', maxWidth: 300 },
  actions: { alignSelf: 'stretch', gap: spacing[1], marginTop: spacing[2] },
  cancel: { paddingVertical: spacing[3], alignItems: 'center' },
  cancelText: { ...typography.scale.buttonMd, color: colors.grey[500] },
});
