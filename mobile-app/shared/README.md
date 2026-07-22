# @yieldshield/shared

Code shared between the mobile app (`app/`), backend API (`api/`), and web landing page
(`web/`). Per [.agent/rules/architecture.md](../.agent/rules/architecture.md), cross-cutting
logic lives here so feature modules never reach into one another.

## Contents

| Folder | Purpose |
|--------|---------|
| `tokens/` | Typed design tokens generated from [token/](../token/) and [docs/token-reference.md](../docs/token-reference.md). Reference by name, never hardcode raw values. |
| `constants/` | Canonical enums (`ENUMS.ts`), error codes, confidence thresholds, upload limits. The single source of truth for fixed value sets. |
| `types/` | Shared domain + API envelope types mirroring the DB schema and [API.md](../API.md). |
| `validation/` | Zod schemas shared by client (UX) and server (security boundary). The server is always the authority — see [security.md](../.agent/rules/security.md). |

## Import conventions

```ts
import { colors, spacing, radius, shadows, typography } from '@shared/tokens';
import { DiagnosisCategory, AccessTier } from '@shared/constants/ENUMS';
import { createDiagnosisSchema } from '@shared/validation/diagnosis.validation';
import type { Diagnosis } from '@shared/types/diagnosis.types';
```

Path aliases (`@shared/*`, `@app/*`, `@api/*`) are defined in
[tsconfig.base.json](../tsconfig.base.json).

## Token source of truth

The JSON in [token/](../token/) is authoritative. `tokens/*.ts` restate those values typed for
TypeScript/React Native (line-height and letter-spacing are converted from ratio/`em` to absolute
px for RN). CSS custom properties for the web are produced by
[token/generate-css-tokens.js](../token/generate-css-tokens.js) → `npm run tokens:css`.
