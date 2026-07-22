/**
 * Shared Knex instance. The connection string is read once from validated config and injected;
 * no module reads process.env directly (.agent/rules/architecture.md).
 */

import knexFactory, { type Knex } from 'knex';

import { loadConfig } from '../config/env';
import { buildConnection } from './connection';

const config = loadConfig();

export const db: Knex = knexFactory({
  client: 'pg',
  connection: buildConnection(config.DATABASE_URL),
  pool: { min: 2, max: 10 },
});
