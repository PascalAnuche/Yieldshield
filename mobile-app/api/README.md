# @yieldshield/api

YieldShield backend API. RESTful, versioned under `/api/v1`, JSON in/out, JWT bearer auth. Built
per [API.md](../API.md), [.agent/skills/api-route-scaffolder/SKILL.md](../.agent/skills/api-route-scaffolder/SKILL.md),
and the [architecture](../.agent/rules/architecture.md) / [security](../.agent/rules/security.md) rules.

## Layout

```
api/
├── config/        env validation (fail-fast at startup)
├── db/            knex instance
├── middleware/    auth, tier, validate, rateLimiter, upload, logging, errors
├── migrations/    sequential NNN_verb_subject.ts (up/down + indexes)
├── models/        DB row types + table names (no logic)
├── routes/        thin handlers — parse, call service, respond
├── services/      business logic (incl. providers/ for AI, storage, payments)
├── utils/         logger, AppError, response, crypto, asyncHandler
├── app.ts         express assembly
└── server.ts      entrypoint
```

## Boundaries (enforced)

- Routes never contain business logic — they delegate to services.
- Services never touch HTTP; the central error handler maps `AppError` → the standard envelope.
- Every body/query/param is validated against a Zod schema (from `@shared/validation`) before the
  handler runs. The server is the authority; client validation is UX only.
- Secrets are read once from validated config and injected — never read from `process.env` in
  business logic, never logged.

## Scripts

```bash
npm run typecheck        # tsc --noEmit
npm run migrate:up       # apply migrations
npm run migrate:down     # roll back last batch
npm run dev              # tsx watch server.ts
```

## Runtime note

Path aliases (`@shared/*`) resolve under `tsc` for typechecking. To run with `tsx`/`node`,
register a tsconfig-paths resolver or build with a bundler — wired up in Phase 8 (deploy/hardening).

## Security-critical implementations

- Refresh-token rotation + reuse detection (`services/auth.service.ts`).
- File header-signature validation in addition to MIME (`utils/crypto.ts`).
- Signed, time-limited image URLs only — never public (`services/providers/storage.provider.ts`).
- Webhook signature verification (Paystack HMAC-SHA512, Stripe HMAC-SHA256) before processing, and
  idempotent event handling (`services/payment.service.ts`).
