import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronLeft, MessageCircle, MessagesSquare } from 'lucide-react-native';

import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { useAppContext } from '../../store/AppContext';
import { useChatStore, type Conversation } from '../../store/ChatStore';
import { formatRelativeDate } from '../../utils/formatDate';
import { translate } from '../../utils/i18n';

interface ChatHistoryScreenProps {
  readonly onOpen: (conversation: Conversation) => void;
  readonly onBack: () => void;
}

/** Lists past Ask-AI conversations (newest first). Each opens back into the chat thread. */
export default function ChatHistoryScreen({ onOpen, onBack }: ChatHistoryScreenProps) {
  const { language } = useAppContext();
  const { conversations } = useChatStore();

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

      <View style={styles.heading}>
        <Text style={styles.title}>{translate(language, 'chatHistory.title')}</Text>
        <Text style={styles.subtitle}>{translate(language, 'chatHistory.sub')}</Text>
      </View>

      {conversations.length === 0 ? (
        <EmptyState
          icon={MessagesSquare}
          headline={translate(language, 'chatHistory.empty.headline')}
          body={translate(language, 'chatHistory.empty.body')}
          actionLabel={translate(language, 'common.back')}
          onAction={onBack}
        />
      ) : (
        <View style={styles.list}>
          {conversations.map((conversation) => {
            const last = conversation.messages[conversation.messages.length - 1];
            const preview = last?.message ?? '';
            return (
              <Pressable
                key={conversation.id}
                onPress={() => onOpen(conversation)}
                accessibilityRole="button"
                accessibilityLabel={conversation.title}
                style={styles.row}
              >
                <View style={styles.tile}>
                  <Icon icon={MessageCircle} size="md" color={colors.grey[600]} />
                </View>
                <View style={styles.body}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {conversation.title}
                  </Text>
                  <Text style={styles.preview} numberOfLines={1}>
                    {preview}
                  </Text>
                </View>
                <Text style={styles.time}>{formatRelativeDate(conversation.updatedAt, language)}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[4] },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1], alignSelf: 'flex-start' },
  backText: { ...typography.scale.titleSm, color: colors.grey[700] },
  heading: { gap: spacing[1] },
  title: { ...typography.scale.h2, color: colors.grey[900] },
  subtitle: { ...typography.scale.bodyMd, color: colors.grey[500] },

  list: { gap: spacing[3] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[3],
    backgroundColor: colors.surface.backgroundCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    ...shadows.xs,
  },
  tile: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, minWidth: 0, gap: spacing[1] },
  rowTitle: { ...typography.scale.titleMd, color: colors.grey[900] },
  preview: { ...typography.scale.bodySm, color: colors.grey[500] },
  time: { ...typography.scale.caption, color: colors.grey[400] },
});
