import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Camera, X } from 'lucide-react-native';

import { MAX_IMAGES_PER_DIAGNOSIS } from '@shared/constants/UPLOAD';
import { colors, radius, spacing, typography } from '@shared/tokens';

import { Icon } from '../../ui/Icon/Icon';

export interface LocalImage {
  readonly uri: string;
  /** On-device quality check result; false prompts a retake (spec §3.2). */
  readonly isAcceptable: boolean;
}

interface ImageUploaderProps {
  readonly images: readonly LocalImage[];
  readonly onAdd: () => void;
  readonly onRemove: (uri: string) => void;
}

export function ImageUploader({ images, onAdd, onRemove }: ImageUploaderProps) {
  const canAddMore = images.length < MAX_IMAGES_PER_DIAGNOSIS;
  const hasPoorQuality = images.some((image) => !image.isAcceptable);

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {images.map((image) => (
          <View key={image.uri} style={styles.thumbWrap}>
            <Image source={{ uri: image.uri }} style={styles.thumb} accessibilityLabel="Selected photo" />
            {!image.isAcceptable ? <View style={styles.poorOverlay} /> : null}
            <Pressable
              onPress={() => onRemove(image.uri)}
              accessibilityRole="button"
              accessibilityLabel="Remove photo"
              style={styles.removeBtn}
            >
              <Icon icon={X} size="xs" color={colors.grey[0]} />
            </Pressable>
          </View>
        ))}

        {canAddMore ? (
          <Pressable onPress={onAdd} accessibilityRole="button" accessibilityLabel="Add photo" style={styles.addBtn}>
            <Icon icon={Camera} size="lg" color={colors.primary[600]} />
          </Pressable>
        ) : null}
      </ScrollView>

      {hasPoorQuality ? (
        <Text style={styles.poorText} accessibilityLiveRegion="polite">
          One photo is too blurry or dark to read. Move closer, hold steady, and retake.
        </Text>
      ) : null}
    </View>
  );
}

const THUMB = 96;

const styles = StyleSheet.create({
  container: { gap: spacing[2] },
  row: { gap: spacing[3], paddingVertical: spacing[1] },
  thumbWrap: { width: THUMB, height: THUMB },
  thumb: { width: THUMB, height: THUMB, borderRadius: radius.md, backgroundColor: colors.grey[100] },
  poorOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.warning[500],
    backgroundColor: colors.surface.backgroundOverlay,
  },
  removeBtn: {
    position: 'absolute',
    top: -spacing[2],
    right: -spacing[2],
    width: spacing[6],
    height: spacing[6],
    borderRadius: radius.full,
    backgroundColor: colors.grey[800],
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primary[300],
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  poorText: { ...typography.scale.bodySm, color: colors.warning[700] },
});
