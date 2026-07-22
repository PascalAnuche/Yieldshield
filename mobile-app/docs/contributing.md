# contributing.md

How to add to, change, or remove tokens and rules from the AgriDiag Design System.

---

## Before Making Any Change

1. The change must solve a real problem in the product — not a preference
2. Check whether the existing system already covers the need before adding a new token
3. Every addition creates maintenance cost — when in doubt, do not add

---

## Adding a New Token

### Color
1. Confirm the new color is not already covered by an existing stop on any ramp
2. If a new semantic meaning is needed, add a new named token that maps to an existing hex — do not add a new hex unless the palette is genuinely insufficient
3. Add the token to `agridag-colors.json` with a `use` description
4. Add the token to `skills/colors/SKILL.md` in the relevant table
5. Add a CSS custom property to the colors `:root` block
6. Log the addition in `CHANGELOG.md`

### Typography
1. Confirm the new style is not already covered by an existing token
2. The new token must follow the naming pattern: `role-size` (e.g. `body-xs`, `display-sm`)
3. Letter spacing must follow the tight spacing rules — no positive tracking except on all-caps tags
4. Add the token to `agridag-typography.json`
5. Add the token to `skills/typography/SKILL.md` in the relevant table
6. Add a CSS custom property to the typography `:root` block
7. Log the addition in `CHANGELOG.md`

### Shadow
1. Confirm the new shadow is not already covered by an existing token
2. The base color must be drawn from the Harvest palette — no new arbitrary rgba values
3. Opacity must not exceed `0.12` on any layer
4. Add the token to `agridag-shadows.json`
5. Add the token to `skills/shadows/SKILL.md`
6. Add a CSS custom property to the shadows `:root` block
7. Log the addition in `CHANGELOG.md`

---

## Changing an Existing Token

Token changes are **breaking changes** if the token is already in use. Before changing:

1. Search for all usages of the token in code and design files
2. Determine whether a rename or a new token is more appropriate
3. If changing a hex value, re-verify all contrast ratios affected
4. If renaming, keep the old token as `deprecated` with a pointer to the new one for one full version cycle before removing
5. Update the relevant `SKILL.md`, JSON file, and CSS properties simultaneously — never partially
6. Bump the version in `CHANGELOG.md` — a breaking token change is a major version bump

---

## Removing a Token

1. Mark the token as `deprecated` in the relevant `SKILL.md` and JSON file — add a `deprecated: true` field and a `replacement` field pointing to the new token
2. Communicate the deprecation to the team before the next release
3. Allow one version cycle before removal
4. On removal: delete from `SKILL.md`, JSON file, and CSS properties simultaneously
5. Log the removal in `CHANGELOG.md`

---

## Adding a New SKILL.md

If a new system is introduced (e.g. motion, data visualization, illustration), create a new folder and `SKILL.md` following this structure:

```
skills/
└── [system-name]/
    └── SKILL.md
```

The `SKILL.md` frontmatter must include:

```yaml
---
name: agridag-[system-name]
description: [one-sentence trigger description — when should this skill be consulted?]
license: AgriDiag Design System v[version]
---
```

The file must include:
- A philosophy or principle section
- A reference table or scale
- CSS custom properties where applicable
- A `## Rules` section at the end

Add the new skill to the file structure table in `README.md` and log it in `CHANGELOG.md`.

---

## Adding a New Rule

1. Determine which file the rule belongs in:
   - System-wide → `RULES.md`
   - Accessibility → `rules/accessibility.md`
   - Component-specific → `rules/component-rules.md`
   - Platform-specific → `rules/platform-rules.md`
2. Write the rule in the imperative — "Always do X", "Never do Y", "X must be Z"
3. If the rule conflicts with an existing rule, resolve the conflict before adding
4. Log the addition in `CHANGELOG.md`

---

## Naming Conventions Summary

| Type | Convention | Example |
|------|-----------|---------|
| SKILL files | `SKILL.md` (uppercase) | `colors/SKILL.md` |
| Rule files | `kebab-case.md` (lowercase) | `component-rules.md` |
| Doc files | `kebab-case.md` (lowercase) | `getting-started.md` |
| Root docs | `UPPERCASE.md` | `RULES.md`, `README.md`, `CHANGELOG.md` |
| JSON token files | `agridag-[system].json` (lowercase, hyphenated) | `agridag-colors.json` |
| Color tokens | `category-stop` | `primary-600`, `grey-200` |
| Surface tokens | `surface/property-variant` | `surface/background-app` |
| Typography tokens | `role-size` (kebab-case) | `body-lg`, `title-md` |
| Shadow tokens | `shadow-name` | `shadow-md`, `shadow-brand-glow` |
| Spacing tokens | `space-n` | `space-4`, `space-8` |
| Radius tokens | `radius-size` | `radius-md`, `radius-full` |
| Icon size tokens | `icon-size` | `icon-md`, `icon-xl` |

---

## Version Bump Guide

| Change | Version |
|--------|---------|
| New token or file | Minor (1.0.0 → 1.1.0) |
| Breaking token rename or removal | Major (1.0.0 → 2.0.0) |
| Documentation fix or typo | Patch (1.0.0 → 1.0.1) |
| New color stop or shadow variant | Minor |
| Theme or palette change | Major |
