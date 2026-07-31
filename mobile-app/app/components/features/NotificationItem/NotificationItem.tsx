import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Bell,
  CalendarClock,
  ChevronRight,
  Leaf,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react-native';

import { Language, NotificationType } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';
import type { Notification } from '@shared/types/notification.types';

import { Icon } from '../../ui/Icon/Icon';
import { formatRelativeDate } from '../../../utils/formatDate';
import { translate } from '../../../utils/i18n';

interface NotificationItemProps {
  readonly notification: Notification;
  readonly language?: Language;
  /** Opening the notification. Omit to render a plain, non-interactive card. */
  readonly onPress?: (notification: Notification) => void;
}

export const TYPE_ICON: Record<NotificationType, LucideIcon> = {
  [NotificationType.OUTBREAK_ALERT]: TriangleAlert,
  [NotificationType.VACCINATION_REMINDER]: ShieldCheck,
  [NotificationType.TREATMENT_FOLLOWUP]: RotateCcw,
  [NotificationType.RE_DIAGNOSIS]: RotateCcw,
  [NotificationType.SEASONAL]: Leaf,
  [NotificationType.SYSTEM]: CalendarClock,
};

/** A single notification card. The outbreak type is emphasised with a filled accent tile and a
 *  left border; other types use the soft primary tile. Unread cards carry a dot. */
export function NotificationItem({
  notification,
  language = Language.EN,
  onPress,
}: NotificationItemProps) {
  const isOutbreak = notification.type === NotificationType.OUTBREAK_ALERT;
  const icon = TYPE_ICON[notification.type] ?? Bell;
  // A reminder-generated notification carries its own title; others fall back to the type name.
  const title = notification.title ?? translate(language, `notifications.type.${notification.type}`);
  const unread = !notification.is_read;

  const inner = (
    <>
      <View style={[styles.tile, isOutbreak ? styles.tileAccent : styles.tileSoft]}>
        <Icon icon={icon} size="sm" color={isOutbreak ? colors.grey[0] : colors.primary[600]} />
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          {unread ? <View style={styles.unreadDot} /> : null}
          <Text style={[styles.title, unread && styles.titleUnread]} numberOfLines={1}>
            {title}
          </Text>
        </View>
        <Text style={styles.message} numberOfLines={2}>
          {notification.message}
        </Text>
        <Text style={styles.meta}>{formatRelativeDate(notification.created_at, language)}</Text>
      </View>
      {onPress ? <Icon icon={ChevronRight} size="sm" color={colors.grey[400]} /> : null}
    </>
  );

  const label = `${unread ? 'Unread. ' : ''}${title}. ${notification.message}`;

  if (!onPress) {
    return (
      <View style={[styles.card, isOutbreak && styles.cardAccent]} accessible accessibilityLabel={label}>
        {inner}
      </View>
    );
  }

  return (
    <Pressable
      onPress={() => onPress(notification)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.card,
        isOutbreak && styles.cardAccent,
        pressed && styles.cardPressed,
      ]}
    >
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.lg,
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    ...shadows.xs,
  },
  cardAccent: { borderLeftWidth: 4, borderLeftColor: colors.secondary[500] },
  tile: { width: 40, height: 40, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  tileAccent: { backgroundColor: colors.secondary[500] },
  tileSoft: { backgroundColor: colors.primary[100] },
  // Unread is carried by the dot and the darker title alone. Tinting the card was brand amber on
  // every row while everything was unread, which read as decoration and buried the one that wasn't.
  cardPressed: { opacity: 0.7 },
  body: { flex: 1, gap: spacing[1] },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  unreadDot: { width: 8, height: 8, borderRadius: radius.full, backgroundColor: colors.primary[600] },
  // Read titles sit back a shade so an unread one stands out without needing colour.
  title: { ...typography.scale.titleSm, color: colors.grey[600], flex: 1 },
  titleUnread: { color: colors.grey[900] },
  message: { ...typography.scale.bodySm, color: colors.grey[600] },
  meta: { ...typography.scale.caption, color: colors.grey[400], marginTop: spacing[1] },
});
