---
name: agridag-spacing
description: Reference this skill whenever making spacing, padding, margin, gap, border-radius, or layout decisions in AgriDiag. Covers the 4px base grid, spacing scale, component padding rules, border radius tokens, and mobile layout guidelines.
license: AgriDiag Design System v1.0
---

# AgriDiag Spacing & Layout System

Base unit: **4px**. Every spacing value is a multiple of 4. No arbitrary values.

---

## Spacing Scale

| Token | px | rem | Use |
|-------|----|-----|-----|
| `space-0` | 0 | `0` | Reset, flush edges |
| `space-1` | 4 | `0.25rem` | Icon padding, micro gaps |
| `space-2` | 8 | `0.5rem` | Tag internal padding, tight item gaps |
| `space-3` | 12 | `0.75rem` | Input internal padding (vertical), list item gaps |
| `space-4` | 16 | `1rem` | Standard component padding, card inner spacing |
| `space-5` | 20 | `1.25rem` | Section gaps, form field gaps |
| `space-6` | 24 | `1.5rem` | Card padding, modal inner padding |
| `space-8` | 32 | `2rem` | Section spacing, between major UI blocks |
| `space-10` | 40 | `2.5rem` | Large section gaps |
| `space-12` | 48 | `3rem` | Screen-level top padding, hero spacing |
| `space-16` | 64 | `4rem` | Landing page section spacing |
| `space-20` | 80 | `5rem` | Landing page hero padding |
| `space-24` | 96 | `6rem` | Landing page max section gap |

---

## Component Padding

### Buttons

| Size | Padding (vertical × horizontal) | Token |
|------|----------------------------------|-------|
| Large | `14px × 24px` | `space-3` + custom / `space-6` |
| Medium | `10px × 20px` | custom / `space-5` |
| Small | `6px × 14px` | custom / custom |

### Input Fields

| Property | Value | Token |
|----------|-------|-------|
| Padding vertical | `12px` | `space-3` |
| Padding horizontal | `16px` | `space-4` |
| Gap to label | `6px` | — |
| Gap to helper text | `4px` | `space-1` |

### Cards

| Property | Value | Token |
|----------|-------|-------|
| Inner padding | `16px` | `space-4` |
| Gap between cards | `12px` | `space-3` |
| Gap between card sections | `8px` | `space-2` |

### Tags and Chips

| Property | Value | Token |
|----------|-------|-------|
| Padding vertical | `4px` | `space-1` |
| Padding horizontal | `10px` | — |
| Gap between tags | `6px` | — |

---

## Border Radius

| Token | px | rem | Use |
|-------|----|-----|-----|
| `radius-none` | 0 | `0` | Full-bleed images, dividers |
| `radius-xs` | 4 | `0.25rem` | Tags, micro badges |
| `radius-sm` | 6 | `0.375rem` | Input fields, small chips |
| `radius-md` | 8 | `0.5rem` | Buttons, cards, list items |
| `radius-lg` | 12 | `0.75rem` | Bottom sheets, large cards, modals |
| `radius-xl` | 16 | `1rem` | Featured diagnosis cards, hero panels |
| `radius-2xl` | 24 | `1.5rem` | App landing page cards (web only) |
| `radius-full` | 9999 | `624.9375rem` | Pills, avatar circles, toggle switches |

---

## Layout Grid — Mobile

| Property | Value |
|----------|-------|
| Columns | 4 |
| Gutter | `16px` |
| Margin (left/right) | `16px` |
| Max content width | `390px` |

### Safe Areas

Always respect device safe area insets on iOS and Android:

```css
padding-top: env(safe-area-inset-top);
padding-bottom: env(safe-area-inset-bottom);
padding-left: env(safe-area-inset-left);
padding-right: env(safe-area-inset-right);
```

### Bottom Navigation

- Height: `64px` + safe area inset bottom
- Icon size: `24px`
- Label: `title-sm` token
- Active icon color: `primary-600`
- Inactive icon color: `grey-400`

### Top Navigation Bar

- Height: `56px` + safe area inset top
- Background: `primary-800` (#92400E)
- Title: `title-lg` token, white
- Icon size: `24px`, white

---

## Layout Grid — Web / Landing Page

| Property | Value |
|----------|-------|
| Columns | 12 |
| Gutter | `32px` |
| Margin (left/right) | `80px` |
| Max content width | `1280px` |
| Container center | `auto` margins |

---

## CSS Custom Properties

```css
:root {
  /* Spacing */
  --space-0: 0;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-20: 5rem;
  --space-24: 6rem;

  /* Border Radius */
  --radius-none: 0;
  --radius-xs: 0.25rem;
  --radius-sm: 0.375rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-xl: 1rem;
  --radius-2xl: 1.5rem;
  --radius-full: 9999rem;
}
```

---

## Rules

- Every spacing value must be a multiple of 4px — no arbitrary values like `7px`, `13px`, or `18px`
- Never use negative margins — use flex or grid gap instead
- Cards always use `radius-md` (8px) on mobile, `radius-lg` (12px) on web
- Input fields always use `radius-sm` (6px) — never fully rounded
- Primary buttons use `radius-md` (8px) — never `radius-full`
- `radius-full` is for pills, tags, avatars, and toggles only
- Bottom navigation must always account for safe area insets on iOS and Android
- Touch targets must be a minimum of `44px × 44px` — never smaller
