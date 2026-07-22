---
name: data-migration-runner
description: Load this skill before creating, modifying, running, or rolling back any database migration in AgriDiag. Covers migration file naming, structure, sequencing, safety rules, rollback strategy, and the migration registry. Every schema change — table creation, column addition, index, constraint, or data backfill — goes through this process without exception.
license: AgriDiag Design System v1.0
---

# Data Migration Runner Skill

Before writing any migration file, read `rules/architecture.md` and `rules/security.md`.

Every migration in AgriDiag is:
- **Sequential** — numbered in the order it must run
- **Reversible** — every `up` has a `down`
- **Idempotent** — running it twice must not break the database
- **Isolated** — one migration, one concern

---

## File Naming Convention

```
NNN_verb_subject.ts
```

| Part | Rule | Example |
|------|------|---------|
| `NNN` | Zero-padded 3-digit sequential number | `001`, `012`, `099` |
| `verb` | What the migration does | `create`, `add`, `drop`, `rename`, `backfill`, `alter` |
| `subject` | The table or column affected | `users`, `diagnoses`, `user_role_column` |

Full examples:

```
001_create_users.ts
002_create_diagnoses.ts
003_add_confidence_score_to_diagnoses.ts
004_create_images.ts
005_create_notifications.ts
006_add_outcome_note_to_diagnoses.ts
007_create_feedback.ts
008_add_tier_to_users.ts
009_create_migration_registry.ts
010_backfill_user_default_language.ts
```

Files live in: `api/migrations/`

---

## Migration File Structure

Every migration file exports two functions: `up` and `down`.

```typescript
// 003_add_confidence_score_to_diagnoses.ts

import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('diagnoses', (table) => {
    table.float('confidence_score').nullable().defaultTo(null);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('diagnoses', (table) => {
    table.dropColumn('confidence_score');
  });
}
```

Rules:
- `up` applies the change
- `down` reverses it completely
- Both are `async` and `await` every operation
- No business logic inside migrations — schema changes only
- No imports from `api/services/` or `api/models/` inside migrations

---

## Migration Registry

Every migration that has been run is recorded in a `_migrations` table. This is created by migration `009` and managed automatically by the runner.

| Column | Type | Description |
|--------|------|-------------|
| `id` | `uuid` | Primary key |
| `name` | `varchar` | Migration filename without extension |
| `batch` | `integer` | Batch number — migrations in the same run share a batch number |
| `run_at` | `timestamp` | When the migration was executed |

Never modify the `_migrations` table manually. The runner owns it.

---

## Running Migrations

### Run all pending migrations
```bash
npm run migrate:up
```

### Roll back the last batch
```bash
npm run migrate:down
```

### Roll back a specific number of steps
```bash
npm run migrate:down --steps=2
```

### Check migration status
```bash
npm run migrate:status
```

### Run in a specific environment
```bash
NODE_ENV=staging npm run migrate:up
```

---

## AgriDiag Schema — All Tables

### users
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `name` | `varchar(255)` | not null |
| `phone_or_email` | `varchar(255)` | nullable, unique |
| `role` | `enum` | `farmer`, `animal_rearer`, `vet`, `plant_owner`, `pet_owner`, `fish_farmer` |
| `location` | `varchar(255)` | nullable |
| `language` | `varchar(10)` | not null, default `en` |
| `farm_types` | `jsonb` | not null, default `[]` |
| `tier` | `enum` | `free`, `premium`, `institutional`, default `free` |
| `is_guest` | `boolean` | not null, default `false` |
| `created_at` | `timestamptz` | not null, default `now()` |
| `updated_at` | `timestamptz` | not null, default `now()` |

### diagnoses
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `user_id` | `uuid` | FK → users.id, not null, on delete cascade |
| `category` | `enum` | `crop`, `livestock`, `fish`, `pet`, `plant` |
| `species_or_variety` | `varchar(255)` | nullable |
| `age` | `varchar(100)` | nullable |
| `symptoms_text` | `text` | nullable |
| `location` | `varchar(255)` | nullable |
| `ai_result` | `jsonb` | nullable |
| `confidence_score` | `float` | nullable |
| `recommendations` | `jsonb` | nullable, default `[]` |
| `outcome_note` | `text` | nullable |
| `status` | `enum` | `pending`, `complete`, `failed`, `referred`, default `pending` |
| `created_at` | `timestamptz` | not null, default `now()` |
| `updated_at` | `timestamptz` | not null, default `now()` |

