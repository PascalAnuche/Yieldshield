# architecture.md

AgriDiag — Architecture Rules
Version: 1.0

These rules govern how the AgriDiag system is structured at every level — folder layout, service boundaries, data flow, module design, and dependency management. No agent or developer may introduce architectural patterns not defined here without updating this file first.

---

## Core Principle

**Every part of the system has one job.** Feature modules do not reach into other feature modules. Services do not do UI work. UI components do not call the database. Boundaries are enforced by structure, not by discipline.

---

## Folder Structure

```
agridag/
├── app/                            ← Mobile app (React Native or equivalent)
│   ├── screens/                    ← One folder per screen
│   │   ├── home/
│   │   ├── diagnose/
│   │   ├── chat/
│   │   ├── history/
│   │   └── profile/
│   ├── components/                 ← Shared UI components
│   │   ├── ui/                     ← Primitives: Button, Input, Card, Tag, Badge
│   │   └── features/               ← Composed components tied to a domain
│   ├── hooks/                      ← Custom React hooks
│   ├── store/                      ← Global state management
│   ├── services/                   ← API call abstractions — no raw fetch in components
│   ├── utils/                      ← Pure utility functions, no side effects
│   ├── constants/                  ← App-wide constants and enums
│   ├── types/                      ← Shared TypeScript types and interfaces
│   └── navigation/                 ← Route definitions and navigation config
│
├── api/                            ← Backend API
│   ├── routes/                     ← One file per route group
│   │   ├── auth/
│   │   ├── diagnosis/
│   │   ├── chat/
│   │   ├── history/
│   │   ├── notifications/
│   │   └── payments/
│   ├── middleware/                 ← Auth, validation, rate limiting, logging
│   ├── services/                   ← Business logic — no HTTP concern here
│   ├── models/                     ← Data models and schema definitions
│   ├── migrations/                 ← Database migrations — sequential, numbered
│   ├── jobs/                       ← Background jobs and queued tasks
│   └── utils/                      ← Pure server-side utilities
│
├── web/                            ← Landing page
│   ├── sections/                   ← One component per landing page section
│   ├── components/                 ← Shared landing page UI
│   └── assets/                     ← Images, fonts, static files
│
├── shared/                         ← Code shared between app, api, and web
│   ├── types/                      ← Shared TypeScript interfaces
│   ├── constants/                  ← Shared enums and constants
│   └── validation/                 ← Shared validation schemas (Zod or equivalent)
│
└── agridag-design-system/          ← This design system
```

---

## Service Boundaries

### What Goes Where

| Layer | Allowed | Forbidden |
|-------|---------|-----------|
| UI Components | Render, local state, call hooks | Direct API calls, business logic, database access |
| Hooks | Orchestrate services, manage state | Render JSX, contain business logic |
| Services (frontend) | Call API, transform response | Business logic, UI rendering |
| API Routes | Parse request, call service, return response | Business logic, database queries |
| API Services | Business logic, validation, orchestration | HTTP concerns, rendering |
| Models | Schema definition, data types | Business logic, HTTP |
| Migrations | Schema changes only | Data manipulation beyond what's needed for the migration |

### Dependency Direction

```
UI Component
    ↓
  Hook
    ↓
Frontend Service
    ↓
API Route
    ↓
API Service
    ↓
  Model
    ↓
Database
```

Dependencies only flow downward. A model never imports from a service. A service never imports from a route. A UI component never imports directly from a model.

---

## Module Design Rules

- One responsibility per module — a diagnosis service handles diagnosis, nothing else
- No circular imports — ever
- No barrel files (`index.ts` re-exporting everything) in `services/` or `routes/` — import from the specific file
- Barrel files are acceptable in `components/ui/` only
- Feature modules do not import from other feature modules — shared logic goes in `shared/` or a dedicated service
- No business logic in route handlers — routes parse and delegate, services decide

---

## State Management

- Global state holds only what is genuinely global: auth session, user profile, connectivity status, notification count
- Diagnosis results, chat history, and form state are local to the screen or hook that owns them
- No derived state in the store — compute it at the point of use
- Offline-queued actions are stored locally (device storage) not in the global state tree

---

## API Design

- All routes are versioned from day one: `/api/v1/`
- Route naming is resource-based and lowercase: `/api/v1/diagnoses`, `/api/v1/users/:id/history`
- HTTP methods map to actions: `GET` for reads, `POST` for creates, `PATCH` for partial updates, `DELETE` for removal
- Every route that accepts a body validates it against a schema before the handler runs
- Every route that returns data returns a consistent response envelope (see `api-route-scaffolder/SKILL.md`)

---

## Data Flow — Image Diagnosis

```
User captures image
    ↓
Image quality assessment (client-side)
    ↓
[If poor quality] → Prompt to retake
    ↓
[If acceptable] → Compress and queue upload
    ↓
[If online] → Upload to storage, call diagnosis API
[If offline] → Store locally, queue for sync
    ↓
AI model analyses image
    ↓
Result returned to client with confidence score
    ↓
Result displayed, saved to diagnosis history
    ↓
Feedback prompt scheduled (24 hours later)
```

---

## Offline Architecture

- Image capture and symptom entry work without connectivity
- Queued actions are stored in device-local persistent storage
- A background sync process runs when connectivity is restored
- Sync is idempotent — retrying a queued action must not create duplicate records
- The server assigns all IDs — client generates a temporary local ID for optimistic UI only

---

## Error Handling Architecture

- All errors are caught at the service layer and returned as structured error objects
- Route handlers never throw — they catch and return appropriate HTTP responses
- Client services wrap API calls in try/catch and return a typed result (`{ data, error }`)
- UI components never receive raw errors — they receive typed error states from hooks
- Every error that reaches the user has a user-friendly message defined in the constants file — no raw error strings in UI

---

## Background Jobs

- Jobs live in `api/jobs/` — one file per job
- Jobs are triggered by a queue, not by direct function call from routes
- Jobs are idempotent — running a job twice must not cause duplicate side effects
- All jobs have a timeout and a retry limit defined
- Job failures are logged with enough context to reproduce and debug

---

## Environment and Configuration

- All environment variables are validated at startup — the app must not start with missing required config
- No environment variables are referenced directly in business logic — they are read once at startup and injected
- Secrets are never committed to source control or logged
- Different config files for `development`, `staging`, and `production` environments

---

## Rules

- Never introduce a new top-level folder without updating this file
- Never add a direct database call in a route handler or UI component
- Never add circular imports
- Never commit environment secrets
- Never use `any` as a TypeScript type in shared or service code
- All new modules follow the folder structure above from day one — no temporary files in the root
