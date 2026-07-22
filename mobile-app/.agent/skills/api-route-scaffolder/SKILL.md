---
name: api-route-scaffolder
description: Load this skill before creating, modifying, or documenting any API route in AgriDiag. Covers route file structure, naming conventions, request and response typing, validation pattern, authentication middleware, error handling, the standard response envelope, and the full route registry. Every new route must be registered in this file after creation.
license: AgriDiag Design System v1.0
---

# API Route Scaffolder Skill

Before scaffolding any route, read:

1. `rules/architecture.md` — routes are thin, services hold logic
2. `rules/security.md` — auth, validation, and rate limiting apply to every route
3. `rules/code-style.md` — naming, typing, and formatting conventions

---

## Route File Location and Naming

```
api/routes/
├── auth/
│   └── auth.route.ts
├── diagnosis/
│   └── diagnosis.route.ts
├── chat/
│   └── chat.route.ts
├── history/
│   └── history.route.ts
├── notifications/
│   └── notifications.route.ts
├── payments/
│   └── payments.route.ts
└── webhooks/
    └── webhooks.route.ts
```

One file per resource group. File name is `[resource].route.ts` in lowercase kebab-case.

---

## Route Naming Conventions

All routes are versioned under `/api/v1/`. Resource names are plural, lowercase, and hyphenated.

| Resource | Base Path |
|----------|-----------|
| Authentication | `/api/v1/auth` |
| Diagnoses | `/api/v1/diagnoses` |
| Chat | `/api/v1/chat` |
| History | `/api/v1/users/:userId/history` |
| Notifications | `/api/v1/notifications` |
| Payments | `/api/v1/payments` |
| Webhooks | `/api/v1/webhooks` |
| Users | `/api/v1/users` |

---

## Standard Response Envelope

Every route returns this shape — no exceptions.

### Success
```typescript
{
  "success": true,
  "data": { ... }        // The resource or result
}
```

### Success with pagination
```typescript
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 143,
    "total_pages": 8
  }
}
```

### Error
```typescript
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",           // Machine-readable, SCREAMING_SNAKE_CASE
    "message": "Image format not supported.",  // Human-readable, user-safe
    "fields": {                           // Optional — only for validation errors
      "image": "Must be jpg, png, or webp."
    }
  }
}
```

### Standard Error Codes

| Code | HTTP Status | Meaning |
|------|-------------|---------|
| `VALIDATION_ERROR` | 400 | One or more fields failed validation |
| `INVALID_FILE_FORMAT` | 400 | Uploaded file is not an accepted format |
| `UNAUTHENTICATED` | 401 | No valid session token provided |
| `UNAUTHORIZED` | 403 | Authenticated but insufficient permissions |
| `TIER_REQUIRED` | 403 | Feature requires a higher access tier |
| `NOT_FOUND` | 404 | Requested resource does not exist |
| `DUPLICATE` | 409 | Resource already exists |
| `AI_UNAVAILABLE` | 503 | AI service is temporarily unreachable |
| `INTERNAL_ERROR` | 500 | Unexpected server error |
| `RATE_LIMITED` | 429 | Too many requests |

---

## Route File Template

```typescript
// api/routes/diagnosis/diagnosis.route.ts

import { Router } from 'express';
import { requireAuth } from '@api/middleware/auth';
import { requireTier } from '@api/middleware/tier';
import { validate } from '@api/middleware/validate';
import { rateLimiter } from '@api/middleware/rateLimiter';
import { diagnosisService } from '@api/services/diagnosis.service';
import {
  createDiagnosisSchema,
  getDiagnosesSchema,
} from '@shared/validation/diagnosis.validation';

const router = Router();

/**
 * POST /api/v1/diagnoses
 * Submit a new diagnosis request with one or more images.
 * Auth: required
 * Tier: free (limited), premium (unlimited)
 *
 * Body: { category, species_or_variety?, age?, symptoms_text?, location? }
 * Files: images[] — 1 to 5 images, jpg/png/webp, max 10MB each
 *
 * Response 201: { success: true, data: DiagnosisResult }
 * Response 400: VALIDATION_ERROR
 * Response 401: UNAUTHENTICATED
 * Response 429: RATE_LIMITED
 */
router.post(
  '/',
  requireAuth,
  rateLimiter({ windowMs: 60_000, max: 20, keyBy: 'userId' }),
  validate(createDiagnosisSchema),
  async (req, res) => {
    try {
      const result = await diagnosisService.create({
        userId: req.user.id,
        body: req.body,
        files: req.files,
      });

      return res.status(201).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' },
      });
    }
  }
);

/**
 * GET /api/v1/diagnoses
 * List the authenticated user's diagnoses with optional filters.
 * Auth: required
 *
 * Query: { page?, per_page?, category?, status?, from?, to? }
 *
 * Response 200: { success: true, data: Diagnosis[], meta: PaginationMeta }
 * Response 401: UNAUTHENTICATED
 */
router.get(
  '/',
  requireAuth,
  validate(getDiagnosesSchema, 'query'),
  async (req, res) => {
    try {
      const result = await diagnosisService.list({
        userId: req.user.id,
        filters: req.query,
      });

      return res.status(200).json({
        success: true,
        data: result.data,
        meta: result.meta,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' },
      });
    }
  }
);

/**
 * GET /api/v1/diagnoses/:id
 * Get a single diagnosis by ID. User may only access their own.
 * Auth: required
 *
 * Response 200: { success: true, data: Diagnosis }
 * Response 401: UNAUTHENTICATED
 * Response 404: NOT_FOUND
 */
router.get(
  '/:id',
  requireAuth,
  async (req, res) => {
    try {
      const result = await diagnosisService.getById({
        diagnosisId: req.params.id,
        userId: req.user.id,
      });

      if (!result) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Diagnosis not found.' },
        });
      }

      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' },
      });
    }
  }
);

export default router;
```