### images
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `diagnosis_id` | `uuid` | FK → diagnoses.id, not null, on delete cascade |
| `file_url` | `varchar(2048)` | not null |
| `file_format` | `varchar(10)` | not null |
| `quality_score` | `float` | nullable |
| `upload_status` | `enum` | `uploaded`, `queued`, `failed`, default `queued` |
| `uploaded_at` | `timestamptz` | not null, default `now()` |

### notifications
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `user_id` | `uuid` | FK → users.id, not null, on delete cascade |
| `type` | `enum` | `outbreak_alert`, `vaccination_reminder`, `treatment_followup`, `re_diagnosis`, `seasonal`, `system` |
| `message` | `text` | not null |
| `is_read` | `boolean` | not null, default `false` |
| `created_at` | `timestamptz` | not null, default `now()` |

### feedback
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `diagnosis_id` | `uuid` | FK → diagnoses.id, not null, on delete cascade |
| `user_id` | `uuid` | FK → users.id, nullable (supports anonymous) |
| `accuracy_rating` | `enum` | `correct`, `incorrect`, `unsure` |
| `treatment_outcome` | `enum` | `worked`, `did_not_work`, `in_progress` |
| `submitted_at` | `timestamptz` | not null, default `now()` |

---

## Indexes

Add indexes in the same migration that creates the table or the column being indexed.

| Table | Column(s) | Type | Reason |
|-------|-----------|------|--------|
| `users` | `phone_or_email` | unique | Login lookup |
| `diagnoses` | `user_id` | index | History queries |
| `diagnoses` | `status` | index | Pending queue queries |
| `diagnoses` | `created_at` | index | Chronological history |
| `images` | `diagnosis_id` | index | Image fetch per diagnosis |
| `notifications` | `user_id, is_read` | composite | Unread count queries |
| `feedback` | `diagnosis_id` | index | Feedback per diagnosis |

---

## Backfill Migrations

When adding a non-nullable column to an existing table with data:

1. Add the column as `nullable` in one migration
2. Backfill data in a separate migration using batched updates
3. Add the `not null` constraint in a third migration

Never add a `not null` column to a table with existing rows in a single migration — it will fail.

```typescript
// Step 1 — 010_add_language_to_users_nullable.ts
export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('users', (table) => {
    table.varchar('language', 10).nullable();
  });
}

// Step 2 — 011_backfill_user_language.ts
export async function up(knex: Knex): Promise<void> {
  // Process in batches of 500 — never update all rows in one query
  let offset = 0;
  const batchSize = 500;

  while (true) {
    const rows = await knex('users')
      .whereNull('language')
      .limit(batchSize)
      .offset(offset)
      .select('id');

    if (rows.length === 0) break;

    await knex('users')
      .whereIn('id', rows.map((r) => r.id))
      .update({ language: 'en' });

    offset += batchSize;
  }
}

// Step 3 — 012_set_language_not_null.ts
export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('users', (table) => {
    table.varchar('language', 10).notNullable().defaultTo('en').alter();
  });
}
```

---

## Safety Rules

- Never drop a table or column without a confirmed rollback plan
- Never run a migration on production without running it on staging first
- Never modify a migration file after it has been run — create a new migration instead
- Never combine a schema change and a data backfill in the same migration
- Backfill migrations must process rows in batches — never `UPDATE` the entire table in one query
- Always test `down` after testing `up` — confirm the rollback works before merging
- Destructive migrations (drop column, drop table) require a two-step process:
  1. Deploy code that no longer references the column or table
  2. Run the migration to remove it — only after step 1 is confirmed in production

---

## Rules

- Every migration file is sequential and follows the `NNN_verb_subject.ts` naming convention
- Every migration has both `up` and `down`
- No business logic in migration files — schema changes and data backfills only
- No imports from services or models inside migration files
- Backfills always run in batches of 500 rows maximum
- Never edit a migration that has already been applied — create a new one
- Always run on staging before production
