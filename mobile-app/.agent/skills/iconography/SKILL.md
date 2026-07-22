---
name: agridag-iconography
description: Reference this skill whenever choosing, sizing, or applying icons in AgriDiag. Covers icon library selection, sizing scale, color rules, usage context, and accessibility requirements.
license: AgriDiag Design System v1.0
---

# AgriDiag Iconography System

Icons in AgriDiag serve farmers and low-literacy users — they are functional first, always paired with a label, and never decorative for their own sake.

---

## Icon Library

**Primary:** [Lucide Icons](https://lucide.dev) — open source, consistent stroke weight, extensive coverage, React and SVG native.

**Fallback:** Custom SVG icons for agricultural subjects not covered by Lucide (e.g. specific crop, fish, or livestock symbols).

---

## Icon Style

| Property | Value |
|----------|-------|
| Style | Outline (stroke) |
| Stroke weight | `1.5px` at 24px, `1.25px` at 20px |
| Corner style | Rounded — matches the radius system |
| Fill | Never filled, except active bottom nav state |

---

## Sizing Scale

| Token | Size | Use |
|-------|------|-----|
| `icon-xs` | `16px / 1rem` | Inline with body text, micro-labels |
| `icon-sm` | `20px / 1.25rem` | Input field prefix/suffix icons, compact list icons |
| `icon-md` | `24px / 1.5rem` | Default UI icon — nav bar, cards, buttons |
| `icon-lg` | `32px / 2rem` | Feature icons on dashboard, category selectors |
| `icon-xl` | `40px / 2.5rem` | Empty state illustrations, onboarding highlights |
| `icon-2xl` | `48px / 3rem` | Hero feature icons on landing page |

---

## Color Rules

| Context | Color Token | Hex |
|---------|-------------|-----|
| Default icon on light background | `grey-600` | `#57534E` |
| Active / selected icon | `primary-600` | `#D97706` |
| Icon on dark background (nav bar) | `white` | `#FFFFFF` |
| Inactive bottom nav icon | `grey-400` | `#A8A29E` |
| Success state icon | `success-600` | `#65A30D` |
| Error state icon | `error-600` | `#E11D48` |
| Warning state icon | `warning-600` | `#D97706` |
| Info state icon | `info-600` | `#2563EB` |
| Disabled icon | `grey-300` | `#D6D3D1` |

---

## Icon — Category Map

Core diagnostic categories must always use a consistent icon, never varied between screens.

| Category | Lucide Icon | Notes |
|----------|-------------|-------|
| Crops / Plants | `Leaf` | Standard plant reference |
| Livestock | `PawPrint` | Covers all animals |
| Fish / Fisheries | `Fish` | Aquatic category |
| Pets | `Heart` | Personal animal care |
| Diagnosis | `ScanLine` | Image analysis action |
| AI Chat | `MessageCircle` | Conversational AI |
| History | `ClockArrowCounterClockwise` | Past records |
| Alerts | `Bell` | Notifications |
| Upload Image | `Camera` | Primary capture action |
| Report | `FileText` | Diagnosis export |
| Settings | `Settings` | User preferences |
| Location | `MapPin` | Farm location context |
| Expert Referral | `UserCheck` | Specialist recommendation |
| Offline | `WifiOff` | Connectivity state |
| Success / Confirmed | `CircleCheck` | Positive outcome |
| Error / Critical | `CircleAlert` | Failure or alert state |
| Warning / Caution | `TriangleAlert` | Low confidence, caution |
| Info | `Info` | Tips and information |

---

## Usage Rules

- Icons must always be accompanied by a text label on primary navigation and main action buttons — never icon-only except for universally understood symbols (close `X`, back arrow)
- Minimum touch target for any tappable icon is `44px × 44px` — pad smaller icons to meet this
- Never scale icons between the defined sizes — use the token that fits the context
- Never rotate icons to create a new meaning — use the correct Lucide icon for the job
- Custom agricultural icons must match the Lucide stroke style and weight before being introduced
- Icons in error, success, warning, and info states must always use the semantic color token — never the primary amber

---

## Accessibility

- All interactive icons must have an `aria-label` or accompanying visible label
- Decorative icons must have `aria-hidden="true"`
- Icon color alone must never be the only signal of a state — pair with a label, badge, or pattern
