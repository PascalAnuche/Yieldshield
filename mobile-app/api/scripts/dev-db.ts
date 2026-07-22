/**
 * Development database — boots an embedded PostgreSQL (real binaries, no Docker/admin required)
 * on port 5433 with a persistent data directory. DEV ONLY; production uses a managed Postgres via
 * DATABASE_URL. Run: `npm run dev:db` (keep it running alongside `npm run dev`).
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';

import EmbeddedPostgres from 'embedded-postgres';

const DATA_DIR = join(process.cwd(), '.pgdata');
const PORT = 5433;
const DB_NAME = 'yieldshield';

async function main(): Promise<void> {
  const pg = new EmbeddedPostgres({
    databaseDir: DATA_DIR,
    user: 'postgres',
    password: 'postgres',
    port: PORT,
    persistent: true,
  });

  if (!existsSync(join(DATA_DIR, 'PG_VERSION'))) {
    console.log('[dev-db] initialising data directory…');
    await pg.initialise();
  }

  await pg.start();
  try {
    await pg.createDatabase(DB_NAME);
    console.log(`[dev-db] created database "${DB_NAME}"`);
  } catch {
    // Already exists — fine.
  }

  console.log(`[dev-db] PostgreSQL ready on port ${PORT} (db: ${DB_NAME})`);

  const stop = async (): Promise<void> => {
    console.log('[dev-db] stopping…');
    await pg.stop();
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
