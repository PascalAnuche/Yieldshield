/**
 * Shared Postgres connection settings for knex (server + migrations). Hosted Postgres poolers
 * (Supabase et al.) sit behind a provider CA that Node's default trust store rejects, so TLS is
 * enabled without chain verification for those URLs — the standard node-pg + Supabase setup.
 * TODO [YS-140]: pin the provider CA certificate instead of skipping verification.
 */

import type { Knex } from 'knex';

export function buildConnection(databaseUrl: string): Knex.Config['connection'] {
  const needsTls = /sslmode=|supabase\.(com|co)/.test(databaseUrl);
  if (!needsTls) return databaseUrl;
  // Strip sslmode from the URL — pg gives the URL parameter precedence over the ssl object,
  // and sslmode=require currently verifies the chain (which the provider CA fails).
  const withoutSslMode = databaseUrl.replace(/([?&])sslmode=[^&]*(&?)/, (_m, sep, tail) =>
    tail ? sep : ''
  );
  return {
    connectionString: withoutSslMode,
    ssl: { rejectUnauthorized: false },
  };
}
