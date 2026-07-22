import type { Knex } from 'knex';

/**
 * One-time passcodes for phone/email login. Codes are stored hashed, expire in 5 minutes, are
 * single-use, and rate-limited (.agent/rules/security.md). The raw code is never persisted.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('otp_codes', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('phone_or_email', 255).notNullable();
    table.string('code_hash', 255).notNullable();
    table.integer('attempts').notNullable().defaultTo(0);
    table.boolean('consumed').notNullable().defaultTo(false);
    table.timestamp('expires_at', { useTz: true }).notNullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(['phone_or_email'], 'idx_otp_phone_or_email');
    table.index(['expires_at'], 'idx_otp_expires_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('otp_codes');
}
