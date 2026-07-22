# AgriDiag Design System — Rules

Version: 1.0
Theme: Harvest
Platform: Mobile (iOS & Android) + Web Landing Page

---

## What This Document Is

This file is the single source of truth for design decisions in AgriDiag. It defines what is allowed, what is forbidden, and how to resolve conflicts between systems. Every designer, developer, and contributor working on AgriDiag must read this before touching the product.

---

## The Non-Negotiables

These rules have no exceptions. If a design decision conflicts with any item in this list, the design must change — not the rule.

1. **Every color comes from the Harvest palette.** No hex values outside `agridag-colors.json` or `colors/SKILL.md` may appear anywhere in the product.

2. **Every spacing value is a multiple of 4px.** No arbitrary values. If 7px feels right, use 8px.

3. **Every type style maps to a named token.** No inline font sizes, weights, or letter-spacing values that don't exist in `typography/SKILL.md`.

4. **Touch targets are never smaller than 44 × 44px.** This is a hard accessibility floor, not a guideline.

5. **No cool grey or pure black anywhere.** Shadows, borders, text, and overlays all use warm-tinted values from the palette.

6. **Icons are never icon-only on primary navigation.** Labels are always present except for universally understood symbols (close, back).

7. **Display type sizes (`display-2xl`, `display-xl`, `display-lg`) are for the landing page only.** Never use them inside the mobile app.

8. **`shadow-2xl` is for the web/landing page only.** Never apply it to mobile UI elements.

9. **Tags always use uppercase text with expanded letter spacing.** This is the only element in the system with positive tracking.

10. **DM Serif Display is never used below H3.** It is a display font. Use Inter for all UI text at H4 and below.

---

## Color Rules

- Primary `600` (#D97706) is the CTA amber — buttons, active links, selected states
- Primary `800` (#92400E) is Soil Brown — headers, nav bar, emphasis text
- Primary `950` (#1C1410) is Deep Earth — the darkest text color allowed
- Warning and primary-600 share the same hex value — always use the correct semantic token (`warning-*` vs `primary-*`) so intent is preserved in code
- Disabled elements use `grey-300` border and `grey-400` text only — no other combination
- Text on colored backgrounds must use the `800` or `900` stop of the same color ramp
- Never use pure white (#FFFFFF) as the app background — use `surface/background-app` (#FFFBEB)

Full reference → `skills/colors/SKILL.md`

---

## Typography Rules

- **DM Serif Display** → H1, H2, H3, display sizes
- **Inter** → everything else
- Letter spacing is tight everywhere — display (`-0.04em`) down to body (`-0.005em`)
- Tags are the only exception — they use positive tracking (+0.02em to +0.03em)
- Body line height is always `1.5` for reading content — never reduce it
- Heading line heights stay tight: `1.05` to `1.35`
- Minimum font size: `0.625rem` (10px) — nothing smaller in production
- Font weights in use: 400, 500, 600, 700 only

Full reference → `skills/typography/SKILL.md`

---

## Shadow Rules

- All shadow base colors use `primary-800` (#92400E) or a semantic color
- Maximum shadow opacity: `0.12` on any single layer
- `shadow-brand-glow` is the accessibility focus ring for primary interactive elements
- Semantic glows apply to active/focus states only — never resting elements
- Inner shadow is for pressed/active states only

Full reference → `skills/shadows/SKILL.md`

---

## Spacing Rules

- Base unit: 4px
- All values are multiples of 4px
- Cards: `radius-md` (8px) on mobile, `radius-lg` (12px) on web
- Input fields: `radius-sm` (6px) — never fully rounded
- Primary buttons: `radius-md` (8px) — never `radius-full`
- `radius-full` is for pills, tags, avatars, and toggles only
- Always respect device safe area insets on iOS and Android
- Never use negative margins — use flex or grid gap

Full reference → `skills/spacing/SKILL.md`

---

## Icon Rules

- Library: Lucide Icons (outline style, 1.5px stroke at 24px)
- Default icon color: `grey-600` (#57534E)
- Active icon color: `primary-600` (#D97706)
- State icons must use their semantic color token — never primary amber
- All interactive icons must have `aria-label` or a visible label
- Never icon-only on primary navigation

Full reference → `skills/iconography/SKILL.md`

---

## Accessibility Rules

- Minimum touch target: `44 × 44px`
- Color alone must never communicate a state — always pair with a label, icon, or pattern
- All interactive icons have `aria-label` or visible text
- Decorative icons use `aria-hidden="true"`
- Focus ring uses `shadow-brand-glow` on primary elements
- Error and success states combine color, icon, and text — never color alone
- Minimum contrast ratio: 4.5:1 for body text, 3:1 for large text and UI components (WCAG AA)

---

## Platform Rules

| Rule | Mobile App | Web / Landing Page |
|------|------------|--------------------|
| Display type sizes | ❌ Never | ✅ Allowed |
| `shadow-2xl` | ❌ Never | ✅ Allowed |
| `radius-2xl` | ❌ Never | ✅ Allowed |
| Safe area insets | ✅ Always | ❌ Not applicable |
| Bottom nav | ✅ Required | ❌ Not applicable |
| `space-16` and above | ❌ Avoid | ✅ Section spacing |

---

## Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Color tokens | `category-stop` | `primary-600`, `grey-200` |
| Surface tokens | `surface/property-variant` | `surface/background-app` |
| Typography tokens | `role-size` (kebab-case) | `body-lg`, `title-md`, `display-2xl` |
| Shadow tokens | `shadow-name` | `shadow-md`, `shadow-brand-glow` |
| Spacing tokens | `space-n` | `space-4`, `space-8` |
| Radius tokens | `radius-size` | `radius-md`, `radius-full` |
| Icon tokens | `icon-size` | `icon-md`, `icon-xl` |
| Skill files | `SKILL.md` (uppercase) | `colors/SKILL.md` |
| Rule files | `RULES.md` (uppercase) | `RULES.md` |
| Doc files | `kebab-case.md` (lowercase) | `getting-started.md` |
| JSON token files | `agridag-[system].json` (lowercase, hyphenated) | `agridag-colors.json` |

---

## File Structure

```
agridag-design-system/
├── RULES.md                        ← this file
├── README.md                       ← project overview and setup
├── CHANGELOG.md                    ← version history
├── skills/
│   ├── colors/
│   │   └── SKILL.md
│   ├── typography/
│   │   └── SKILL.md
│   ├── shadows/
│   │   └── SKILL.md
│   ├── spacing/
│   │   └── SKILL.md
│   └── iconography/
│       └── SKILL.md
├── rules/
│   ├── accessibility.md
│   ├── component-rules.md
│   └── platform-rules.md
├── docs/
│   ├── getting-started.md
│   ├── contributing.md
│   └── token-reference.md
└── tokens/
    ├── agridag-colors.json
    ├── agridag-typography.json
    └── agridag-shadows.json
```

---

## How to Resolve Conflicts

1. Check `RULES.md` first — non-negotiables override everything
2. Check the relevant `SKILL.md` for the system in question
3. Check the relevant `rules/` doc for component or platform specifics
4. If still unresolved, the decision defaults to the most accessible and most on-palette option
5. Document the decision and add it to `CHANGELOG.md`
