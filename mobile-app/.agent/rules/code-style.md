# code-style.md

AgriDiag — Code Style Rules
Version: 1.0

These rules govern how all code in AgriDiag is written, named, and structured. Consistency is not optional — every file produced by any agent or developer must follow these rules without exception.

---

## Language and Runtime

- Language: TypeScript — strict mode enabled, no implicit `any`
- Runtime: Node.js (API), React Native (mobile app), React (web landing page)
- Module system: ES Modules (`import`/`export`) — no CommonJS (`require`)
- Target: ES2020 minimum

---

## Naming Conventions

### Files and Folders

| Type | Convention | Example |
|------|-----------|---------|
| React components | `PascalCase.tsx` | `DiagnosisCard.tsx` |
| Hooks | `use` prefix, `camelCase.ts` | `useDiagnosis.ts` |
| Services | `camelCase.service.ts` | `diagnosis.service.ts` |
| API routes | `camelCase.route.ts` | `diagnosis.route.ts` |
| Utilities | `camelCase.ts` | `formatDate.ts` |
| Types / interfaces | `camelCase.types.ts` | `diagnosis.types.ts` |
| Constants | `SCREAMING_SNAKE_CASE.ts` | `CONFIDENCE_THRESHOLDS.ts` |
| Migrations | `NNN_description.ts` (sequential number) | `001_create_users.ts` |
| Test files | Same name + `.test.ts` | `DiagnosisCard.test.tsx` |
| Folders | `kebab-case` | `api-route-scaffolder/` |

### Variables and Functions

| Type | Convention | Example |
|------|-----------|---------|
| Variables | `camelCase` | `confidenceScore` |
| Functions | `camelCase`, verb-first | `getDiagnosis`, `uploadImage` |
| React components | `PascalCase` | `DiagnosisResultCard` |
| Constants | `SCREAMING_SNAKE_CASE` | `MAX_IMAGE_SIZE_MB` |
| TypeScript interfaces | `PascalCase`, no `I` prefix | `DiagnosisResult` |
| TypeScript types | `PascalCase` | `ConfidenceLevel` |
| Enums | `PascalCase`, members `SCREAMING_SNAKE_CASE` | `DiagnosisStatus.IN_PROGRESS` |
| CSS class names | `kebab-case` | `diagnosis-result-card` |
| Design token references | `kebab-case` | `primary-600`, `shadow-md` |

---

## TypeScript Rules

- `strict: true` is always on — no exceptions
- No `any` — use `unknown` and narrow, or define the correct type
- No type assertions (`as SomeType`) unless there is no alternative and the reason is commented
- Interfaces for object shapes, types for unions and primitives
- All function parameters and return types are explicitly typed in service and utility files
- Inferred return types are acceptable in React component files only
- `readonly` on all props interfaces — components do not mutate their props
- Enums for fixed sets of values — no loose string literals for states, categories, or statuses

---

## React and React Native Rules

- Functional components only — no class components
- One component per file
- Props interface defined above the component, named `[ComponentName]Props`
- Default exports for page-level components and screens
- Named exports for all shared UI components
- No inline styles except for dynamic values that cannot be expressed as tokens
- No `useState` for values that can be derived from props or other state
- `useCallback` on all event handlers passed as props to child components
- `useMemo` only when a computation is genuinely expensive — not by default
- No `useEffect` to sync state with incoming props — use controlled components

### Component File Template

```tsx
import React from 'react';

interface DiagnosisCardProps {
  readonly title: string;
  readonly confidenceScore: number;
  readonly onPress: () => void;
  readonly isLoading?: boolean;
}

export function DiagnosisCard({
  title,
  confidenceScore,
  onPress,
  isLoading = false,
}: DiagnosisCardProps) {
  // Component logic here

  return (
    // JSX here
  );
}
```

---

## API Route Rules

