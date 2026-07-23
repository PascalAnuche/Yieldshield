import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { ImagePlus, SwitchCamera, X, Zap, ZapOff } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '@shared/tokens';

import { Button } from '../../components/ui/Button/Button';
import { Icon } from '../../components/ui/Icon/Icon';
import type { LocalImage } from '../../components/features/ImageUploader/ImageUploader';
import { imagePicker } from '../../utils/imagePicker';
import { translate } from '../../utils/i18n';
import { useAppContext } from '../../store/AppContext';

type Facing = 'back' | 'front';

// DOM globals typed loosely for the web-only paths; every use is web-guarded.
const dom = globalThis as unknown as {
  navigator?: { mediaDevices?: { getUserMedia?: (c: unknown) => Promise<unknown> } };
  document?: { createElement: (tag: string) => any };
  FileReader?: new () => any;
};

interface CameraScreenProps {
  /** Label of the category being scanned, shown above the shutter. */
  readonly categoryLabel?: string;
  /** A captured or picked photo — the navigator runs the diagnosis immediately. */
  readonly onScan: (image: LocalImage) => void;
  readonly onClose: () => void;
}

/**
 * Scanner: edge-to-edge live feed (expo-camera on Android/iOS, getUserMedia on web) with a centred
 * scan frame, an animated scan line, and translucent overlay controls — close, flip, torch,
 * upload, shutter. Capturing hands the image straight to the AI.
 */
