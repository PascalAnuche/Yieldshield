---
name: agridag-colors
description: Reference this skill whenever applying, choosing, or validating color decisions in AgriDiag. Covers the full Harvest palette — primary amber, secondary orange, success, error, warning, info, grey, and surface tokens. Use this before assigning any color to a UI element, state, or component.
license: AgriDiag Design System v1.0
---

# AgriDiag Color System

Theme: **Harvest** — Amber, Soil Brown & Warm Cream.

All shadows and tints must reference this file. No color outside this system should appear in the product.

---

## Palette Philosophy

- Shadows use warm Soil Brown (`primary-800`) as the base, never cool grey or pure black
- Success uses earthy olive, not clinical green — keeps the palette warm throughout
- Error and warning use rose-red and deep amber respectively — both warm-toned
- Info uses a warm blue for AI chat bubbles and tip banners only
- Grey scale is warm-tinted (stone-based), not neutral grey

---

## Primary — Amber

Main brand color. CTAs, active states, nav bar, primary buttons.

| Stop | Hex | Use |
|------|-----|-----|
| 50 | `#FFFBEB` | Tinted backgrounds, highlighted sections |
| 100 | `#FEF3C7` | Warm cream backgrounds, cards, chips |
| 200 | `#FDE68A` | Hover states on light surfaces |
| 300 | `#FCD34D` | Subtle accent fills |
| 400 | `#FBBF24` | Icon fills, secondary highlights |
| 500 | `#F59E0B` | Primary brand mid-tone |
| **600** | **`#D97706`** | **Primary buttons, active links, main CTA** |
| 700 | `#B45309` | Button hover, pressed states |
| **800** | **`#92400E`** | **Soil Brown — headers, nav bar, emphasis text** |
| 900 | `#78350F` | Deep hover on dark surfaces |
| 950 | `#1C1410` | Deep Earth — darkest text on light backgrounds |

---

## Secondary — Harvest Orange

Supporting accent. Secondary actions, badges, highlight chips.

| Stop | Hex | Use |
|------|-----|-----|
| 50 | `#FFF7ED` | Light secondary backgrounds |
| 100 | `#FFEDD5` | Tag backgrounds, secondary chips |
| 200 | `#FED7AA` | Subtle fills |
| 300 | `#FDBA74` | Decorative accents |
| 400 | `#FB923C` | Secondary icon fills |
| **500** | **`#F97316`** | **Secondary buttons, badges, highlight chips** |
| 600 | `#EA580C` | Secondary button hover |
| 700 | `#C2410C` | Pressed secondary states |
| 800 | `#9A3412` | Dark secondary text on light fills |
| 900 | `#7C2D12` | Deepest secondary tone |

---

## Success — Earthy Olive

Diagnosis clear, treatment successful, positive outcomes.

| Stop | Hex | Use |
|------|-----|-----|
| 50 | `#F7FEE7` | Success background tint |
| 100 | `#ECFCCB` | Success card background |
| 200 | `#D9F99D` | Success chip fill |
| 300 | `#BEF264` | Success icon backgrounds |
| 400 | `#A3E635` | Success mid |
| 500 | `#84CC16` | Success indicators, progress bars |
| **600** | **`#65A30D`** | **Success text, status labels** |
| 700 | `#4D7C0F` | Success pressed state |
| 800 | `#3F6212` | Success dark text |
| 900 | `#365314` | Deep success tone |

---

## Error — Warm Red

Disease alerts, critical errors, failed uploads, urgent warnings.

| Stop | Hex | Use |
|------|-----|-----|
| 50 | `#FFF1F2` | Error background tint |
| 100 | `#FFE4E6` | Error card background |
| 200 | `#FECDD3` | Error chip fill |
| 300 | `#FDA4AF` | Error icon backgrounds |
| 400 | `#FB7185` | Error mid-tone |
| 500 | `#F43F5E` | Error indicators, destructive actions |
| **600** | **`#E11D48`** | **Error text, alert labels** |
| 700 | `#BE123C` | Error pressed state |
| 800 | `#9F1239` | Error dark text |
| 900 | `#881337` | Deep error tone |

---

## Warning — Deep Amber

Low confidence scores, retake image prompts, caution states.

| Stop | Hex | Use |
|------|-----|-----|
| 50 | `#FFFBEB` | Warning background tint |
| 100 | `#FEF3C7` | Warning card background |
| 200 | `#FDE68A` | Warning chip fill |
| 300 | `#FCD34D` | Warning icon backgrounds |
| 400 | `#FBBF24` | Warning indicators |
| **500** | **`#F59E0B`** | **Warning banners, caution labels** |
| 600 | `#D97706` | Warning text on light backgrounds |
| 700 | `#B45309` | Warning pressed |
| 800 | `#92400E` | Warning dark text |
| 900 | `#78350F` | Deep warning tone |

---

## Info — Warm Blue

AI chat bubbles, tip banners, informational states only.

| Stop | Hex | Use |
|------|-----|-----|
| 50 | `#EFF6FF` | Info background tint |
| 100 | `#DBEAFE` | Info card background, AI chat bubble |
| 200 | `#BFDBFE` | Info chip fill |
| 300 | `#93C5FD` | Info icon backgrounds |
| 400 | `#60A5FA` | Info mid-tone |
| **500** | **`#3B82F6`** | **Info indicators, help text highlights** |
| **600** | **`#2563EB`** | **Info text on light backgrounds** |
| 700 | `#1D4ED8` | Info pressed state |
| 800 | `#1E40AF` | Info dark text |
| 900 | `#1E3A8A` | Deep info tone |

---

## Grey — Warm Stone

Backgrounds, borders, disabled states, body text. Warm-tinted, not neutral.

| Stop | Hex | Use |
|------|-----|-----|
| 0 | `#FFFFFF` | Pure white — card surfaces, input backgrounds |
| 50 | `#FAFAF9` | App background (off-white) |
| 100 | `#F5F5F4` | Secondary background, section dividers |
| 200 | `#E7E5E4` | Input borders, dividers |
| 300 | `#D6D3D1` | Disabled borders, skeleton loaders |
| 400 | `#A8A29E` | Placeholder text, inactive icons |
| 500 | `#78716C` | Secondary body text, metadata |
| 600 | `#57534E` | Body text, supporting copy |
| **700** | **`#44403C`** | **Primary body text on light backgrounds** |
| 800 | `#292524` | Heading text on light surfaces |
| 900 | `#1C1917` | Darkest text — high contrast headings |

---

## Surface Tokens

Semantic tokens built from the palette above.

| Token | Hex | Use |
|-------|-----|-----|
| `surface/background-app` | `#FFFBEB` | Overall app background |
| `surface/background-card` | `#FFFFFF` | Card and modal surfaces |
| `surface/background-subtle` | `#FEF3C7` | Highlighted sections, nav sidebar |
| `surface/background-overlay` | `rgba(28,20,16,0.48)` | Modal overlay, bottom sheet backdrop |
| `surface/border-default` | `#E7E5E4` | Default input and card borders |
| `surface/border-strong` | `#D6D3D1` | Dividers, table rows |
| `surface/border-brand` | `#D97706` | Focused inputs, selected cards |

---

## Rules

- Never use pure black (`#000000`) anywhere in the UI
- Never use cool grey — always use the warm stone grey scale above
- Text on colored backgrounds must use the 800 or 900 stop of the same ramp
- Disabled elements use `grey-300` border and `grey-400` text only
- Warning and primary-600 share the same hex — use the `warning` token for caution states, `primary-600` for CTA actions, to preserve semantic meaning in code
