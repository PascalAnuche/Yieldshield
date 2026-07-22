import { useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ViewToken,
} from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors, radius, spacing, typography } from '@shared/tokens';

import { Button } from '../../components/ui/Button/Button';

interface OnboardingCarouselProps {
  readonly onDone: () => void;
}

type Variant = 'snap' | 'treat' | 'ask';

interface Slide {
  readonly key: string;
  readonly title: string;
  readonly body: string;
  readonly variant: Variant;
  readonly fit: 'cover' | 'contain';
}

// Real photography, bundled as assets (free-license). Static requires so Metro resolves them.
const PHOTOS: Record<Variant, ReturnType<typeof require>> = {
  snap: require('../../assets/onboarding/snap-v5.jpg'),
  treat: require('../../assets/onboarding/treat.jpg'),
  ask: require('../../assets/onboarding/ask.jpg'),
};

const SLIDES: readonly Slide[] = [
  {
    key: 'snap',
    title: 'Snap. Diagnose. Done.',
    body: 'Point your camera at a sick crop or animal and our AI names the problem in seconds — even offline in the field.',
    variant: 'snap',
    fit: 'cover',
  },
  {
    key: 'treat',
    title: 'Treat it the right way',
    body: 'Every diagnosis comes with step-by-step treatment and prevention plans that fit your farm and your budget.',
    variant: 'treat',
    fit: 'cover',
  },
  {
    key: 'ask',
    title: 'An agronomist in your pocket',
    body: 'Chat with the AI expert anytime, revisit past diagnoses, and get outbreak alerts for farms near you.',
    variant: 'ask',
    fit: 'cover',
  },
];

/** Fades the full-bleed photo toward the bottom so overlaid copy and controls stay legible. */
function Scrim({ width, height, id }: { readonly width: number; readonly height: number; readonly id: string }) {
  if (!height) return null;
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#000000" stopOpacity={0.3} />
          <Stop offset="0.4" stopColor="#000000" stopOpacity={0.12} />
          <Stop offset="0.68" stopColor="#000000" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#000000" stopOpacity={0.9} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width={width} height={height} fill={`url(#${id})`} />
    </Svg>
  );
}

function Dots({ index }: { readonly index: number }) {
  return (
    <View style={styles.dots} accessibilityLabel={`Slide ${index + 1} of ${SLIDES.length}`}>
      {SLIDES.map((slide, i) => (
        <View key={slide.key} style={[styles.dot, i === index ? styles.dotActive : styles.dotIdle]} />
      ))}
    </View>
  );
}

export default function OnboardingCarousel({ onDone }: OnboardingCarouselProps) {
  const { width: windowWidth } = useWindowDimensions();
  const [size, setSize] = useState({ width: windowWidth, height: 0 });
  const width = size.width;
  const height = size.height;
  const listRef = useRef<FlatList<Slide>>(null);
  const [page, setPage] = useState(0);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const visible = viewableItems.find((item) => item.isViewable);
    if (visible && typeof visible.index === 'number') setPage(visible.index);
  }).current;

  return (
    <View
      style={styles.root}
      onLayout={(event) =>
        setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })
      }
    >
      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width, height: height || undefined }]}>
            <Image
              source={PHOTOS[item.variant]}
              style={[styles.photo, { width, height: height || undefined }]}
              resizeMode={item.fit}
            />
            <Scrim width={width} height={size.height} id={`scrim_${item.key}`} />

            {/* iOS SafeAreaView discards explicit padding, so all spacing lives on inner Views;
                the SafeAreaView contributes only the device insets. */}
            <SafeAreaView style={styles.overlay}>
              <View style={styles.overlayInner}>
                <View style={styles.spacer} />
                <View style={styles.copy}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.body}>{item.body}</Text>
                </View>
              </View>
            </SafeAreaView>
          </View>
        )}
      />

      {/* Fixed page indicator — stays put while slides swipe underneath. */}
      <SafeAreaView style={styles.dotsOverlay} pointerEvents="none">
        <View style={styles.topBar}>
          <Dots index={page} />
        </View>
      </SafeAreaView>

      {/* Fixed footer — Skip/Next (or Continue on the last page) don't slide with the pages. */}
      <SafeAreaView style={styles.footerOverlay}>
        <View style={styles.footerInner}>
          {page === SLIDES.length - 1 ? (
            <View style={styles.footerLast}>
              <Button label="Continue" onPress={onDone} size="lg" fullWidth />
            </View>
          ) : (
            <View style={styles.footerRow}>
              <Pressable onPress={onDone} accessibilityRole="button" accessibilityLabel="Skip onboarding" hitSlop={12}>
                <Text style={styles.skip}>Skip</Text>
              </Pressable>
              <Pressable
                onPress={() => listRef.current?.scrollToIndex({ index: page + 1, animated: true })}
                accessibilityRole="button"
                accessibilityLabel="Next slide"
                style={({ pressed }) => [styles.nextFab, pressed && styles.nextFabPressed]}
              >
                <ArrowRight size={24} color={colors.grey[0]} strokeWidth={1.5} />
              </Pressable>
            </View>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

// SafeAreaView clears the notch/status bar on iOS but is a no-op on Android, so pad the
// status-bar height there manually; the dots must never touch the clock/battery row.
const TOP_INSET =
  Platform.OS === 'android' ? (StatusBar.currentHeight ?? spacing[6]) + spacing[3] : spacing[5];
// Height reserved at the bottom of each slide so its copy clears the fixed footer with a
// comfortable gap on real devices (footer is 56 tall + its bottom padding).
const FOOTER_CLEARANCE = 56 + spacing[12];
// Android draws edge-to-edge under the gesture bar; give the footer extra bottom room there.
const FOOTER_BOTTOM = Platform.OS === 'android' ? spacing[10] : spacing[8];

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.grey[900] },
  slide: { position: 'relative', overflow: 'hidden' },
  photo: { position: 'absolute', top: 0, left: 0 },
  // SafeAreaViews carry no padding of their own (iOS would override it with the insets);
  // the *Inner views hold the real spacing so it survives on-device.
  overlay: { ...StyleSheet.absoluteFillObject },
  overlayInner: { flex: 1, paddingTop: TOP_INSET, paddingBottom: FOOTER_CLEARANCE },
  topBar: { paddingHorizontal: spacing[5], paddingTop: TOP_INSET },
  spacer: { flex: 1 },
  copy: { alignItems: 'center', paddingHorizontal: spacing[6], marginBottom: spacing[8] },
  dotsOverlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  footerOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  footerInner: { paddingBottom: FOOTER_BOTTOM },
  title: { ...typography.scale.h2, color: colors.grey[0], textAlign: 'center' },
  body: {
    ...typography.scale.bodyLg,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: spacing[3],
    maxWidth: 340,
  },
  footerRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[6],
  },
  footerLast: { paddingHorizontal: spacing[6] },
  skip: { ...typography.scale.buttonMd, color: colors.grey[0], padding: spacing[2] },
  dots: { flexDirection: 'row', gap: spacing[2], alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: radius.full },
  dotActive: { width: 24, backgroundColor: colors.grey[0] },
  dotIdle: { backgroundColor: 'rgba(255,255,255,0.5)' },
  nextFab: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextFabPressed: { backgroundColor: colors.primary[700] },
});
