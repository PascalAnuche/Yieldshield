import React from 'react';
import { View, type ViewStyle } from 'react-native';

import { styles } from './Card.styles';

type CardType = 'default' | 'elevated' | 'highlighted' | 'success' | 'error';

interface CardProps {
  readonly children: React.ReactNode;
  readonly type?: CardType;
  readonly style?: ViewStyle;
}

export function Card({ children, type = 'default', style }: CardProps) {
  return <View style={[styles.base, styles[type], style]}>{children}</View>;
}
