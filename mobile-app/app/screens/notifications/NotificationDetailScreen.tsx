/**
 * A single notification, read in full. Opening it marks it read server-side, so the badge clears
 * without a separate action.
 *
 * Where a notification points at a diagnosis, the detail offers a way through to it — a treatment
 * follow-up is only useful next to the diagnosis it followed.
 */

import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bell, ChevronLeft, ChevronRight } from 'lucide-react-native';

import { NotificationType } from '@shared/constants/ENUMS';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';
import type { Notification } from '@shared/types/notification.types';

import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { SkeletonLoader } from '../../components/ui/SkeletonLoader/SkeletonLoader';
import { TYPE_ICON } from '../../components/features/NotificationItem/NotificationItem';
import { notificationService } from '../../services/notification.service';
import { useAppContext } from '../../store/AppContext';
import { formatRelativeDate } from '../../utils/formatDate';
import { translate } from '../../utils/i18n';

interface NotificationDetailScreenProps {
  readonly notificationId: string;
  readonly onBack: () => void;
  readonly onOpenDiagnosis: (diagnosisId: string) => void;
  /** Called once the notification is loaded, so the unread badge can be recalculated. */
  readonly onRead: () => void;
}

export default function NotificationDetailScreen({
  notificationId,
  onBack,
  onOpenDiagnosis,
  onRead,
}: NotificationDetailScreenProps) {
  const { language } = useAppContext();
  const [notification, setNotification] = useState<Notification | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const result = await notificationService.getById(notificationId);
      if (!active) return;
      setIsLoading(false);
      if (result.error) {
        setFailed(true);
        return;
      }
      setNotification(result.data);
      // The GET marks it read, so refresh the badge to match.
      onRead();
    })();
    return () => {
      active = false;
    };
  }, [notificationId, onRead]);

  const typeLabel = notification
    ? translate(language, `notifications.type.${notification.type}`)
    : '';
  const isOutbreak = notification?.type === NotificationType.OUTBREAK_ALERT;
  const icon = notification ? TYPE_ICON[notification.type] ?? Bell : Bell;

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

      {isLoading ? (
        <View style={styles.list}>
          <SkeletonLoader width="60%" height={28} />
          <SkeletonLoader width="100%" height={120} />
        </View>
      ) : failed || !notification ? (
        <Text style={styles.failed}>{translate(language, 'notifications.detail.missing')}</Text>
      ) : (
        <>
          <View style={styles.header}>
            <View style={[styles.tile, isOutbreak ? styles.tileAccent : styles.tileSoft]}>
              <Icon icon={icon} size="md" color={isOutbreak ? colors.grey[0] : colors.primary[600]} />
            </View>
            <View style={styles.headerCopy}>
              <Text style={styles.typeLabel}>{typeLabel}</Text>
              <Text style={styles.time}>{formatRelativeDate(notification.created_at, language)}</Text>
            </View>
          </View>

          <Text style={styles.title}>{notification.title ?? typeLabel}</Text>
          <Text style={styles.message}>{notification.message}</Text>

          {notification.body ? (
            <View style={styles.bodyCard}>
              <Text style={styles.bodyText}>{notification.body}</Text>
            </View>
          ) : null}

          {notification.diagnosis_id ? (
            <Pressable
              onPress={() => onOpenDiagnosis(notification.diagnosis_id as string)}
              accessibilityRole="button"
              style={styles.link}
            >
              <Text style={styles.linkText}>{translate(language, 'notifications.detail.viewDiagnosis')}</Text>
              <Icon icon={ChevronRight} size="sm" color={colors.primary[600]} />
            </Pressable>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[4] },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1], alignSelf: 'flex-start' },
  backText: { ...typography.scale.titleSm, color: colors.grey[700] },
  list: { gap: spacing[3] },
  failed: { ...typography.scale.bodyMd, color: colors.grey[600] },

  header: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  tile: { width: 48, height: 48, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  tileAccent: { backgroundColor: colors.secondary[500] },
  tileSoft: { backgroundColor: colors.primary[100] },
  headerCopy: { gap: spacing[1] },
  typeLabel: { ...typography.scale.titleSm, color: colors.grey[700] },
  time: { ...typography.scale.caption, color: colors.grey[500] },

  title: { ...typography.scale.h3, color: colors.grey[900] },
  message: { ...typography.scale.bodyLg, color: colors.grey[700] },

  bodyCard: {
    padding: spacing[4],
    borderRadius: radius.lg,
    backgroundColor: colors.grey[50],
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    ...shadows.xs,
  },
  bodyText: { ...typography.scale.bodyMd, color: colors.grey[700], lineHeight: 22 },

  link: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  linkText: { ...typography.scale.titleSm, color: colors.primary[600] },
});
