import { StyleSheet, Text, View } from 'react-native';
import { Leaf } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '@shared/tokens';

import { Icon } from '../../ui/Icon/Icon';

interface ChatBubbleProps {
  readonly role: 'user' | 'assistant';
  readonly message: string;
}

export function ChatBubble({ role, message }: ChatBubbleProps) {
  const isUser = role === 'user';

  if (isUser) {
    return (
      <View style={styles.userRow}>
        <View style={styles.userBubble} accessible accessibilityLabel={`You: ${message}`}>
          <Text style={styles.userText}>{message}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.assistantRow}>
      <View style={styles.avatar}>
        <Icon icon={Leaf} size="xs" color={colors.grey[0]} />
      </View>
      <View style={styles.assistantBubble} accessible accessibilityLabel={`Assistant: ${message}`}>
        <Text style={styles.assistantText}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: { alignItems: 'flex-end' },
  userBubble: {
    maxWidth: '82%',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[3],
    backgroundColor: colors.primary[600],
    borderRadius: radius.xl,
    borderBottomRightRadius: radius.xs,
  },
  userText: { ...typography.scale.bodyMd, color: colors.grey[0] },

  assistantRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing[2], maxWidth: '88%' },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: radius.md,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  assistantBubble: {
    flexShrink: 1,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[3],
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    borderRadius: radius.xl,
    borderBottomLeftRadius: radius.xs,
  },
  assistantText: { ...typography.scale.bodyMd, color: colors.grey[800] },
});