- One route file per resource group (`diagnosis.route.ts`, `auth.route.ts`)
- Route handlers are thin — parse input, call service, return response
- No business logic in route handlers
- All routes are explicitly typed — request body, params, query, and response
- Every route has a JSDoc comment describing: method, path, auth requirement, request shape, response shape
- HTTP status codes are always intentional and consistent (see table below)

### Standard HTTP Status Codes

| Code | Use |
|------|-----|
| `200` | Successful GET, PATCH |
| `201` | Successful POST (resource created) |
| `204` | Successful DELETE (no body) |
| `400` | Validation error — malformed request |
| `401` | Not authenticated |
| `403` | Authenticated but not authorized |
| `404` | Resource not found |
| `409` | Conflict — duplicate resource |
| `422` | Unprocessable — valid format but semantic error |
| `429` | Rate limit exceeded |
| `500` | Unexpected server error |

### Response Envelope

All API responses use a consistent envelope:

```typescript
// Success
{
  "success": true,
  "data": { ... }
}

// Error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Image format is not supported.",
    "fields": { "image": "Must be jpg, png, or webp" }
  }
}
```

---

## Error Handling

- All async functions are wrapped in try/catch
- Errors are typed — no `catch (e: any)` or `catch (e: unknown)` without narrowing
- Custom error classes extend a base `AppError` class with a `code` and `statusCode`
- Route handlers return typed error responses — never let an unhandled error reach the client
- No `console.log` in production code — use the structured logger
- No `console.error` in route handlers — errors are caught and returned as structured responses

---

## Imports

- Absolute imports using path aliases — no `../../../` chains
- Path aliases are defined in `tsconfig.json`:
  ```
  @app/*     → app/*
  @api/*     → api/*
  @shared/*  → shared/*
  ```
- Import order (enforced by linter):
  1. External packages
  2. Internal absolute imports (`@app/`, `@api/`, `@shared/`)
  3. Relative imports
  4. Type imports (always last)
- No unused imports — the linter will fail the build

---

## Formatting

- Formatter: Prettier — configuration is committed to the repo and not overridden per-file
- Indent: 2 spaces
- Quotes: single quotes in TypeScript/JavaScript, double quotes in JSX attributes
- Semicolons: always
- Trailing commas: always (ES5 compatible)
- Max line length: 100 characters
- Bracket spacing: always — `{ key: value }` not `{key: value}`

---

## Comments

- Comments explain *why*, not *what* — the code explains what
- No commented-out code in commits — delete it, version control has history
- JSDoc comments on all exported functions, hooks, services, and components
- TODO comments must include a ticket or issue reference: `// TODO [AGD-123]: ...`
- No emoji in code comments

---

## Testing

- Every service function has unit tests
- Every API route has integration tests covering: happy path, validation errors, auth errors
- Every shared utility function has unit tests
- UI component tests cover: renders correctly, handles loading state, handles error state, handles user interaction
- Test file naming: `[filename].test.ts` or `[filename].test.tsx`
- No test should depend on the order of other tests — each test is independent and isolated
- No `console.log` in test files

---

## Git Rules

- Branch naming: `type/short-description` — `feat/diagnosis-history`, `fix/image-upload-validation`
- Commit message format: `type(scope): short description` — `feat(diagnosis): add confidence score display`
- Types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `style`
- No commits directly to `main` — all changes go through pull requests
- Pull requests require at least one review before merging
- No merge commits — rebase onto main before merging

---

## Linter Configuration

ESLint with these rule sets enabled:

- `eslint:recommended`
- `@typescript-eslint/recommended` with `strict` preset
- `react/recommended`
- `react-hooks/rules-of-hooks`
- `react-hooks/exhaustive-deps`
- `import/order` (enforces import ordering above)
- `no-unused-vars`
- `no-console` (warnings allowed in development, errors in production)

The linter runs on every commit via pre-commit hook and on every pull request in CI. A failing linter blocks the build.
