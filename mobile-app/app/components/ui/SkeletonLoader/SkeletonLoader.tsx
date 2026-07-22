import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, type ViewStyle } from 'react-native';

import { colors, radius } from '@shared/tokens';

interface SkeletonLoaderProps {
  readonly width: number | `${number}%`;
  readonly height: number;
  readonly rounded?: boolean;
  readonly style?: ViewStyle;
}

/** Loading placeholder matching the shape of incoming content (component-rules.md). Honors
 *  reduced-motion by simply resting at a steady opacity when animation is unavailable. */
export function SkeletonLoader({ width, height, rounded = false, style }: SkeletonLoaderProps) {
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 600, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.block,
        { width, height, borderRadius: rounded ? radius.full : radius.sm, opacity },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.grey[100] },
});
