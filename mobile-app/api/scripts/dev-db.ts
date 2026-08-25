/**
 * Development database — boots an embedded PostgreSQL (real binaries, no Docker/admin required)
 * on port 5433 with a persistent data directory. DEV ONLY; production uses a managed Postgres via
 * DATABASE_URL. Run: `npm run dev:db` (keep it running alongside `npm run dev`).
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';

import EmbeddedPostgres from 'embedded-postgres';
import knex from 'knex';

const DATA_DIR = join(process.cwd(), '.pgdata');
const PORT = 5433;
const DB_NAME = 'yieldshield';

/** Connect to the maintenance database, which always exists. */
const adminConnection = () =>
  knex({
    client: 'pg',
    connection: {
      host: '127.0.0.1',
      port: PORT,
      user: 'postgres',
      password: 'postgres',
      database: 'postgres',
    },
    pool: { min: 0, max: 1 },
  });

/**
 * Create the database as UTF8.
 *
 * initdb picks the cluster locale from the OS, which on Windows means the database would inherit
 * WIN1252 from template1 — and any non-Latin-1 character we store (a "→" in seeded content, or
 * Yorùbá and Igbo diacritics) then fails to insert. Specifying an encoding requires template0.
 */
async function ensureDatabase(): Promise<void> {
  const admin = adminConnection();
  try {
    const { rows } = await admin.raw<{ rows: { encoding: string }[] }>(
      'SELECT pg_encoding_to_char(encoding) AS encoding FROM pg_database WHERE datname = ?',
      [DB_NAME]
    );

    if (rows.length === 0) {
      await admin.raw(
        `CREATE DATABASE "${DB_NAME}" ENCODING 'UTF8' LC_COLLATE 'C' LC_CTYPE 'C' TEMPLATE template0`
      );
      console.log(`[dev-db] created database "${DB_NAME}" (UTF8)`);
      return;
    }

    if (rows[0].encoding !== 'UTF8') {
      console.warn(
        `[dev-db] WARNING: "${DB_NAME}" is ${rows[0].encoding}, not UTF8.\n` +
          `[dev-db] Inserting accented or symbol characters will fail with an encoding error.\n` +
          `[dev-db] To fix (this deletes local dev data): stop this process, delete the .pgdata\n` +
          `[dev-db] folder in api/, then run npm run dev:db again.`
      );
    }
  } finally {
    await admin.destroy();
  }
}

async function main(): Promise<void> {
  const postgres = new EmbeddedPostgres({
    databaseDir: DATA_DIR,
    user: 'postgres',
    password: 'postgres',
    port: PORT,
    persistent: true,
  });

  if (!existsSync(join(DATA_DIR, 'PG_VERSION'))) {
    console.log('[dev-db] initialising data directory…');
    await postgres.initialise();
  }

  await postgres.start();
  await ensureDatabase();

  console.log(`[dev-db] PostgreSQL ready on port ${PORT} (db: ${DB_NAME})`);

  const stop = async (): Promise<void> => {
    console.log('[dev-db] stopping…');
    await postgres.stop();
    process.exit(0);
  };
  process.on('SIGINT', () => void stop());
  process.on('SIGTERM', () => void stop());

  // Keep the process alive alongside the postmaster child.
  setInterval(() => undefined, 1 << 30);
}

main().catch((error) => {
  console.error('[dev-db] failed:', error);
  process.exit(1);
});
