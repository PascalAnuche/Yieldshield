---
name: agridag-typography
description: Reference this skill whenever making any type decision in AgriDiag — font size, weight, line height, letter spacing, or font family. Covers all 20 tokens from display-2xl down to caption. Use this before assigning any text style to a UI element, heading, label, button, or tag.
license: AgriDiag Design System v1.0
---

# AgriDiag Typography System

Two fonts. Tight spacing throughout. No exceptions.

- **DM Serif Display** — H1, H2, H3, and all display sizes
- **Inter** — everything else: H4–H6, title, body, label, button, tag, caption

---

## Font Import

```css
@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;500;600;700&display=swap');
```

---

## Spacing Philosophy

- Display sizes: `-0.04em` to `-0.03em`
- Headings H4–H6: `-0.02em` to `-0.015em`
- Body and UI: `-0.01em` to `-0.005em`
- **Tags only** use positive tracking (`+0.02em` to `+0.03em`) — all-caps labels need expanded spacing for legibility
- Nothing looser than `0em` except all-caps tags

---

## Scale

Base font size: `16px` — all rem values relative to this.

### Display — Website / Landing Page Only

| Token | Family | px | rem | Weight | Line Height | Letter Spacing |
|-------|--------|----|-----|--------|-------------|----------------|
| `display-2xl` | DM Serif Display | 64 | `4rem` | 400 | 1.05 | `-0.04em` |
| `display-xl` | DM Serif Display | 56 | `3.5rem` | 400 | 1.07 | `-0.04em` |
| `display-lg` | DM Serif Display | 48 | `3rem` | 400 | 1.08 | `-0.03em` |

### Headings — Mobile App

| Token | Family | px | rem | Weight | Line Height | Letter Spacing | Use |
|-------|--------|----|-----|--------|-------------|----------------|-----|
| `h1` | DM Serif Display | 40 | `2.5rem` | 400 | 1.10 | `-0.03em` | Page titles, primary screen headers |
| `h2` | DM Serif Display | 32 | `2rem` | 400 | 1.15 | `-0.03em` | Section headings, diagnosis result title |
| `h3` | DM Serif Display | 24 | `1.5rem` | 400 | 1.20 | `-0.025em` | Card headings, modal titles |
| `h4` | Inter | 20 | `1.25rem` | 600 | 1.25 | `-0.02em` | Feature labels, dashboard widget titles |
| `h5` | Inter | 18 | `1.125rem` | 600 | 1.30 | `-0.02em` | Form section labels, settings group headers |
| `h6` | Inter | 16 | `1rem` | 600 | 1.35 | `-0.015em` | Micro-headings, drawer section labels |

### Title

| Token | Family | px | rem | Weight | Line Height | Letter Spacing | Use |
|-------|--------|----|-----|--------|-------------|----------------|-----|
| `title-lg` | Inter | 18 | `1.125rem` | 700 | 1.30 | `-0.02em` | Navigation bar title, screen name in top bar |
| `title-md` | Inter | 16 | `1rem` | 600 | 1.35 | `-0.015em` | Tab labels (active), prominent list item titles |
| `title-sm` | Inter | 14 | `0.875rem` | 600 | 1.35 | `-0.01em` | Bottom nav labels, chip labels |

### Body

| Token | Family | px | rem | Weight | Line Height | Letter Spacing | Use |
|-------|--------|----|-----|--------|-------------|----------------|-----|
| `body-lg` | Inter | 16 | `1rem` | 400 | 1.50 | `-0.01em` | Diagnosis descriptions, recommendation paragraphs |
| `body-md` | Inter | 14 | `0.875rem` | 400 | 1.50 | `-0.01em` | Form labels, list descriptions, settings copy |
| `body-sm` | Inter | 12 | `0.75rem` | 400 | 1.50 | `-0.005em` | Supporting text, metadata, timestamps |

### Button

| Token | Family | px | rem | Weight | Line Height | Letter Spacing | Use |
|-------|--------|----|-----|--------|-------------|----------------|-----|
| `button-lg` | Inter | 16 | `1rem` | 600 | 1.20 | `-0.01em` | Primary CTA — Diagnose Now, Submit, Start Analysis |
| `button-md` | Inter | 14 | `0.875rem` | 600 | 1.20 | `-0.01em` | Standard buttons, secondary actions |
| `button-sm` | Inter | 12 | `0.75rem` | 600 | 1.20 | `-0.005em` | Compact buttons, icon-label combos |

### Tag

| Token | Family | px | rem | Weight | Line Height | Letter Spacing | Transform | Use |
|-------|--------|----|-----|--------|-------------|----------------|-----------|-----|
| `tag-md` | Inter | 12 | `0.75rem` | 500 | 1.20 | `+0.02em` | uppercase | Category tags, diagnosis type chips, status badges |
| `tag-sm` | Inter | 10 | `0.625rem` | 600 | 1.20 | `+0.03em` | uppercase | Micro-labels, confidence score badges |

