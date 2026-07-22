---
name: component-builder
description: Load this skill before building, scaffolding, or modifying any UI component in AgriDiag — whether it is a primitive (Button, Input, Tag), a composed feature component (DiagnosisCard, ChatBubble), or a full screen layout. This skill defines the exact build sequence, required design token references, required state coverage, and file output structure every component must follow.
license: AgriDiag Design System v1.0
---

# Component Builder Skill

Before writing a single line of component code, load the following skills:

1. `skills/colors/SKILL.md`
2. `skills/typography/SKILL.md`
3. `skills/shadows/SKILL.md`
4. `skills/spacing/SKILL.md`
5. `skills/iconography/SKILL.md`

Then read `rules/design-system.md`, `rules/accessibility.md`, `rules/component-rules.md`, and `rules/platform-rules.md` for the target platform.

Only then write code.

---

## Component Categories

### Primitives — `app/components/ui/`

Stateless or minimally stateful building blocks. No domain knowledge.

| Component | Description |
|-----------|-------------|
| `Button` | All button sizes and variants |
| `Input` | Text input with label, helper, error states |
| `Card` | Container with shadow and radius variants |
| `Tag` | Status badge, category chip, pill |
| `Avatar` | User or category image placeholder |
| `Badge` | Numeric counter badge |
| `Divider` | Horizontal rule with spacing |
| `Spinner` | Loading indicator |
| `ProgressBar` | Confidence score and progress display |
| `SkeletonLoader` | Loading placeholder matching content shape |
| `EmptyState` | Icon + headline + body + CTA |
| `Icon` | Lucide icon wrapper with size and color tokens |

### Feature Components — `app/components/features/`

Composed components with domain knowledge. Built from primitives.

| Component | Description |
|-----------|-------------|
| `DiagnosisCard` | Diagnosis result with confidence score, title, recommendations |
| `ChatBubble` | AI and user message in the chat interface |
| `HistoryItem` | Single diagnosis record in the history list |
| `CategorySelector` | Crop, Livestock, Fish, Pet, Plant category picker |
| `ImageUploader` | Camera and gallery upload with quality feedback |
| `ConfidenceBadge` | Color-coded confidence level indicator |
| `OutbreakAlert` | Regional disease alert banner |
| `NotificationItem` | Single notification in the notification list |
| `TreatmentStep` | Single step in a treatment recommendation list |
| `ExpertReferral` | Referral card shown when confidence is low |

---

## Build Sequence

Follow this exact sequence for every component:

### 1. Define Props Interface

```typescript
interface ButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  readonly size?: 'lg' | 'md' | 'sm';
  readonly isLoading?: boolean;
  readonly disabled?: boolean;
  readonly icon?: React.ReactNode;
}
```

Rules:
- All props are `readonly`
- Required props have no default
- Optional props have a declared default in the destructure
- Variant and size props use union types, never loose strings

---

### 2. Define All States

Before writing styles, list every state the component must handle:

| State | Visual Change | Token |
|-------|--------------|-------|
| Default | Base appearance | `shadow-sm` |
| Hover (web) | Darken 1 stop, elevate | `shadow-md` |
| Focus | Amber glow ring | `shadow-brand-glow` |
| Pressed | Inset shadow, darken | `shadow-inner` |
| Loading | Spinner replaces label | — |
| Disabled | `grey-200` bg, `grey-400` text | — |
| Error | `error-600` border + glow | `shadow-error-glow` |
| Success | `success-600` border + glow | `shadow-success-glow` |

---

### 3. Build the Component

```tsx
import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { styles } from './Button.styles';
import { colors } from '@shared/tokens/colors';

interface ButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  readonly size?: 'lg' | 'md' | 'sm';
  readonly isLoading?: boolean;
  readonly disabled?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
}: ButtonProps) {
  const isInteractable = !isLoading && !disabled;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        styles[variant],
        styles[size],
        (disabled || isLoading) && styles.disabled,
      ]}
      onPress={isInteractable ? onPress : undefined}
      activeOpacity={0.85}
      disabled={!isInteractable}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !isInteractable, busy: isLoading }}
    >
      {isLoading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? colors.grey[0] : colors.primary[600]}
        />
      ) : (
        <Text style={[styles.label, styles[`label_${variant}`], styles[`label_${size}`]]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}
```