---

## Middleware Reference

| Middleware | Import | Use |
|-----------|--------|-----|
| `requireAuth` | `@api/middleware/auth` | All authenticated routes |
| `requireTier(tier)` | `@api/middleware/tier` | Feature-gated routes |
| `validate(schema, target?)` | `@api/middleware/validate` | Body (default), `'query'`, or `'params'` |
| `rateLimiter(options)` | `@api/middleware/rateLimiter` | All public-facing routes |
| `uploadHandler` | `@api/middleware/upload` | Routes accepting file uploads |

---

## Validation Schemas

Validation schemas live in `shared/validation/` and are shared between the client and server.

```typescript
// shared/validation/diagnosis.validation.ts
import { z } from 'zod';

export const createDiagnosisSchema = z.object({
  category: z.enum(['crop', 'livestock', 'fish', 'pet', 'plant']),
  species_or_variety: z.string().max(255).optional(),
  age: z.string().max(100).optional(),
  symptoms_text: z.string().max(2000).optional(),
  location: z.string().max(255).optional(),
});

export const getDiagnosesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(50).default(20),
  category: z.enum(['crop', 'livestock', 'fish', 'pet', 'plant']).optional(),
  status: z.enum(['pending', 'complete', 'failed', 'referred']).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});
```

---

## Route Registry

Every route in the system, registered here. Update this table immediately after adding a new route.

### Auth — `/api/v1/auth`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/v1/auth/register` | None | Register a new user |
| `POST` | `/api/v1/auth/login` | None | Login with phone/email + OTP |
| `POST` | `/api/v1/auth/guest` | None | Create a limited-scope guest session |
| `POST` | `/api/v1/auth/otp/request` | None | Request OTP for phone login |
| `POST` | `/api/v1/auth/otp/verify` | None | Verify OTP and receive token |
| `POST` | `/api/v1/auth/refresh` | Refresh token | Refresh access token |
| `POST` | `/api/v1/auth/logout` | Required | Invalidate session |
| `DELETE` | `/api/v1/auth/account` | Required | Delete account and all data |

### Users — `/api/v1/users`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/v1/users/me` | Required | Get current user profile |
| `PATCH` | `/api/v1/users/me` | Required | Update profile |
| `PATCH` | `/api/v1/users/me/language` | Required | Update language preference |

### Diagnoses — `/api/v1/diagnoses`

| Method | Path | Auth | Tier | Description |
|--------|------|------|------|-------------|
| `POST` | `/api/v1/diagnoses` | Required | Free (10/mo), Premium | Submit diagnosis |
| `GET` | `/api/v1/diagnoses` | Required | Free (30 days), Premium | List diagnoses |
| `GET` | `/api/v1/diagnoses/:id` | Required | Free | Get single diagnosis |
| `PATCH` | `/api/v1/diagnoses/:id/outcome` | Required | Free | Add outcome note |
| `GET` | `/api/v1/diagnoses/:id/export` | Required | Premium | Export diagnosis report |

### Chat — `/api/v1/chat`

| Method | Path | Auth | Tier | Description |
|--------|------|------|------|-------------|
| `POST` | `/api/v1/chat/message` | Required | Free (20/day), Premium | Send a chat message |
| `GET` | `/api/v1/chat/history` | Required | Premium | Get full chat history |

### Notifications — `/api/v1/notifications`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/v1/notifications` | Required | List notifications |
| `PATCH` | `/api/v1/notifications/:id/read` | Required | Mark as read |
| `PATCH` | `/api/v1/notifications/read-all` | Required | Mark all as read |
| `PATCH` | `/api/v1/notifications/preferences` | Required | Update notification preferences |

### Payments — `/api/v1/payments`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/v1/payments/initiate` | Required | Start a subscription payment |
| `POST` | `/api/v1/payments/verify` | Required | Verify payment after redirect |
| `GET` | `/api/v1/payments/subscription` | Required | Get subscription status |
| `POST` | `/api/v1/payments/cancel` | Required | Cancel at period end |

### Webhooks — `/api/v1/webhooks`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/v1/webhooks/payment` | Signature | Receive payment processor events |

---

## Rules

- Every route has a JSDoc comment describing method, path, auth requirement, body/query shape, and all response codes
- Route handlers never contain business logic — they parse, call the service, and return
- Every route that accepts a body or query validates it with a schema before the handler runs
- New routes are registered in the Route Registry table in this file immediately after creation
- No route returns raw error details — only user-safe messages and machine-readable error codes
- All routes are explicitly typed — request, response, params, and query
- Unauthenticated routes are explicitly documented as such — authenticated is the default assumption
