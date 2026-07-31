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
import {
  ChevronLeft,
  Leaf,
  Send,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Wheat,
  type LucideIcon,
} from 'lucide-react-native';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Rect, Stop } from 'react-native-svg';

import { ApiErrorCode } from '@shared/constants/ERROR_CODES';
import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { ChatBubble } from '../../components/features/ChatBubble/ChatBubble';
import { Icon } from '../../components/ui/Icon/Icon';
import { Screen } from '../../components/ui/Screen/Screen';
import { Spinner } from '../../components/ui/Spinner/Spinner';
import { useChat } from '../../hooks/useChat';
import { useAppContext } from '../../store/AppContext';
import { translate, translateError } from '../../utils/i18n';

interface ChatScreenProps {
  readonly conversationId: string;
  readonly diagnosisId?: string;
  readonly onBack: () => void;
  readonly onUpgrade: () => void;
}

// react-native-web draws a default focus outline *inside* the field; we show focus on the pill's
// border instead, so suppress it. (outlineStyle isn't part of RN's TextStyle types.)
const WEB_NO_OUTLINE = (Platform.OS === 'web'
  ? { outlineStyle: 'none' }
  : null) as unknown as TextStyle | null;

// Starter topics shown on the empty screen; tapping one sends it as the first question.
const SUGGESTIONS: readonly { readonly key: string; readonly icon: LucideIcon; readonly color: string }[] = [
  { key: 'chat.suggest.diagnose', icon: Leaf, color: colors.primary[600] },
  { key: 'chat.suggest.treatment', icon: ShieldCheck, color: colors.success[600] },
  { key: 'chat.suggest.feeding', icon: Wheat, color: colors.secondary[600] },
  { key: 'chat.suggest.outbreak', icon: TriangleAlert, color: colors.error[600] },
];

/** Brand gradient glyph for the assistant — an amber→green square with a sparkle. */
function AssistantGlyph() {
  return (
    <View style={styles.glyph}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgLinearGradient id="assistantGlyph" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.primary[400]} />
            <Stop offset="0.55" stopColor={colors.warning[500]} />
            <Stop offset="1" stopColor={colors.success[500]} />
          </SvgLinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#assistantGlyph)" />
      </Svg>
      {/* Absolutely positioned so it paints over the gradient SVG on web too (not just native). */}
      <View style={styles.glyphIcon}>
        <Sparkles size={34} color={colors.grey[0]} strokeWidth={1.75} />
      </View>
    </View>
  );
}

export default function ChatScreen({ conversationId, diagnosisId, onBack, onUpgrade }: ChatScreenProps) {
  const { language } = useAppContext();
  const { turns, isSending, error, send } = useChat(conversationId, diagnosisId ?? null);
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
  const isEmpty = turns.length === 0;

  const sendMessage = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || isSending) return;
      setDraft('');
      await send(message);
    },
    [send, isSending]
  );

  return (
    <Screen scroll={false} contentStyle={styles.content}>
      <View style={[styles.flex, { paddingBottom: lift }]}>
        {/* Top bar — back to the chat list, assistant name. */}
        <View style={styles.topBar}>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={translate(language, 'common.back')}
            style={styles.iconButton}
          >
            <Icon icon={ChevronLeft} size="sm" color={colors.grey[700]} />
          </Pressable>
          <Text style={styles.topTitle}>{translate(language, 'chat.title')}</Text>
        </View>

        {isEmpty ? (
          <Pressable style={styles.hero} onPress={() => Keyboard.dismiss()} accessible={false}>
            <AssistantGlyph />
            <Text style={styles.heroText}>{translate(language, 'chat.hero')}</Text>
          </Pressable>
        ) : (
          <ScrollView
            style={styles.threadScroll}
            contentContainerStyle={styles.thread}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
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
            {error ? (
              <View style={styles.errorBlock}>
                <Text style={styles.error}>{translateError(language, error.code)}</Text>
                {/* A spent allowance has a way forward, so offer it rather than just reporting it. */}
                {error.code === ApiErrorCode.CHAT_LIMIT_REACHED ? (
                  <Pressable onPress={onUpgrade} accessibilityRole="button">
                    <Text style={styles.errorAction}>{translate(language, 'profile.upgrade')}</Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </ScrollView>
        )}

        <View ref={composerRef} style={styles.composerWrap} onLayout={measureBottomInset}>
          {isEmpty ? (
            <View style={styles.suggestions}>
              {SUGGESTIONS.map(({ key, icon, color }) => {
                const label = translate(language, key);
                return (
                  <Pressable
                    key={key}
                    onPress={() => sendMessage(label)}
                    accessibilityRole="button"
                    accessibilityLabel={label}
                    style={styles.suggestChip}
                  >
                    <Icon icon={icon} size="xs" color={color} />
                    <Text style={styles.suggestText}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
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

  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  topTitle: { ...typography.scale.titleMd, color: colors.grey[900] },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Empty-state hero — centred glyph + greeting.
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing[5] },
  glyph: {
    width: 76,
    height: 76,
    borderRadius: radius['2xl'],
    overflow: 'hidden',
    ...shadows.amberCard,
  },
  glyphIcon: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  heroText: { ...typography.scale.h3, color: colors.grey[900], textAlign: 'center', maxWidth: 280 },

  threadScroll: { flex: 1 },
  thread: { gap: spacing[3], paddingVertical: spacing[2] },
  typing: { alignSelf: 'flex-start', paddingLeft: spacing[2] },
  errorBlock: { gap: spacing[1] },
  error: { ...typography.scale.bodyMd, color: colors.error[600] },
  errorAction: { ...typography.scale.titleSm, color: colors.primary[600] },

  composerWrap: { gap: spacing[3] },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing[2],
  },
  suggestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radius.full,
    backgroundColor: colors.surface.backgroundCard,
    borderWidth: 1,
    borderColor: colors.surface.borderDefault,
    ...shadows.xs,
  },
  suggestText: { ...typography.scale.buttonSm, color: colors.grey[700] },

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
    ...shadows.sm,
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
