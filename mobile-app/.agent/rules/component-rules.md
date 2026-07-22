# component-rules.md

Per-component usage rules for AgriDiag. Every component must follow the relevant rule set below in addition to the system-wide rules in `RULES.md`.

---

## Buttons

### Sizes
| Size | Height | Font Token | Padding | Use |
|------|--------|-----------|---------|-----|
| Large | `52px` | `button-lg` | `14px 24px` | Primary CTA — Diagnose Now, Submit |
| Medium | `44px` | `button-md` | `10px 20px` | Secondary actions, form submits |
| Small | `36px` | `button-sm` | `6px 14px` | Compact inline actions |

### Variants
| Variant | Background | Text | Border | Use |
|---------|-----------|------|--------|-----|
| Primary | `primary-600` | `#FFFFFF` | none | Main CTA |
| Secondary | `transparent` | `primary-600` | `primary-600` | Supporting action |
| Ghost | `transparent` | `grey-700` | `grey-200` | Tertiary action |
| Destructive | `error-600` | `#FFFFFF` | none | Delete, remove, discard |
| Disabled | `grey-200` | `grey-400` | none | Non-interactive state |

### Rules
- Primary button radius: `radius-md` (8px) — never `radius-full`
- Never use `radius-full` on buttons — pills are for tags only
- Disabled buttons always have `cursor: not-allowed` and `pointer-events: none`
- Loading state: replace label with a spinner — never disable without visual feedback
- Never place two primary buttons side by side on the same screen

---

## Input Fields

### Anatomy
- Label above the field — always, never inside as placeholder only
- Placeholder text is supplementary hint only — never the only label
- Helper text below the field — optional, for format guidance
- Error message below the field — replaces helper text when in error state

### States
| State | Border | Background | Text |
|-------|--------|-----------|------|
| Default | `grey-200` | `#FFFFFF` | `grey-700` |
| Focus | `primary-600` + `shadow-brand-glow` | `#FFFFFF` | `grey-900` |
| Filled | `grey-300` | `#FFFFFF` | `grey-800` |
| Error | `error-600` + `shadow-error-glow` | `#FFF1F2` | `grey-800` |
| Disabled | `grey-200` | `grey-100` | `grey-400` |

### Rules
- Height: `52px` for standard inputs
- Padding: `12px 16px`
- Radius: `radius-sm` (6px)
- Error state must show both a colored border AND an error message below — never color alone
- Never use `type="text"` for numeric inputs — use `type="number"` or appropriate input type
- All inputs must have `autocomplete` attributes where applicable

---

## Cards

### Types
| Type | Shadow | Border | Radius | Use |
|------|--------|--------|--------|-----|
| Default | `shadow-sm` | `grey-200` | `radius-md` | Standard content card |
| Elevated | `shadow-md` | none | `radius-md` | Hovered or featured card |
| Highlighted | `shadow-amber-card` | `primary-200` | `radius-md` | Active diagnosis result, selected category |
| Success | `shadow-success-glow` | `success-200` | `radius-md` | Positive outcome, confirmed treatment |
| Error | `shadow-error-glow` | `error-200` | `radius-md` | Failed diagnosis, critical alert |

### Rules
- Card padding: `space-4` (16px) on mobile, `space-6` (24px) on web
- Gap between cards: `space-3` (12px)
- Never nest cards inside cards
- Cards with a primary action have one clear CTA — not multiple competing buttons

---

## Tags and Chips

### Variants
| Variant | Background | Text | Use |
|---------|-----------|------|-----|
| Crop | `primary-100` | `primary-800` | Crop category label |
| Livestock | `secondary-100` | `secondary-800` | Animal category label |
| Fish | `info-100` | `info-800` | Fisheries category label |
| Success | `success-100` | `success-700` | Positive status |
| Error | `error-100` | `error-700` | Alert or failure status |
| Warning | `warning-100` | `warning-800` | Caution status |
| Neutral | `grey-100` | `grey-700` | Default / inactive label |

### Rules
- Font: `tag-md` token — always uppercase, always `+0.02em` letter spacing
- Radius: `radius-xs` (4px) for rectangular tags, `radius-full` for pill chips
- Padding: `4px 10px`
- Never use more than 3 tags on a single card without overflow handling
- Tags are never interactive unless explicitly designed as filter chips — add a clear tap state if they are

---

## Bottom Navigation

- 4 tabs maximum — Diagnose, History, Chat, Profile
- Active tab: `primary-600` icon + label, `title-sm` font token
- Inactive tab: `grey-400` icon + label
- Height: `64px` + device safe area inset bottom
- Background: `surface/background-card` (#FFFFFF) with `shadow-sm` on top edge
- Never place more than 5 tabs in the bottom nav — consolidate or use a menu

---

## Modals and Bottom Sheets

- Overlay: `surface/background-overlay` (`rgba(28,20,16,0.48)`)
- Sheet radius: `radius-lg` (12px) on top corners only
- Sheet shadow: `shadow-xl`
- Always include a visible close action — `X` icon or swipe down handle
- Modals must trap focus while open
- Pressing the overlay closes the sheet unless the action is destructive or irreversible

---

## Diagnosis Result Card

The most critical component in the product.

- Confidence score displayed as a percentage with a color-coded label:
  - ≥80%: `success-600` text — "High Confidence"
  - 50–79%: `warning-600` text — "Moderate Confidence"
  - <50%: `error-600` text — "Low Confidence — Seek Expert Advice"
- Top diagnosis displayed with `h3` token
- Plain-language explanation below with `body-md` token
- Ranked alternatives collapsed by default, expandable with one tap
- Treatment and prevention recommendations below the diagnosis
- "Ask AI" button always visible at the bottom of the card

---

## Empty States

Every empty state must include:
1. A relevant icon (`icon-xl`, `grey-300`)
2. A short headline (`h4` token)
3. One sentence of supporting copy (`body-md`, `grey-500`)
4. One primary action button

Empty states are invitations to act — never dead ends. Never show a blank screen.

---

## Skeleton Loaders

- Use when content takes longer than 300ms to load
- Match the shape and size of the content being loaded
- Background: `grey-100`, shimmer animation from left to right
- Never show a spinner inside a skeleton — they serve different purposes
- Skeletons disappear and are replaced by real content — never fade simultaneously
