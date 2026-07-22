import type { Knex } from 'knex';

/**
 * Refresh-token sessions. Refresh tokens are rotated on every use and a reused token invalidates
 * the whole session; logout invalidates server-side (.agent/rules/security.md). Only a hash of
 * the refresh token is stored.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('sessions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('refresh_token_hash', 255).notNullable();
    table.boolean('revoked').notNullable().defaultTo(false);
    table.timestamp('expires_at', { useTz: true }).notNullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('rotated_at', { useTz: true }).nullable();

    table.index(['user_id'], 'idx_sessions_user_id');
    table.index(['refresh_token_hash'], 'idx_sessions_refresh_hash');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('sessions');
}
