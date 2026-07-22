# getting-started.md

Everything you need to start working with the AgriDiag Design System.

---

## Before You Touch Anything

Read these two files first — in this order:

1. `RULES.md` — the non-negotiables
2. `README.md` — the overview and file structure

Then read the `SKILL.md` for each system you are working with.

---

## Fonts

### Load via Google Fonts

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

### Or install as npm packages

```bash
npm install @fontsource/dm-serif-display @fontsource/inter
```

```js
import '@fontsource/dm-serif-display';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
```

---

## Icons

Install Lucide:

```bash
npm install lucide-react
```

Basic usage:

```jsx
import { Leaf, Fish, PawPrint, Camera, MessageCircle } from 'lucide-react';

<Camera size={24} color="#D97706" />
```

---

## CSS Custom Properties

Copy the `:root` blocks from each `SKILL.md` into your global CSS file. The recommended order is:

1. Colors (`skills/colors/SKILL.md`)
2. Typography (`skills/typography/SKILL.md`)
3. Shadows (`skills/shadows/SKILL.md`)
4. Spacing (`skills/spacing/SKILL.md`)

Or import the JSON token files into your design tool or token pipeline.

---

## JSON Tokens

The `tokens/` folder contains three files:

| File | Contents |
|------|----------|
| `agridag-colors.json` | Full color palette with hex values and usage notes |
| `agridag-typography.json` | All 20 type tokens with px, rem, weight, line height, and letter spacing |
| `agridag-shadows.json` | All shadow tokens with CSS values and color source references |

These can be imported into Figma via the Tokens Studio plugin, or consumed directly by a design token pipeline like Style Dictionary.

---

## Figma Setup

1. Import `agridag-colors.json` into Tokens Studio → Colors
2. Import `agridag-typography.json` into Tokens Studio → Typography
3. Import `agridag-shadows.json` into Tokens Studio → Effects
4. Set DM Serif Display and Inter as the document fonts
5. Apply the `surface/background-app` (#FFFBEB) as the default frame background — not white

---

## What to Check Before Handing Off

Before any design goes to a developer:

- [ ] Every color value references a named token from `agridag-colors.json`
- [ ] Every font size and style references a named token from `agridag-typography.json`
- [ ] Every shadow references a named token from `agridag-shadows.json`
- [ ] Every spacing value is a multiple of 4px
- [ ] All touch targets are at least `44 × 44px`
- [ ] Error, success, and warning states use both color and a text/icon indicator
- [ ] All interactive elements have a visible focus state
- [ ] Icons on primary navigation have visible text labels
- [ ] No `display-2xl`, `display-xl`, or `display-lg` tokens appear in mobile screens

---

## Questions

If a design decision is not covered by the existing documentation:

1. Check `RULES.md` — the most general rule applies
2. Check the relevant `SKILL.md`
3. Check `rules/component-rules.md` for component-specific guidance
4. Default to the most accessible and most on-palette option
5. Document the decision and add it to `CHANGELOG.md`
