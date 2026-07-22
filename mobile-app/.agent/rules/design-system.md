# design-system.md

AgriDiag — Design System Rules
Version: 1.0

This file defines how the AgriDiag design system is applied in code. It bridges the visual decisions in the `skills/` files and the engineering decisions in component code. Every UI file produced for AgriDiag must comply with every rule here.

---

## Token Usage in Code

### Colors

Always reference tokens by name. Never use raw hex values in component code.

```
✅  color: var(--color-primary-600)
✅  backgroundColor: colors.primary[600]
❌  color: '#D97706'
❌  backgroundColor: '#92400E'
```

All color custom properties follow the pattern: `--color-[category]-[stop]`

```css
--color-primary-600: #D97706;
--color-primary-800: #92400E;
--color-success-600: #65A30D;
--color-error-600: #E11D48;
--color-grey-700: #44403C;
--color-surface-background-app: #FFFBEB;
--color-surface-border-brand: #D97706;
```

### Typography

Always use the token. Never set raw `font-size`, `font-weight`, `line-height`, or `letter-spacing` values in component code.

```
✅  font: var(--text-h2)
✅  ...typography.bodyLg
❌  fontSize: 32
❌  fontWeight: '600'
❌  letterSpacing: '-0.03em'
```

Typography tokens follow the pattern: `--text-[token]-[property]`

```css
--text-h2-size: 2rem;
--text-h2-lh: 1.15;
--text-h2-ls: -0.03em;
--text-h2-weight: 400;
```

### Shadows

Always use shadow tokens. Never write raw `box-shadow` values in component code.

```
✅  box-shadow: var(--shadow-md)
✅  style={styles.shadowMd}
❌  box-shadow: '0px 4px 6px rgba(146, 64, 14, 0.07)'
```

### Spacing

Always use spacing tokens. Never use arbitrary pixel values.

```
✅  padding: var(--space-4)
✅  gap: spacing[3]
❌  padding: 16
❌  marginTop: 13
```

### Border Radius

Always use radius tokens. Never use arbitrary values.

```
✅  border-radius: var(--radius-md)
✅  borderRadius: radius.md
❌  borderRadius: 8
❌  border-radius: 10px
```

---

## Component Implementation Standards

### Structure

Every component file follows this order:

1. Imports
2. TypeScript interface / prop types
3. Default prop values (if any)
4. Component function
5. Styles (at the bottom of the file)
6. Export

### Props

- Every component has explicitly typed props — no implicit `any`
- Required props are not given default values — they must be provided by the consumer
- Optional props always have a default value defined
- Prop names follow camelCase
- Boolean props are positive by default: `isLoading` not `isNotLoading`, `disabled` not `notEnabled`

### State

- State is as local as possible — it lives in the component that owns it
- Derived values are computed inline, not stored in state
- No `useEffect` to sync state with props — use controlled components

---

## Design Token File Locations

| System | JSON Token File | CSS Custom Properties |
|--------|-----------------|-----------------------|
| Colors | `tokens/agridag-colors.json` | `skills/colors/SKILL.md` |
| Typography | `tokens/agridag-typography.json` | `skills/typography/SKILL.md` |
| Shadows | `tokens/agridag-shadows.json` | `skills/shadows/SKILL.md` |
| Spacing | Defined in `skills/spacing/SKILL.md` | `skills/spacing/SKILL.md` |
| Icons | Lucide — `skills/iconography/SKILL.md` | — |

---

## Applying States

Every interactive component must define styles for these states:

| State | Rule |
|-------|------|
| Default | Base appearance — no shadow inflation, no color shift |
| Hover (web) | Darken button by one stop, elevate card to next shadow level |
| Focus | Apply `shadow-brand-glow` — this is the accessibility focus ring |
| Pressed / Active | Apply `shadow-inner`, darken by one stop |
| Disabled | `grey-200` background, `grey-400` text, `not-allowed` cursor, `pointer-events: none` |
| Loading | Replace label with spinner, maintain button dimensions, disable interaction |
| Error | `error-600` border + `shadow-error-glow` on input, `error-100` background |
| Success | `success-600` border + `shadow-success-glow` on confirmation elements |

---

## Responsive Design in Code

Mobile-first always. Styles are written for mobile and scaled up for web using breakpoints.

```css
/* Mobile first */
.card { padding: var(--space-4); }

/* Tablet */
@media (min-width: 768px) {
  .card { padding: var(--space-6); }
}

/* Desktop */
@media (min-width: 1024px) {
  .card { padding: var(--space-8); }
}
```

Breakpoints are defined in `rules/platform-rules.md`. Never hardcode a breakpoint value that is not in that file.

---

## Dark Mode

Dark mode is not in scope for v1.0. Do not introduce dark-mode-specific styles, color overrides, or `prefers-color-scheme` media queries. This section will be updated when dark mode is added to the roadmap.

---

## Animation and Transition

| Property | Value | Use |
|----------|-------|-----|
| Micro-interaction | `150ms ease-in-out` | Button press, hover, focus |
| Screen transition | `250ms ease-in-out` | Navigate between screens |
| Sheet / modal enter | `300ms ease-out` | Bottom sheet slide-up |
| Sheet / modal exit | `200ms ease-in` | Bottom sheet slide-down |
| Maximum duration | `400ms` | Never exceed this |

All transitions respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  * {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
```

---

## What Agents Must Do

Before building any UI component, screen, or landing page section:

1. Read `skills/colors/SKILL.md`
2. Read `skills/typography/SKILL.md`
3. Read `skills/shadows/SKILL.md`
4. Read `skills/spacing/SKILL.md`
5. Read `skills/iconography/SKILL.md`
6. Read `rules/component-rules.md`
7. Read `rules/accessibility.md`
8. Read `rules/platform-rules.md` for the relevant platform

Then read `skills/component-builder/SKILL.md` before writing any component code.

---

## Rules

- Raw hex values in component code are forbidden — use tokens
- Raw pixel values in component code are forbidden — use spacing tokens
- Raw `box-shadow` strings in component code are forbidden — use shadow tokens
- Arbitrary breakpoint values are forbidden — use the defined breakpoints in `platform-rules.md`
- Every interactive element must have all required states defined
- Mobile-first is not optional — it is the default approach for all CSS and style code
