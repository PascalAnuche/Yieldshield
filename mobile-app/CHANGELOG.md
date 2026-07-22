# Changelog

All notable changes to the AgriDiag Design System are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Versioning follows [Semantic Versioning](https://semver.org/).

---

## [1.0.0] — 2026

### Added

#### Colors
- Full Harvest palette — primary amber (11 stops), secondary orange (10 stops), success olive (10 stops), error warm red (10 stops), warning deep amber (10 stops), info warm blue (10 stops), warm stone grey (11 stops), surface tokens (7 tokens)
- `agridag-colors.json` token file

#### Typography
- Full type scale — 3 display sizes, 6 headings (H1–H6), 3 title sizes, 3 body sizes, 3 button sizes, 2 tag sizes, label, caption (20 tokens total)
- DM Serif Display for H1–H3 and display sizes
- Inter for all UI copy
- Tight letter spacing applied globally (`-0.04em` down to `-0.005em`)
- `agridag-typography.json` token file

#### Shadows
- 6-level elevation scale (xs through 2xl)
- Inner shadow for pressed/active states
- 4 semantic shadows — brand-glow, amber-card, success-glow, error-glow
- All shadows warm-tinted using `primary-800` (#92400E) as base
- `agridag-shadows.json` token file

#### Spacing and Layout
- 4px base grid, 13-step spacing scale (space-0 through space-24)
- Component padding specs for buttons, inputs, cards, and tags
- Border radius scale (7 tokens, radius-none through radius-full)
- Mobile layout grid (4 columns, 16px gutter and margin)
- Web layout grid (12 columns, 32px gutter, 80px margin, 1280px max width)
- Safe area inset guidance for iOS and Android

#### Iconography
- Lucide Icons as primary library
- 6-size icon scale (icon-xs through icon-2xl)
- Color rules for all icon states
- Category icon map for AgriDiag's core diagnostic categories

#### Documentation
- `README.md` — project overview, quick start, file structure
- `RULES.md` — 10 non-negotiables, system-wide rules, naming conventions, conflict resolution
- `CHANGELOG.md` — this file
- `skills/colors/SKILL.md`
- `skills/typography/SKILL.md`
- `skills/shadows/SKILL.md`
- `skills/spacing/SKILL.md`
- `skills/iconography/SKILL.md`
- `rules/accessibility.md`
- `rules/component-rules.md`
- `rules/platform-rules.md`
- `docs/getting-started.md`
- `docs/contributing.md`
- `docs/token-reference.md`

---

## [Unreleased]

### Added
- `docs/yieldshield-spec.md` — Phase 1 product specification for the YieldShield mobile app
  (product overview, core features, user flows, data models, system behavior, edge cases,
  notification logic, security, monetisation, localisation, analytics). Stack-agnostic per the
  product prompt; grounded in the existing schema, API, tiers, and design tokens.
- Phase 2 foundations & scaffolding:
  - Root config: `tsconfig.base.json` (strict, `@app/@api/@shared` aliases), `package.json`
    (workspaces), `.eslintrc.json`, `.prettierrc.json`, `.gitignore`, `.env.example`.
  - `shared/tokens/` — typed design tokens (`colors`, `spacing`, `radius`, `shadows`+`shadowCss`,
    `typography`, `iconSize`) generated from `token/agridag-*.json` and `docs/token-reference.md`,
    shaped to the access patterns in `component-builder/SKILL.md`.
  - `shared/constants/` — canonical `ENUMS.ts`, `ERROR_CODES.ts`, `CONFIDENCE_THRESHOLDS.ts`,
    `UPLOAD.ts`.
  - `shared/types/` — `api.types.ts` (envelope), `user`, `diagnosis`, `notification` mirroring the
    DB schema and `API.md`.
  - `shared/validation/` — Zod schemas (`auth`, `diagnosis`, `user`) shared client/server.
  - Verified: `tsc --noEmit` passes on the shared package.
- Phase 3 backend API (`api/`):
  - Config/infra: fail-fast env validation, PII-redacting pino logger, `AppError`, response
    helpers, knex instance, Express request augmentation.
  - Migrations `001`–`011` (users, diagnoses, images, notifications, feedback,
    notification_preferences, otp_codes, sessions, subscriptions, payment_events, chat_messages) —
    each with `up`/`down` and inline indexes per the migration skill.
  - Middleware: `requireAuth`, `requireTier`, `validate`, `rateLimiter` (documented windows),
    `uploadImages` (MIME + size), request logger, central error handler.
  - Services: auth (OTP, refresh rotation + reuse detection, sessions), user, diagnosis (tier
    limits, header-signature validation, AI pipeline, confidence banding), chat (+ history),
    notification, payment (verify, cancel, idempotent webhooks). Providers for AI, storage
    (signed URLs), Paystack (HMAC-SHA512), Stripe (HMAC-SHA256).
  - Routes: thin handlers for auth, users, diagnoses, chat, notifications, payments, webhooks
    (raw-body) assembled under `/api/v1`; `/auth/guest` registered in the route registry.
  - Verified: `tsc --noEmit` passes on the API package.

- Phase 4 mobile app (`app/`) — React Native, tokens-only styling, full a11y:
  - UI primitives: Button, Card, Tag, Badge, Icon (Lucide), Input, Spinner, ProgressBar, Divider,
    SkeletonLoader, EmptyState, Screen — each with state coverage + separated `.styles.ts` per
    component-builder/SKILL.md.
  - Feature components: DiagnosisCard (confidence banding, expandable alternatives, treatment/
    prevention, Ask AI), ConfidenceBadge, CategorySelector, ImageUploader, ChatBubble, HistoryItem,
    OutbreakAlert, NotificationItem, TreatmentStep, ExpertReferral, OfflineBanner.
  - Screens: Onboarding, Diagnose, DiagnosisResult, History, Chat, Profile + 4-tab BottomNav and a
    RootNavigator; offline banner + queue util; i18n (en complete, ha/yo/ig overrides).
  - Service/hook/store layers: typed API client, auth/diagnosis/chat/notification services, useAuth/
    useDiagnoses/useChat hooks, AppContext (auth + connectivity + notification count), secure-storage
    and image-picker seams.
  - Verified: `tsc --noEmit` passes on the app package.

### Notes
- Tag horizontal padding uses `space-2` (8px) instead of the `10px` in component-rules.md, because
  RULES.md non-negotiable #2 (4px grid) overrides it. Logged here per the conflict-resolution rule.
- DB schema extended beyond the original 5 tables (sessions, otp_codes, subscriptions,
  payment_events, notification_preferences, chat_messages) to support the auth, payments, and chat
  features documented in API.md. Logged here per the architecture rule on schema additions.
- `multer@1.x` flagged by npm as vulnerable — upgrade to 2.x is queued for Phase 8 hardening
  (per security.md dependency policy; not yet in production).

### Notes
- Product is being rebranded from **AgriDiag** to **YieldShield**; the full rename across token
  filenames, CSS variables, API base URLs, plan keys, and docs is tracked as a later build phase.

---

## How to Log Changes

When making updates to the design system, add an entry under a new version heading using this format:

```markdown
## [X.Y.Z] — YYYY-MM-DD

### Added
- New tokens, new SKILL.md files, new rules

### Changed
- Modifications to existing tokens or rules (with reason)

### Deprecated
- Tokens or patterns being phased out (with replacement)

### Removed
- Tokens or rules no longer in use

### Fixed
- Corrections to incorrect values or documentation errors
```

### Versioning Guide

| Change Type | Version Bump | Example |
|-------------|-------------|---------|
| New tokens, new files | Minor | 1.0.0 → 1.1.0 |
| Breaking token rename or removal | Major | 1.0.0 → 2.0.0 |
| Documentation fix, typo correction | Patch | 1.0.0 → 1.0.1 |
| New color stop or shadow variant | Minor | 1.0.0 → 1.1.0 |
| Theme change | Major | 1.0.0 → 2.0.0 |
