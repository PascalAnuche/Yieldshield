import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { colors, iconSize, type IconSizeToken } from '@shared/tokens';

/** Icons come from Lucide (the design-system library — .agent/rules/RULES.md). Passing the icon
 *  component keeps this wrapper free of the whole icon set. */
export type IconComponent = LucideIcon;

interface IconProps {
  readonly icon: IconComponent;
  readonly size?: IconSizeToken;
  readonly color?: string;
  /** When set, the icon is announced by screen readers; otherwise it is treated as decorative. */
  readonly accessibilityLabel?: string;
}

const STROKE_WIDTH = 1.5; // 1.5px stroke at 24px — .agent/rules/RULES.md icon rules.

export function Icon({ icon: Glyph, size = 'md', color = colors.grey[600], accessibilityLabel }: IconProps) {
  if (accessibilityLabel) {
    return (
      <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
        <Glyph size={iconSize[size]} color={color} strokeWidth={STROKE_WIDTH} />
      </View>
    );
  }

  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Glyph size={iconSize[size]} color={color} strokeWidth={STROKE_WIDTH} />
    </View>
  );
}
