import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BellOff, ChevronLeft } from 'lucide-react-native';

import { colors, spacing, typography } from '@shared/tokens';

import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { SkeletonLoader } from '../../components/ui/SkeletonLoader/SkeletonLoader';
import { NotificationItem } from '../../components/features/NotificationItem/NotificationItem';
import { useNotifications } from '../../hooks/useNotifications';
import { useAppContext } from '../../store/AppContext';
import { translate } from '../../utils/i18n';

interface NotificationsScreenProps {
  readonly onBack: () => void;
  readonly onOpen: (notificationId: string) => void;
}

export default function NotificationsScreen({ onBack, onOpen }: NotificationsScreenProps) {
  const { language } = useAppContext();
  const { items, isLoading, refresh } = useNotifications();

  useEffect(() => {
    void refresh();
  }, [refresh]);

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

      <Text style={styles.title}>{translate(language, 'notifications.title')}</Text>

      {isLoading ? (
        <View style={styles.list}>
          <SkeletonLoader width="100%" height={84} />
          <SkeletonLoader width="100%" height={84} />
          <SkeletonLoader width="100%" height={84} />
        </View>
      ) : items.length === 0 ? (
        <EmptyState
          icon={BellOff}
          headline={translate(language, 'notifications.empty.headline')}
          body={translate(language, 'notifications.empty.body')}
          actionLabel={translate(language, 'common.refresh')}
          onAction={() => void refresh()}
        />
      ) : (
        <View style={styles.list}>
          {items.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              language={language}
              onPress={() => onOpen(notification.id)}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // flexGrow lets the content fill the screen so the empty state centres in the available space.
  content: { gap: spacing[4], flexGrow: 1 },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1], alignSelf: 'flex-start' },
  backText: { ...typography.scale.titleSm, color: colors.grey[700] },
  title: { ...typography.scale.h2, color: colors.grey[900] },
  list: { gap: spacing[3] },
});
