/**
 * Image capture/selection seam. On device this uses the real system camera and photo library
 * (expo-image-picker, which also drives the permission prompts). On web the screens use their own
 * DOM file-input/getUserMedia paths, so these fall back to a sample only in mock preview.
 */

import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { CONFIG } from '../constants/CONFIG';

import type { LocalImage } from '../components/features/ImageUploader/ImageUploader';

export interface ImagePickerSeam {
  pickFromCamera(): Promise<LocalImage | null>;
  pickFromGallery(): Promise<LocalImage | null>;
}

/** In web preview mode, a sample photo keeps the diagnose flow usable without a camera. */
const previewImage: LocalImage = {
  uri: 'https://placehold.co/300x300/D97706/FFFFFF?text=Sample',
  isAcceptable: true,
};

const toLocalImage = (result: ImagePicker.ImagePickerResult): LocalImage | null => {
  if (result.canceled || !result.assets?.[0]) return null;
  // TODO [YS-220]: run the on-device blur/exposure quality check here (spec §3.2).
  return { uri: result.assets[0].uri, isAcceptable: true };
};

export const imagePicker: ImagePickerSeam = {
  async pickFromCamera() {
    if (Platform.OS === 'web') {
      return CONFIG.useMock ? previewImage : null;
    }
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return null;
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
    return toLocalImage(result);
  },

  async pickFromGallery() {
    if (Platform.OS === 'web') {
      return CONFIG.useMock ? previewImage : null;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    return toLocalImage(result);
  },
};
