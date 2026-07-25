import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MessageCircle, MessagesSquare, Plus } from 'lucide-react-native';

import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { useAppContext } from '../../store/AppContext';
import { useChatStore, type Conversation } from '../../store/ChatStore';
import { formatRelativeDate } from '../../utils/formatDate';
import { translate } from '../../utils/i18n';
import { DeleteChatSheet } from './DeleteChatSheet';

interface ChatHistoryScreenProps {
  readonly onOpen: (conversation: Conversation) => void;
  readonly onNewChat: () => void;
}

/** The Ask-AI landing: past conversations (newest first) with a button to start a new chat. */
export default function ChatHistoryScreen({ onOpen, onNewChat }: ChatHistoryScreenProps) {
  const { language } = useAppContext();
  const { conversations, deleteConversation } = useChatStore();
  const [pendingDelete, setPendingDelete] = useState<Conversation | null>(null);

  return (
    <View style={styles.root}>
      <Screen contentStyle={styles.content}>
      <View style={styles.topBar}>
        <View style={styles.headingText}>
          <Text style={styles.title}>{translate(language, 'chat.title')}</Text>
          <Text style={styles.subtitle}>{translate(language, 'chatHistory.sub')}</Text>
        </View>
        <Pressable
          onPress={onNewChat}
          accessibilityRole="button"
          accessibilityLabel={translate(language, 'chat.newChat')}
          style={styles.newButton}
        >
          <Icon icon={Plus} size="md" color={colors.grey[0]} />
        </Pressable>
      </View>

      {conversations.length === 0 ? (
        <EmptyState
          icon={MessagesSquare}
          headline={translate(language, 'chatHistory.empty.headline')}
          body={translate(language, 'chatHistory.empty.body')}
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
                onLongPress={() => setPendingDelete(conversation)}
                delayLongPress={350}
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

      <DeleteChatSheet
        conversation={pendingDelete}
        onConfirm={() => {
          if (pendingDelete) deleteConversation(pendingDelete.id);
          setPendingDelete(null);
        }}
        onClose={() => setPendingDelete(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  // flexGrow lets the content fill the screen so the empty state centres in the space below
  // the header; with a list it grows to the content height and scrolls as normal.
  content: { gap: spacing[4], flexGrow: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing[3] },
  headingText: { flex: 1, gap: spacing[1] },
  title: { ...typography.scale.h2, color: colors.grey[900] },
  subtitle: { ...typography.scale.bodyMd, color: colors.grey[500] },
  newButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.amberCard,
  },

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