export default function CameraScreen({ categoryLabel, onScan, onClose }: CameraScreenProps) {
  const { language } = useAppContext();
  const [facing, setFacing] = useState<Facing>('back');
  const [torch, setTorch] = useState(false);
  const [busy, setBusy] = useState(false);

  // Native camera (Android/iOS)
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const nativeReady = Platform.OS !== 'web' && permission?.granted === true;

  useEffect(() => {
    if (Platform.OS !== 'web' && permission && !permission.granted && permission.canAskAgain) {
      void requestPermission();
    }
  }, [permission, requestPermission]);

  // Web camera (browser preview)
  const videoRef = useRef<any>(null);
  const streamRef = useRef<any>(null);
  const [webLive, setWebLive] = useState(false);

  const stopWeb = useCallback(() => {
    streamRef.current?.getTracks?.().forEach((t: any) => t.stop());
    streamRef.current = null;
    setWebLive(false);
  }, []);

  const startWeb = useCallback(async (nextFacing: Facing): Promise<void> => {
    const getUserMedia = dom.navigator?.mediaDevices?.getUserMedia;
    if (!getUserMedia) return;
    streamRef.current?.getTracks?.().forEach((t: any) => t.stop());
    try {
      const stream: any = await getUserMedia.call(dom.navigator!.mediaDevices, {
        video: { facingMode: nextFacing === 'back' ? 'environment' : 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setWebLive(true);
    } catch {
      streamRef.current = null;
      setWebLive(false);
    }
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') void startWeb('back');
    return () => stopWeb();
  }, [startWeb, stopWeb]);

  useEffect(() => {
    if (webLive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [webLive, facing]);

  // Animated scan line sweeping the frame.
  const sweep = useRef(new Animated.Value(0)).current;
  const [frameHeight, setFrameHeight] = useState(0);
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sweep, { toValue: 1, duration: 1900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(sweep, { toValue: 0, duration: 1900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [sweep]);
  const sweepY = sweep.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(frameHeight - 3, 0)] });

  const flip = useCallback(() => {
    const next: Facing = facing === 'back' ? 'front' : 'back';
    setFacing(next);
    if (Platform.OS === 'web') void startWeb(next);
  }, [facing, startWeb]);

  const scan = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (nativeReady && cameraRef.current) {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
        if (photo?.uri) {
          onScan({ uri: photo.uri, isAcceptable: true });
          return;
        }
      }
      if (Platform.OS === 'web') {
        const video = videoRef.current;
        const doc = dom.document;
        if (webLive && video && video.videoWidth && doc) {
          const canvas = doc.createElement('canvas');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
          onScan({ uri: canvas.toDataURL('image/jpeg', 0.85), isAcceptable: true });
          return;
        }
      }
      // Last resort (no permission / no camera): the system picker or preview sample.
      const picked = await imagePicker.pickFromCamera();
      if (picked) onScan(picked);
    } catch {
      // Camera briefly unavailable — let the user tap again.
    } finally {
      setBusy(false);
    }
  }, [busy, nativeReady, webLive, onScan]);

  const upload = useCallback(async () => {
    if (busy) return;
    if (Platform.OS === 'web' && dom.document && dom.FileReader) {
      const input = dom.document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new dom.FileReader!();
        reader.onload = () => onScan({ uri: String(reader.result), isAcceptable: true });
        reader.readAsDataURL(file);
      };
      input.click();
      return;
    }
    const picked = await imagePicker.pickFromGallery();
    if (picked) onScan(picked);
  }, [busy, onScan]);

  const webVideoEl =
    Platform.OS === 'web' && webLive
      ? React.createElement('video', {
          ref: videoRef,
          autoPlay: true,
          playsInline: true,
          muted: true,
          style: { position: 'absolute', width: '100%', height: '100%', objectFit: 'cover' },
        })
      : null;

  const permissionDenied = Platform.OS !== 'web' && permission != null && !permission.granted;

  return (
    <View style={styles.root}>
      {/* Edge-to-edge live feed behind everything */}
      {nativeReady ? (
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing} enableTorch={torch} />
      ) : null}
      {webVideoEl}

      {/* Soft top/bottom gradients keep overlay controls legible on any feed */}
      <View style={styles.shadeTop} pointerEvents="none" />
      <View style={styles.shadeBottom} pointerEvents="none" />

      <SafeAreaView style={styles.overlay}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={translate(language, 'capture.close')} style={styles.chipButton}>
            <Icon icon={X} size="sm" color={colors.grey[0]} />
          </Pressable>
          <View style={styles.hintPill}>
            <Text style={styles.hintText}>{translate(language, 'capture.frame')}</Text>
          </View>
          <Pressable
            onPress={flip}
            accessibilityRole="button"
            accessibilityLabel={translate(language, 'capture.flip')}
            style={styles.chipButton}
          >
            <Icon icon={SwitchCamera} size="sm" color={colors.grey[0]} />
          </Pressable>
        </View>

        {/* Centered scan frame with sweeping line */}
        <View style={styles.frameZone}>
          {permissionDenied ? (
            <View style={styles.permissionBox}>
              <Text style={styles.permissionText}>{translate(language, 'capture.permission')}</Text>
              <Button label={translate(language, 'capture.allow')} onPress={() => void requestPermission()} size="md" />
            </View>
          ) : (
            <View style={styles.frame} onLayout={(e) => setFrameHeight(e.nativeEvent.layout.height)}>
              <View style={[styles.corner, styles.tl]} />
              <View style={[styles.corner, styles.tr]} />
              <View style={[styles.corner, styles.bl]} />
              <View style={[styles.corner, styles.br]} />
              <Animated.View style={[styles.sweepLine, { transform: [{ translateY: sweepY }] }]} />
            </View>
          )}
        </View>

        {/* Bottom cluster: category chip, then upload — shutter — torch */}
        <View style={styles.bottom}>
          {categoryLabel ? (
            <View style={styles.categoryChip}>
              <Text style={styles.categoryChipText}>{categoryLabel}</Text>
            </View>
          ) : null}
          <View style={styles.controls}>
            <Pressable
              onPress={upload}
              accessibilityRole="button"
              accessibilityLabel={translate(language, 'capture.upload')}
              style={styles.chipButton}
            >
              <Icon icon={ImagePlus} size="sm" color={colors.grey[0]} />
            </Pressable>

            <Pressable
              onPress={scan}
              accessibilityRole="button"
              accessibilityLabel={translate(language, 'diagnose.scan')}
              disabled={busy}
              style={styles.shutterOuter}
            >
              <View style={[styles.shutterInner, busy && styles.shutterBusy]} />
            </Pressable>

            {Platform.OS !== 'web' ? (
              <Pressable
                onPress={() => setTorch((on) => !on)}
                accessibilityRole="button"
                accessibilityState={{ selected: torch }}
                accessibilityLabel={translate(language, 'capture.torch')}
                style={[styles.chipButton, torch && styles.chipButtonActive]}
              >
                <Icon icon={torch ? Zap : ZapOff} size="sm" color={colors.grey[0]} />
              </Pressable>
            ) : (
              <View style={styles.chipSpacer} />
            )}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const BRACKET = 34;
const B = 3.5;
const WHITE = 'rgba(255,255,255,0.92)';
const CHIP_BG = 'rgba(0,0,0,0.45)';
// SafeAreaView is a no-op on Android — pad the status bar height there manually.
const TOP_PAD = Platform.OS === 'android' ? (StatusBar.currentHeight ?? spacing[6]) + spacing[2] : spacing[2];

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.grey[900] },
  overlay: { flex: 1 },
  shadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 140,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  shadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 190,
    backgroundColor: 'rgba(0,0,0,0.34)',
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingTop: TOP_PAD,
    gap: spacing[3],
  },
  chipButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: CHIP_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipButtonActive: { backgroundColor: colors.primary[600] },
  chipSpacer: { width: 44, height: 44 },
  hintPill: {
    flexShrink: 1,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    borderRadius: radius.full,
    backgroundColor: CHIP_BG,
  },
  hintText: { ...typography.scale.bodySm, color: colors.grey[0], textAlign: 'center' },

  frameZone: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing[8] },
  frame: { width: '100%', aspectRatio: 1, maxWidth: 340 },
  corner: { position: 'absolute', width: BRACKET, height: BRACKET },
  tl: { top: 0, left: 0, borderTopWidth: B, borderLeftWidth: B, borderColor: WHITE, borderTopLeftRadius: spacing[3] },
  tr: { top: 0, right: 0, borderTopWidth: B, borderRightWidth: B, borderColor: WHITE, borderTopRightRadius: spacing[3] },
  bl: { bottom: 0, left: 0, borderBottomWidth: B, borderLeftWidth: B, borderColor: WHITE, borderBottomLeftRadius: spacing[3] },
  br: { bottom: 0, right: 0, borderBottomWidth: B, borderRightWidth: B, borderColor: WHITE, borderBottomRightRadius: spacing[3] },
  sweepLine: {
    position: 'absolute',
    left: spacing[2],
    right: spacing[2],
    height: 3,
    borderRadius: radius.full,
    backgroundColor: colors.primary[500],
    opacity: 0.85,
  },

  permissionBox: { alignItems: 'center', gap: spacing[4], padding: spacing[6] },
  permissionText: { ...typography.scale.bodyMd, color: colors.grey[0], textAlign: 'center', maxWidth: 280 },

  bottom: { alignItems: 'center', gap: spacing[4], paddingBottom: spacing[6] },
  categoryChip: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[4],
    borderRadius: radius.full,
    backgroundColor: CHIP_BG,
  },
  categoryChipText: { ...typography.scale.tagMd, color: colors.grey[0] },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    paddingHorizontal: spacing[10],
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: radius.full,
    borderWidth: 4,
    borderColor: colors.grey[0],
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: { width: 58, height: 58, borderRadius: radius.full, backgroundColor: colors.primary[600] },
  shutterBusy: { backgroundColor: colors.grey[600] },
});
