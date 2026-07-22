# AgriDiag Design System

Version: 1.0
Theme: Harvest — Amber, Soil Brown & Warm Cream
Platform: Mobile (iOS & Android) + Web Landing Page

---

## What This Is

The AgriDiag Design System is the single source of visual truth for the AgriDiag platform — an AI-powered agricultural diagnostics app targeting farmers, animal rearers, veterinary doctors, and plant and pet owners across Nigeria and Sub-Saharan Africa.

Every color, type style, shadow, spacing value, and icon decision in this system is intentional and documented. Nothing here is a default. Nothing is arbitrary.

---

## Design Principles

### 1. Trust Through Clarity
Farmers make financial decisions based on what this app tells them. Every UI element must communicate confidence and credibility. Ambiguity costs money.

### 2. Built for the Field
Users open this app outdoors, in sunlight, on low-end devices, with dirty hands. Contrast must be strong. Touch targets must be large. Text must be readable without glasses.

### 3. Simple Over Clever
The majority of users are non-technical. Iconography is paired with labels. Error messages say what went wrong and what to do next. No jargon. No vague states.

### 4. Warm, Not Cold
This is a product that lives in the agricultural world — sun, soil, harvest. The palette reflects that. No cool greys. No clinical blues. Everything is warm-tinted and grounded.

### 5. One Platform, One System
Mobile and web share the same token foundation. Scale differences exist but the system is unified — the same color is named the same thing everywhere.

---

## Palette at a Glance

| Role | Token | Hex |
|------|-------|-----|
| Primary CTA | `primary-600` | `#D97706` |
| Nav / Header | `primary-800` | `#92400E` |
| Darkest text | `primary-950` | `#1C1410` |
| Secondary action | `secondary-500` | `#F97316` |
| App background | `surface/background-app` | `#FFFBEB` |
| Card surface | `surface/background-card` | `#FFFFFF` |
| Success | `success-600` | `#65A30D` |
| Error | `error-600` | `#E11D48` |
| Warning | `warning-500` | `#F59E0B` |
| Info | `info-600` | `#2563EB` |

---

## Typography at a Glance

| Token | Font | Size | Use |
|-------|------|------|-----|
| `display-2xl` | DM Serif Display | 4rem / 64px | Landing page hero |
| `h1` | DM Serif Display | 2.5rem / 40px | App page titles |
| `h2` | DM Serif Display | 2rem / 32px | Section headings |
| `h3` | DM Serif Display | 1.5rem / 24px | Card headings |
| `h4` | Inter 600 | 1.25rem / 20px | Widget titles |
| `body-lg` | Inter 400 | 1rem / 16px | Reading text |
| `button-lg` | Inter 600 | 1rem / 16px | Primary CTA |
| `tag-md` | Inter 500 | 0.75rem / 12px | Status badges |

Full typography reference → `skills/typography/SKILL.md`

---

## File Structure

```
agridag-design-system/
├── RULES.md                        ← Non-negotiables and system-wide rules
├── README.md                       ← This file
├── CHANGELOG.md                    ← Version history
├── skills/
│   ├── colors/
│   │   └── SKILL.md                ← Full color palette and usage rules
│   ├── typography/
│   │   └── SKILL.md                ← Type scale, fonts, CSS properties
│   ├── shadows/
│   │   └── SKILL.md                ← Elevation scale, semantic shadows
│   ├── spacing/
│   │   └── SKILL.md                ← Grid, spacing scale, border radius
│   └── iconography/
│       └── SKILL.md                ← Icon library, sizes, color rules
├── rules/
│   ├── accessibility.md            ← WCAG compliance and a11y rules
│   ├── component-rules.md          ← Per-component usage rules
│   └── platform-rules.md           ← Mobile vs web differences
├── docs/
│   ├── getting-started.md          ← Setup and onboarding guide
│   ├── contributing.md             ← How to add or change tokens
│   └── token-reference.md          ← Full flat list of all tokens
└── tokens/
    ├── agridag-colors.json         ← Color token JSON
    ├── agridag-typography.json     ← Typography token JSON
    └── agridag-shadows.json        ← Shadow token JSON
```

---

## Quick Start

### 1. Load the fonts

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

### 2. Install the icon library

```bash
npm install lucide-react
```

### 3. Import the CSS custom properties

Copy the `:root` blocks from each `SKILL.md` file or the JSON tokens into your CSS or design tool variables.

### 4. Read the rules

Start with `RULES.md`. Then read the relevant `SKILL.md` for each system you are working with.

---

## Who Uses This

| Role | Primary Files |
|------|--------------|
| UI Designer | `README.md`, `RULES.md`, all `SKILL.md` files |
| Developer | `token-reference.md`, `SKILL.md` CSS blocks, JSON token files |
| Content / UX Writer | `rules/component-rules.md`, `docs/getting-started.md` |
| QA / Reviewer | `RULES.md`, `rules/accessibility.md`, `rules/platform-rules.md` |

---

## Version

| Version | Date | Notes |
|---------|------|-------|
| 1.0 | 2026 | Initial release — Harvest theme |
