import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextStyle,
} from 'react-native';
import { History, Send } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '@shared/tokens';

import { ChatBubble } from '../../components/features/ChatBubble/ChatBubble';
import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { Spinner } from '../../components/ui/Spinner/Spinner';
import { useChat } from '../../hooks/useChat';
import { useAppContext } from '../../store/AppContext';
import { translate, translateError } from '../../utils/i18n';

interface ChatScreenProps {
  readonly diagnosisId?: string;
  readonly onOpenHistory: () => void;
}

// react-native-web draws a default focus outline *inside* the field; we show focus on the pill's
// border instead, so suppress it. (outlineStyle isn't part of RN's TextStyle types.)
const WEB_NO_OUTLINE = (Platform.OS === 'web'
  ? { outlineStyle: 'none' }
  : null) as unknown as TextStyle | null;

export default function ChatScreen({ diagnosisId, onOpenHistory }: ChatScreenProps) {
  const { language } = useAppContext();
  const { turns, isSending, error, send } = useChat(diagnosisId);
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  // iOS doesn't resize the app for the keyboard, so lift the composer by the keyboard height —
  // minus the space already below it (safe-area inset + padding), so it sits snug against the
  // keyboard with no gap. (Android resizes its own window, so no manual lift is needed there.)
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [bottomInset, setBottomInset] = useState(0);
  const composerRef = useRef<View>(null);
  const keyboardHeightRef = useRef(0);

  // Measure how much empty space sits below the composer at rest — only while un-lifted, so the
  // padding we add doesn't feed back into the measurement.
  const measureBottomInset = useCallback(() => {
    if (Platform.OS !== 'ios' || keyboardHeightRef.current > 0) return;
    composerRef.current?.measureInWindow((_x, y, _w, h) => {
      setBottomInset(Math.max(0, Dimensions.get('window').height - (y + h)));
    });
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'ios') return undefined;
    const show = Keyboard.addListener('keyboardWillShow', (e) => {
      keyboardHeightRef.current = e.endCoordinates?.height ?? 0;
      setKeyboardHeight(keyboardHeightRef.current);
    });
    const hide = Keyboard.addListener('keyboardWillHide', () => {
      keyboardHeightRef.current = 0;
      setKeyboardHeight(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const lift = Platform.OS === 'ios' ? Math.max(keyboardHeight - bottomInset, 0) : 0;

  const sendMessage = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || isSending) return;
      setDraft('');
      await send(message);
    },
    [send, isSending]
  );

  const quickKeys = ['chat.q1', 'chat.q2'];

  return (
    <Screen scroll={false} contentStyle={styles.content}>
      <View style={[styles.flex, { paddingBottom: lift }]}>
        <View style={styles.heading}>
          <View style={styles.headingText}>
            <Text style={styles.title}>{translate(language, 'chat.title')}</Text>
            <Text style={styles.subtitle}>{translate(language, 'chat.sub')}</Text>
          </View>
          <Pressable
            onPress={onOpenHistory}
            accessibilityRole="button"
            accessibilityLabel={translate(language, 'chatHistory.title')}
            style={styles.historyButton}
          >
            <Icon icon={History} size="sm" color={colors.grey[700]} />
          </Pressable>
        </View>

        <ScrollView
          style={styles.threadScroll}
          contentContainerStyle={styles.thread}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <ChatBubble role="assistant" message={translate(language, 'chat.welcome')} />
          {turns.map((turn) => (
            <ChatBubble key={turn.id} role={turn.role} message={turn.message} />
          ))}
          {isSending ? (
            <View style={styles.typing}>
              <Spinner accessibilityLabel={translate(language, 'chat.typing')} />
            </View>
          ) : null}
          {error ? <Text style={styles.error}>{translateError(language, error.code)}</Text> : null}
        </ScrollView>

        <View ref={composerRef} style={styles.composerWrap} onLayout={measureBottomInset}>
          {turns.length === 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickRow}
              keyboardShouldPersistTaps="handled"
            >
              {quickKeys.map((key) => {
                const label = translate(language, key);
                return (
                  <Pressable
                    key={key}
                    onPress={() => sendMessage(label)}
                    accessibilityRole="button"
                    accessibilityLabel={label}
                    style={styles.quickChip}
                  >
                    <Text style={styles.quickText}>{label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          <View style={[styles.composer, focused && styles.composerFocused]}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder={translate(language, 'chat.placeholder')}
              placeholderTextColor={colors.grey[400]}
              accessibilityLabel={translate(language, 'chat.placeholder')}
              style={[styles.input, WEB_NO_OUTLINE]}
              multiline
              blurOnSubmit={false}
              returnKeyType="default"
            />
            <Pressable
              onPress={() => sendMessage(draft)}
              accessibilityRole="button"
              accessibilityLabel={translate(language, 'common.send')}
              disabled={isSending}
              style={styles.sendButton}
            >
              <Icon icon={Send} size="sm" color={colors.grey[0]} />
            </Pressable>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, paddingBottom: spacing[3] },
  flex: { flex: 1, gap: spacing[3] },
  heading: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing[3] },
  headingText: { flex: 1, gap: spacing[1] },
  historyButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...typography.scale.h2, color: colors.grey[900] },
  subtitle: { ...typography.scale.bodySm, color: colors.grey[500] },

  threadScroll: { flex: 1 },
  thread: { gap: spacing[3], paddingVertical: spacing[2] },
  typing: { alignSelf: 'flex-start', paddingLeft: spacing[2] },
  error: { ...typography.scale.bodyMd, color: colors.error[600] },

  composerWrap: { gap: spacing[2] },
  quickRow: { gap: spacing[2] },
  quickChip: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radius.full,
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
  },
  quickText: { ...typography.scale.buttonSm, color: colors.grey[500] },

  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: spacing[1],
    paddingLeft: spacing[4],
    paddingRight: spacing[1],
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    borderRadius: radius.full,
  },
  // Focus is shown on the pill's own border, not an outline inside the field.
  composerFocused: { borderColor: colors.primary[600] },
  // Fixed height — the pill never grows; extra lines scroll inside the field.
  input: {
    flex: 1,
    ...typography.scale.bodyMd,
    color: colors.grey[900],
    height: 40,
    paddingVertical: spacing[2],
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
});
