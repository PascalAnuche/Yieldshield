import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Leaf, ShieldCheck } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '@shared/tokens';

interface SplashScreenProps {
  readonly onDone: () => void;
}

const HOLD_MS = 1900;
const FADE_OUT_MS = 320;

/** Launch splash — brand mark scales in, holds, then fades into onboarding. Tapping skips the wait. */
export default function SplashScreen({ onDone }: SplashScreenProps) {
  const markScale = useRef(new Animated.Value(0.7)).current;
  const markOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    Animated.timing(screenOpacity, { toValue: 0, duration: FADE_OUT_MS, useNativeDriver: true }).start(() =>
      onDone()
    );
  };

  useEffect(() => {
    Animated.parallel([
      Animated.spring(markScale, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
      Animated.timing(markOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(textOpacity, { toValue: 1, duration: 600, delay: 350, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(finish, HOLD_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Pressable style={styles.pressable} onPress={finish} accessibilityRole="none">
      <Animated.View style={[styles.root, { opacity: screenOpacity }]}>
        <Animated.View style={[styles.markWrap, { opacity: markOpacity, transform: [{ scale: markScale }] }]}>
          <View style={styles.markRing}>
            <View style={styles.mark}>
              <ShieldCheck size={56} color={colors.primary[950]} strokeWidth={1.5} />
            </View>
          </View>
          <View style={styles.leafBadge}>
            <Leaf size={20} color={colors.grey[0]} strokeWidth={1.5} />
          </View>
        </Animated.View>

        <Animated.View style={[styles.textWrap, { opacity: textOpacity }]}>
          <Text style={styles.name}>YieldShield</Text>
          <Text style={styles.tagline}>AI care for every crop and herd</Text>
        </Animated.View>

        <Animated.Text style={[styles.footer, { opacity: textOpacity }]}>
          Grown for farmers, powered by AI
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: { flex: 1 },
  root: {
    flex: 1,
    backgroundColor: colors.primary[950],
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[6],
  },
  markWrap: { alignItems: 'center', justifyContent: 'center' },
  markRing: {
    width: 132,
    height: 132,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.primary[700],
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: {
    width: 108,
    height: 108,
    borderRadius: radius.full,
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  leafBadge: {
    position: 'absolute',
    top: -2,
    right: -6,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.success[600],
    borderWidth: 3,
    borderColor: colors.primary[950],
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: { alignItems: 'center', gap: spacing[2] },
  name: { ...typography.scale.h1, color: colors.primary[50] },
  tagline: { ...typography.scale.bodyLg, color: colors.grey[300] },
  footer: {
    ...typography.scale.caption,
    color: colors.primary[700],
    position: 'absolute',
    bottom: spacing[12],
  },
});
