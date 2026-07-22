---
name: agridag-shadows
description: Reference this skill whenever applying elevation, depth, focus rings, or shadow to any UI element in AgriDiag. All shadows draw from the Harvest palette — warm Soil Brown base, no cool grey or pure black. Use this before adding any box-shadow to cards, modals, buttons, inputs, or overlays.
license: AgriDiag Design System v1.0
---

# AgriDiag Shadow System

All shadows are warm-tinted. Every base color is drawn from `primary-800` (#92400E, Soil Brown) or a semantic scale color. No cool grey. No pure black. Elevation is communicated through layering and border contrast — shadows stay subtle throughout.

---

## Elevation Scale

| Token | px | rem equivalent | Use |
|-------|----|----------------|-----|
| `shadow-xs` | 1px blur | — | Chips, tags, inline badges at rest |
| `shadow-sm` | 3px blur | — | Default card rest, input fields, bottom nav |
| `shadow-md` | 6px blur | — | Hovered cards, dropdowns, FAB rest |
| `shadow-lg` | 15px blur | — | Bottom sheets, modals, floating panels |
| `shadow-xl` | 25px blur | — | Full-screen modals, onboarding overlays |
| `shadow-2xl` | 50px blur | — | Web/landing page only — hero feature cards |
| `shadow-inner` | inset 4px | — | Pressed buttons, active inputs |
| `shadow-none` | none | — | Flat sections, full-bleed backgrounds |

---

## Shadow Values

### shadow-xs
```css
box-shadow: 0px 1px 2px rgba(146, 64, 14, 0.06);
```
Color source: `primary-800` (#92400E) at 6% opacity
Elevation: 1 — barely lifted, almost flat

---

### shadow-sm
```css
box-shadow:
  0px 1px 3px rgba(146, 64, 14, 0.08),
  0px 1px 2px rgba(146, 64, 14, 0.06);
```
Color source: `primary-800` (#92400E) at 8% and 6% opacity
Elevation: 2 — default surface separation

---

### shadow-md
```css
box-shadow:
  0px 4px 6px rgba(146, 64, 14, 0.07),
  0px 2px 4px rgba(146, 64, 14, 0.06);
```
Color source: `primary-800` (#92400E) at 7% and 6% opacity
Elevation: 3 — interactive feel, clearly elevated

---

### shadow-lg
```css
box-shadow:
  0px 10px 15px rgba(146, 64, 14, 0.08),
  0px 4px 6px rgba(146, 64, 14, 0.05);
```
Color source: `primary-800` (#92400E) at 8% and 5% opacity
Elevation: 4 — overlays and drawers

---

### shadow-xl
```css
box-shadow:
  0px 20px 25px rgba(146, 64, 14, 0.09),
  0px 8px 10px rgba(146, 64, 14, 0.05);
```
Color source: `primary-800` (#92400E) at 9% and 5% opacity
Elevation: 5 — highest layer in the stack

---

### shadow-2xl
```css
box-shadow: 0px 25px 50px rgba(146, 64, 14, 0.12);
```
Color source: `primary-800` (#92400E) at 12% opacity
Elevation: 6 — web/landing page only

---

### shadow-inner
```css
box-shadow: inset 0px 2px 4px rgba(146, 64, 14, 0.08);
```
Color source: `primary-800` (#92400E) at 8% opacity
Use: pressed button state, active input fields, tapped list items

---

### shadow-none
```css
box-shadow: none;
```
Use: flat sections, full-bleed backgrounds, skeleton loaders

---

## Semantic Shadows

### shadow-brand-glow
```css
box-shadow:
  0px 0px 0px 3px rgba(217, 119, 6, 0.20),
  0px 1px 3px rgba(146, 64, 14, 0.10);
```
Color source: `primary-600` (#D97706) at 20% outer ring, `primary-800` (#92400E) at 10% base
Use: focused primary CTA button, selected diagnosis card, active bottom nav icon
Also serves as the accessibility focus ring for keyboard and screen reader users

---

### shadow-amber-card
```css
box-shadow:
  0px 4px 12px rgba(217, 119, 6, 0.14),
  0px 1px 4px rgba(217, 119, 6, 0.08);
```
Color source: `primary-600` (#D97706) at 14% and 8% opacity
Use: highlighted diagnosis result cards, active category selection cards, featured recommendation panels

---

### shadow-success-glow
```css
box-shadow:
  0px 0px 0px 3px rgba(101, 163, 13, 0.18),
  0px 2px 6px rgba(77, 124, 15, 0.10);
```
Color source: `success-600` (#65A30D) at 18% outer ring, `success-700` (#4D7C0F) at 10% base
Use: successful diagnosis result card, treatment confirmed state, positive outcome badge

---

### shadow-error-glow
```css
box-shadow:
  0px 0px 0px 3px rgba(225, 29, 72, 0.16),
  0px 2px 6px rgba(190, 18, 60, 0.10);
```
Color source: `error-600` (#E11D48) at 16% outer ring, `error-700` (#BE123C) at 10% base
Use: error input border focus, failed upload state, critical alert card

---

## CSS Custom Properties

```css
:root {
  --shadow-xs: 0px 1px 2px rgba(146, 64, 14, 0.06);
  --shadow-sm: 0px 1px 3px rgba(146, 64, 14, 0.08), 0px 1px 2px rgba(146, 64, 14, 0.06);
  --shadow-md: 0px 4px 6px rgba(146, 64, 14, 0.07), 0px 2px 4px rgba(146, 64, 14, 0.06);
  --shadow-lg: 0px 10px 15px rgba(146, 64, 14, 0.08), 0px 4px 6px rgba(146, 64, 14, 0.05);
  --shadow-xl: 0px 20px 25px rgba(146, 64, 14, 0.09), 0px 8px 10px rgba(146, 64, 14, 0.05);
  --shadow-2xl: 0px 25px 50px rgba(146, 64, 14, 0.12);
  --shadow-inner: inset 0px 2px 4px rgba(146, 64, 14, 0.08);
  --shadow-none: none;
  --shadow-brand-glow: 0px 0px 0px 3px rgba(217, 119, 6, 0.20), 0px 1px 3px rgba(146, 64, 14, 0.10);
  --shadow-amber-card: 0px 4px 12px rgba(217, 119, 6, 0.14), 0px 1px 4px rgba(217, 119, 6, 0.08);
  --shadow-success-glow: 0px 0px 0px 3px rgba(101, 163, 13, 0.18), 0px 2px 6px rgba(77, 124, 15, 0.10);
  --shadow-error-glow: 0px 0px 0px 3px rgba(225, 29, 72, 0.16), 0px 2px 6px rgba(190, 18, 60, 0.10);
}
```

---

## Rules

- Never use pure black or cool grey as a shadow base color
- Never exceed `0.12` opacity on any shadow layer — keep all shadows subtle
- `shadow-2xl` is for website and landing page use only — never use inside the mobile app
- `shadow-brand-glow` doubles as the accessibility focus ring — do not replace it with an outline on primary interactive elements
- Semantic glows (`brand-glow`, `success-glow`, `error-glow`) are state-specific — never apply them to resting elements
- Inner shadow is for pressed/active states only — never use it on resting cards or panels