---

### 4. Define Styles Using Tokens

```typescript
// Button.styles.ts
import { StyleSheet } from 'react-native';
import { colors, spacing, radius, shadows, typography } from '@shared/tokens';

export const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,       // ✅ token — never raw 8
    ...shadows.sm,                 // ✅ token — never raw box-shadow string
  },
  primary: {
    backgroundColor: colors.primary[600],   // ✅ token
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary[600],
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.grey[200],
  },
  destructive: {
    backgroundColor: colors.error[600],
  },
  disabled: {
    backgroundColor: colors.grey[200],
  },
  lg: {
    height: 52,
    paddingHorizontal: spacing[6],
  },
  md: {
    height: 44,
    paddingHorizontal: spacing[5],
  },
  sm: {
    height: 36,
    paddingHorizontal: spacing[3],
  },
  label: {
    fontFamily: typography.body.family,
    fontWeight: '600',
  },
  label_primary: {
    color: colors.grey[0],
  },
  label_secondary: {
    color: colors.primary[600],
  },
  label_ghost: {
    color: colors.grey[700],
  },
  label_destructive: {
    color: colors.grey[0],
  },
  label_lg: {
    fontSize: typography.scale.buttonLg.size,
    letterSpacing: typography.scale.buttonLg.letterSpacing,
    lineHeight: typography.scale.buttonLg.lineHeight,
  },
  label_md: {
    fontSize: typography.scale.buttonMd.size,
    letterSpacing: typography.scale.buttonMd.letterSpacing,
    lineHeight: typography.scale.buttonMd.lineHeight,
  },
  label_sm: {
    fontSize: typography.scale.buttonSm.size,
    letterSpacing: typography.scale.buttonSm.letterSpacing,
    lineHeight: typography.scale.buttonSm.lineHeight,
  },
});
```

---

### 5. Accessibility Checklist

Before marking a component complete, verify:

- [ ] `accessibilityRole` is set on all interactive elements
- [ ] `accessibilityLabel` is set and meaningful
- [ ] `accessibilityState` reflects `disabled`, `loading`, `selected` as applicable
- [ ] Touch target is at least `44 × 44px`
- [ ] Focus state is visible — `shadow-brand-glow` on primary elements
- [ ] Color is not the only state indicator — icon or text accompanies color changes
- [ ] Screen reader announces loading state changes

---

### 6. File Output Structure

For each component, produce these files:

```
app/components/ui/Button/
├── Button.tsx          ← component
├── Button.styles.ts    ← styles using tokens only
├── Button.types.ts     ← prop types if complex enough to separate
└── Button.test.tsx     ← tests for all states and interactions
```

---

## Diagnosis Result Card — Confidence Score Display

The `DiagnosisCard` and `ConfidenceBadge` components must implement this logic exactly:

| Confidence | Label | Color Token | Shadow Token |
|------------|-------|-------------|--------------|
| ≥ 80% | "High Confidence" | `success-600` | `shadow-success-glow` |
| 50–79% | "Moderate Confidence" | `warning-600` | `shadow-amber-card` |
| < 50% | "Low Confidence — Seek Expert Advice" | `error-600` | `shadow-error-glow` |

---

## Rules

- Read all five design SKILL.md files before writing any component
- Every component covers all required states before it is considered complete
- No raw hex, pixel, or shadow values in any style file
- Every interactive element has full accessibility props
- Styles live in a separate `.styles.ts` file — never inline except dynamic values
- Components are tested before they are merged — at minimum: renders, loading state, disabled state, and primary interaction
