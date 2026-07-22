# accessibility.md

AgriDiag targets WCAG 2.1 AA compliance across all screens.

---

## Contrast Ratios

| Context | Minimum Ratio | Standard |
|---------|--------------|---------|
| Body text (below 18px) | 4.5:1 | WCAG AA |
| Large text (18px+ or 14px+ bold) | 3:1 | WCAG AA |
| UI components and borders | 3:1 | WCAG AA |
| Disabled elements | No requirement | Exempt |

### Key Combinations to Verify

| Text | Background | Ratio | Pass |
|------|-----------|-------|------|
| `primary-950` (#1C1410) | `surface/background-app` (#FFFBEB) | ~18:1 | ✅ |
| `grey-700` (#44403C) | `#FFFFFF` | ~9.7:1 | ✅ |
| `#FFFFFF` | `primary-800` (#92400E) | ~5.8:1 | ✅ |
| `primary-600` (#D97706) | `#FFFFFF` | ~2.9:1 | ⚠️ Use for large text or UI elements only, not body text |
| `#FFFFFF` | `primary-600` (#D97706) | ~2.9:1 | ⚠️ Button label — large bold text, passes 3:1 for UI |

---

## Touch Targets

- Minimum: `44 × 44px` for all interactive elements
- Preferred: `48 × 48px` for primary actions
- Bottom navigation icons: `44px` tap area minimum, even if the icon is 24px
- Never reduce touch targets to match a smaller visual size — use padding

---

## Focus States

- Primary interactive elements use `shadow-brand-glow` as the focus ring
- Focus ring must be clearly visible on all backgrounds
- Never remove `outline` without replacing it with an equivalent visible indicator
- Focus order must follow the logical reading order of the screen — top to bottom, left to right

---

## Color Alone

Color must never be the sole communicator of state or meaning:

| State | Color | Must also include |
|-------|-------|-----------------|
| Error | `error-600` | Error icon + text message |
| Success | `success-600` | Success icon + confirmation text |
| Warning | `warning-500` | Warning icon + descriptive text |
| Disabled | `grey-300` / `grey-400` | Reduced opacity + non-interactive cursor |
| Active / Selected | `primary-600` | Bold label or checkmark |

---

## Screen Reader Support

- All images have descriptive `alt` text — especially uploaded diagnosis images
- Decorative icons use `aria-hidden="true"`
- Interactive icons have `aria-label` describing the action, not the icon shape
- Form fields have associated `<label>` elements — never placeholder text as the only label
- Status messages (diagnosis results, error states) use `aria-live` regions so screen readers announce updates
- Bottom navigation uses `role="navigation"` and `aria-label="Main navigation"`

---

## Low-Literacy and Low-Literacy Support

AgriDiag serves users with limited reading ability. The following rules apply beyond standard WCAG:

- Every icon on primary navigation has a visible text label — always
- Diagnosis results use plain language — maximum reading level of primary school equivalent
- Error messages say exactly what is wrong and what to do next in one or two sentences
- No instructions that require reading multiple screens to understand
- Confirmation dialogs use large icons alongside text — never text alone

---

## Motion and Animation

- Respect `prefers-reduced-motion` — all transitions and animations must be suppressable
- Loading states use simple spinners or skeleton screens, not complex animated sequences
- No flashing or strobing content — seizure risk
- Transition durations: `150ms` for micro-interactions, `250ms` for screen transitions, never above `400ms`

---

## Offline and Low Connectivity States

- Offline state must be communicated visually — banner or icon — not through broken UI
- Queued actions must show a pending state so the user knows their input was received
- Never silently fail — every failed action has a visible error message and retry option