### Utility

| Token | Family | px | rem | Weight | Line Height | Letter Spacing | Use |
|-------|--------|----|-----|--------|-------------|----------------|-----|
| `label` | Inter | 13 | `0.8125rem` | 500 | 1.35 | `-0.01em` | Form field labels, input annotations |
| `caption` | Inter | 11 | `0.6875rem` | 400 | 1.45 | `-0.005em` | Image captions, footnotes, disclaimer text |

---

## CSS Custom Properties

```css
:root {
  /* Display */
  --text-display-2xl-size: 4rem;
  --text-display-2xl-lh: 1.05;
  --text-display-2xl-ls: -0.04em;
  --text-display-2xl-weight: 400;

  --text-display-xl-size: 3.5rem;
  --text-display-xl-lh: 1.07;
  --text-display-xl-ls: -0.04em;
  --text-display-xl-weight: 400;

  --text-display-lg-size: 3rem;
  --text-display-lg-lh: 1.08;
  --text-display-lg-ls: -0.03em;
  --text-display-lg-weight: 400;

  /* Headings */
  --text-h1-size: 2.5rem;
  --text-h1-lh: 1.10;
  --text-h1-ls: -0.03em;
  --text-h1-weight: 400;

  --text-h2-size: 2rem;
  --text-h2-lh: 1.15;
  --text-h2-ls: -0.03em;
  --text-h2-weight: 400;

  --text-h3-size: 1.5rem;
  --text-h3-lh: 1.20;
  --text-h3-ls: -0.025em;
  --text-h3-weight: 400;

  --text-h4-size: 1.25rem;
  --text-h4-lh: 1.25;
  --text-h4-ls: -0.02em;
  --text-h4-weight: 600;

  --text-h5-size: 1.125rem;
  --text-h5-lh: 1.30;
  --text-h5-ls: -0.02em;
  --text-h5-weight: 600;

  --text-h6-size: 1rem;
  --text-h6-lh: 1.35;
  --text-h6-ls: -0.015em;
  --text-h6-weight: 600;

  /* Title */
  --text-title-lg-size: 1.125rem;
  --text-title-lg-lh: 1.30;
  --text-title-lg-ls: -0.02em;
  --text-title-lg-weight: 700;

  --text-title-md-size: 1rem;
  --text-title-md-lh: 1.35;
  --text-title-md-ls: -0.015em;
  --text-title-md-weight: 600;

  --text-title-sm-size: 0.875rem;
  --text-title-sm-lh: 1.35;
  --text-title-sm-ls: -0.01em;
  --text-title-sm-weight: 600;

  /* Body */
  --text-body-lg-size: 1rem;
  --text-body-lg-lh: 1.50;
  --text-body-lg-ls: -0.01em;
  --text-body-lg-weight: 400;

  --text-body-md-size: 0.875rem;
  --text-body-md-lh: 1.50;
  --text-body-md-ls: -0.01em;
  --text-body-md-weight: 400;

  --text-body-sm-size: 0.75rem;
  --text-body-sm-lh: 1.50;
  --text-body-sm-ls: -0.005em;
  --text-body-sm-weight: 400;

  /* Button */
  --text-button-lg-size: 1rem;
  --text-button-lg-lh: 1.20;
  --text-button-lg-ls: -0.01em;
  --text-button-lg-weight: 600;

  --text-button-md-size: 0.875rem;
  --text-button-md-lh: 1.20;
  --text-button-md-ls: -0.01em;
  --text-button-md-weight: 600;

  --text-button-sm-size: 0.75rem;
  --text-button-sm-lh: 1.20;
  --text-button-sm-ls: -0.005em;
  --text-button-sm-weight: 600;

  /* Tag */
  --text-tag-md-size: 0.75rem;
  --text-tag-md-lh: 1.20;
  --text-tag-md-ls: 0.02em;
  --text-tag-md-weight: 500;

  --text-tag-sm-size: 0.625rem;
  --text-tag-sm-lh: 1.20;
  --text-tag-sm-ls: 0.03em;
  --text-tag-sm-weight: 600;

  /* Utility */
  --text-label-size: 0.8125rem;
  --text-label-lh: 1.35;
  --text-label-ls: -0.01em;
  --text-label-weight: 500;

  --text-caption-size: 0.6875rem;
  --text-caption-lh: 1.45;
  --text-caption-ls: -0.005em;
  --text-caption-weight: 400;
}
```

---

## Rules

- Never use DM Serif Display below H3 — it is a display font, not a UI font
- Never use font weights outside 400, 500, 600, and 700
- Never set letter spacing to `0` on tags — expanded tracking is required for all-caps legibility
- Body line height is always `1.5` — do not reduce it for reading content
- Display and heading line heights must stay tight (`1.05`–`1.35`) — never set them above `1.4`
- Minimum font size in production is `0.625rem` (10px) — nothing smaller
- `display-2xl`, `display-xl`, and `display-lg` are for the landing page only — never use them inside the mobile app
