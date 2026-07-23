import { StyleSheet, Text, View } from 'react-native';
import {
  Bell,
  CalendarClock,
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
}

export const TYPE_ICON: Record<NotificationType, LucideIcon> = {
  [NotificationType.OUTBREAK_ALERT]: TriangleAlert,
  [NotificationType.VACCINATION_REMINDER]: ShieldCheck,
  [NotificationType.TREATMENT_FOLLOWUP]: RotateCcw,
  [NotificationType.RE_DIAGNOSIS]: RotateCcw,
  [NotificationType.SEASONAL]: Leaf,
  [NotificationType.SYSTEM]: CalendarClock,
};

/** A single alert card. The outbreak type is emphasised with a filled accent tile and a left
 *  border; other types use the soft primary tile. */
export function NotificationItem({ notification, language = Language.EN }: NotificationItemProps) {
  const isOutbreak = notification.type === NotificationType.OUTBREAK_ALERT;
  const icon = TYPE_ICON[notification.type] ?? Bell;
  const title = translate(language, `alerts.type.${notification.type}`);

  return (
    <View
      style={[styles.card, isOutbreak && styles.cardAccent]}
      accessible
      accessibilityLabel={`${title}. ${notification.message}`}
    >
      <View style={[styles.tile, isOutbreak ? styles.tileAccent : styles.tileSoft]}>
        <Icon icon={icon} size="sm" color={isOutbreak ? colors.grey[0] : colors.primary[600]} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{notification.message}</Text>
        <Text style={styles.meta}>{formatRelativeDate(notification.created_at, language)}</Text>
      </View>
    </View>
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
  body: { flex: 1, gap: spacing[1] },
  title: { ...typography.scale.titleSm, color: colors.grey[900] },
  message: { ...typography.scale.bodySm, color: colors.grey[600] },
  meta: { ...typography.scale.caption, color: colors.grey[400], marginTop: spacing[1] },
});
