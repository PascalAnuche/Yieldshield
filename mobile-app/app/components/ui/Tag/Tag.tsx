import { Text, View } from 'react-native';

import { styles } from './Tag.styles';

export type TagVariant =
  | 'crop'
  | 'livestock'
  | 'fish'
  | 'success'
  | 'error'
  | 'warning'
  | 'neutral';

interface TagProps {
  readonly label: string;
  readonly variant?: TagVariant;
  readonly shape?: 'rect' | 'pill';
}

const BG_STYLE = {
  crop: styles.crop,
  livestock: styles.livestock,
  fish: styles.fish,
  success: styles.success,
  error: styles.error,
  warning: styles.warning,
  neutral: styles.neutral,
} as const;

const TEXT_STYLE = {
  crop: styles.cropText,
  livestock: styles.livestockText,
  fish: styles.fishText,
  success: styles.successText,
  error: styles.errorText,
  warning: styles.warningText,
  neutral: styles.neutralText,
} as const;

export function Tag({ label, variant = 'neutral', shape = 'rect' }: TagProps) {
  return (
    <View style={[styles.base, shape === 'pill' ? styles.pill : styles.rect, BG_STYLE[variant]]}>
      <Text style={[styles.label, TEXT_STYLE[variant]]}>{label}</Text>
    </View>
  );
}
