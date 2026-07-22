/**
 * Knex configuration. Migrations are sequential `NNN_verb_subject.ts` files in `migrations/`
 * (.agent/skills/data-migration-runner/SKILL.md). The connection is read from validated config.
 */

import type { Knex } from 'knex';

import { loadConfig } from './config/env';

const config = loadConfig();

const knexConfig: Knex.Config = {
  client: 'pg',
  connection: config.DATABASE_URL,
  migrations: {
    directory: './migrations',
    extension: 'ts',
    loadExtensions: ['.ts'],
  },
  pool: { min: 2, max: 10 },
};

export default knexConfig;
