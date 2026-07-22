# AGENTS.md

AgriDiag — Agent Orchestration Reference
Version: 1.0
Platform: Mobile (iOS & Android) + Web Landing Page

---

## What This File Is

AGENTS.md defines every AI agent, skill, and automated task runner available in the AgriDiag development environment. It tells any agent — human-directed or autonomous — what skills exist, when to invoke them, what rules govern their behavior, and how they interact with each other.

Every agent operating on AgriDiag must read this file before executing any task.

---

## Agent Hierarchy

```
AGENTS.md                          ← You are here — master orchestration reference
│
├── skills/                        ← What agents can do
│   ├── component-builder/SKILL.md
│   ├── data-migration-runner/SKILL.md
│   ├── payment-integration/SKILL.md
│   ├── api-route-scaffolder/SKILL.md
│   ├── colors/SKILL.md
│   ├── typography/SKILL.md
│   ├── shadows/SKILL.md
│   ├── spacing/SKILL.md
│   └── iconography/SKILL.md
│
├── rules/                         ← What agents must obey
│   ├── architecture.md
│   ├── security.md
│   ├── design-system.md
│   ├── code-style.md
│   ├── accessibility.md
│   ├── component-rules.md
│   └── platform-rules.md
│
└── docs/                          ← Reference and onboarding
    ├── getting-started.md
    ├── contributing.md
    └── token-reference.md
```

---

## Registered Skills

### Design Skills

| Skill | File | Trigger |
|-------|------|---------|
| `agridag-colors` | `skills/colors/SKILL.md` | Any color assignment, palette decision, or hex value |
| `agridag-typography` | `skills/typography/SKILL.md` | Any font size, weight, line height, or letter spacing |
| `agridag-shadows` | `skills/shadows/SKILL.md` | Any elevation, shadow, or focus ring |
| `agridag-spacing` | `skills/spacing/SKILL.md` | Any margin, padding, gap, border-radius, or layout |
| `agridag-iconography` | `skills/iconography/SKILL.md` | Any icon selection, size, or color |

### Engineering Skills

| Skill | File | Trigger |
|-------|------|---------|
| `component-builder` | `skills/component-builder/SKILL.md` | Building, scaffolding, or modifying any UI component |
| `data-migration-runner` | `skills/data-migration-runner/SKILL.md` | Creating or running any database migration |
| `payment-integration` | `skills/payment-integration/SKILL.md` | Any payment, subscription, or billing flow |
| `api-route-scaffolder` | `skills/api-route-scaffolder/SKILL.md` | Creating, modifying, or documenting any API route |

---

## Registered Rules

| Rule File | Scope | Always Read When |
|-----------|-------|-----------------|
| `rules/architecture.md` | System design, folder structure, service boundaries | Designing any new feature, service, or module |
| `rules/security.md` | Auth, data handling, input validation, API safety | Any code touching user data, auth, payments, or external APIs |
| `rules/design-system.md` | Visual consistency, token usage | Any UI output, component, or screen |
| `rules/code-style.md` | Formatting, naming, patterns | Every code file produced |
| `rules/accessibility.md` | WCAG AA, touch targets, screen reader | Every UI component or screen |
| `rules/component-rules.md` | Per-component usage | Any component implementation |
| `rules/platform-rules.md` | Mobile vs web behavior | Any platform-specific decision |

---

## Skill Invocation Rules

1. **Read the relevant SKILL.md before producing any output** — never rely on memory for system-specific values
2. **Multiple skills may apply to one task** — read all that are relevant before starting
3. **Design skills and engineering skills are not mutually exclusive** — a component task requires both `component-builder` and the relevant design skills
4. **Skills do not override rules** — if a skill suggests an action that conflicts with a rule file, the rule file wins
5. **Rules are additive** — all applicable rule files apply simultaneously, not one at a time

---

## Task → Skill + Rule Mapping

| Task | Skills to Load | Rules to Check |
|------|---------------|----------------|
| Build a new UI component | `component-builder`, `colors`, `typography`, `spacing`, `iconography`, `shadows` | `design-system.md`, `code-style.md`, `accessibility.md`, `component-rules.md` |
| Scaffold a new API route | `api-route-scaffolder` | `architecture.md`, `security.md`, `code-style.md` |
| Add a payment flow | `payment-integration` | `security.md`, `architecture.md`, `code-style.md` |
| Run a database migration | `data-migration-runner` | `architecture.md`, `security.md`, `code-style.md` |
| Add a new screen (mobile) | `component-builder`, `colors`, `typography`, `spacing`, `shadows`, `iconography` | `design-system.md`, `accessibility.md`, `platform-rules.md`, `component-rules.md` |
| Add a landing page section | `component-builder`, `colors`, `typography`, `spacing`, `shadows` | `design-system.md`, `accessibility.md`, `platform-rules.md` |
| Change a color or token | `colors` | `design-system.md`, `code-style.md` |
| Add an icon | `iconography` | `design-system.md`, `accessibility.md` |
| Write an auth or login flow | `api-route-scaffolder` | `security.md`, `architecture.md`, `code-style.md` |

---

## Agent Behavior Standards

### Before Every Task
- Read `AGENTS.md` (this file)
- Read all relevant SKILL.md files listed for the task
- Read all relevant rule files listed for the task
- Confirm no conflicts exist between skills and rules before producing output

### During Every Task
- Reference token names, not raw values — `primary-600` not `#D97706`
- Follow `code-style.md` for all code output
- Never introduce a pattern, token, or dependency not defined in the design system or architecture rules
- If a decision is ambiguous, check `RULES.md` — if still ambiguous, default to the most accessible and most on-palette option and log the decision

### After Every Task
- If a new token, pattern, or rule was introduced, update the relevant SKILL.md and log in `CHANGELOG.md`
- If a migration was run, log it in the migration registry (see `data-migration-runner/SKILL.md`)
- If a new API route was added, update the route registry (see `api-route-scaffolder/SKILL.md`)

---

## Conflict Resolution

1. `RULES.md` non-negotiables — highest priority, override everything
2. Rule files (`rules/`) — second priority
3. SKILL.md guidance — third priority
4. Agent judgment — last resort, must be logged and justified

---

## Adding a New Skill or Agent

1. Create the folder and `SKILL.md` under `skills/[skill-name]/`
2. Follow the `SKILL.md` frontmatter format (see `docs/contributing.md`)
3. Register the skill in this file under **Registered Skills**
4. Add the skill to the **Task → Skill + Rule Mapping** table where relevant
5. Log the addition in `CHANGELOG.md`
