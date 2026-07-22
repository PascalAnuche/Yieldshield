import { useState } from 'react';
import { Pressable, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

import { colors } from '@shared/tokens';

import { styles } from './Input.styles';

interface InputProps {
  readonly label: string;
  readonly value: string;
  readonly onChangeText: (value: string) => void;
  readonly placeholder?: string;
  readonly helperText?: string;
  readonly errorText?: string;
  readonly disabled?: boolean;
  readonly keyboardType?: KeyboardTypeOptions;
  readonly autoComplete?: 'name' | 'tel' | 'email' | 'password' | 'off';
  readonly autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  readonly secureTextEntry?: boolean;
  readonly multiline?: boolean;
}

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  helperText,
  errorText,
  disabled = false,
  keyboardType = 'default',
  autoComplete = 'off',
  autoCapitalize = 'sentences',
  secureTextEntry = false,
  multiline = false,
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  const fieldState = disabled
    ? styles.disabled
    : errorText
      ? styles.error
      : focused
        ? styles.focused
        : value.length > 0
          ? styles.filled
          : styles.default;

  // Native text fields clip long values mid-character with no ellipsis (and iOS can paint right up
  // to the border). While blurred, show an ellipsized copy of the value instead; the real input's
  // own text is hidden underneath and returns on focus.
  const showTruncatedValue = !focused && !multiline && !secureTextEntry && value.length > 0;

  return (
    <View style={styles.container}>
      <Text style={styles.label} nativeID={`label-${label}`}>
        {label}
      </Text>
      <View style={styles.fieldWrap}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={colors.grey[400]}
          editable={!disabled}
          keyboardType={keyboardType}
          autoComplete={autoComplete}
          autoCapitalize={autoCapitalize}
          secureTextEntry={secureTextEntry && hidden}
          multiline={multiline}
          accessibilityLabel={label}
          accessibilityLabelledBy={`label-${label}`}
          accessibilityState={{ disabled }}
          style={[
            styles.field,
            fieldState,
            secureTextEntry && styles.fieldSecure,
            multiline && { height: 96, paddingTop: 12 },
            showTruncatedValue && styles.fieldTextHidden,
          ]}
        />
        {showTruncatedValue ? (
          <View pointerEvents="none" style={styles.valueOverlay}>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[styles.valueOverlayText, disabled && styles.valueOverlayTextDisabled]}
            >
              {value}
            </Text>
          </View>
        ) : null}
        {secureTextEntry ? (
          <Pressable
            onPress={() => setHidden((current) => !current)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={8}
            style={styles.eyeButton}
          >
            {hidden ? (
              <Eye size={20} color={colors.grey[500]} strokeWidth={1.5} />
            ) : (
              <EyeOff size={20} color={colors.grey[500]} strokeWidth={1.5} />
            )}
          </Pressable>
        ) : null}
      </View>
      {errorText ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {errorText}
        </Text>
      ) : helperText ? (
        <Text style={styles.helper}>{helperText}</Text>
      ) : null}
    </View>
  );
}
