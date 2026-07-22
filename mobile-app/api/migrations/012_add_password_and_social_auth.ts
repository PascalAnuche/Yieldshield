import type { Knex } from 'knex';

/**
 * Email/password and social sign-in support. `password_hash` is set only for email accounts;
 * social accounts carry `auth_provider` + `provider_subject` (unique per provider). `phone` is the
 * optional contact number collected at sign-up — `phone_or_email` remains the login identifier.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('users', (table) => {
    table.string('password_hash', 255).nullable();
    table.string('phone', 32).nullable();
    table.string('auth_provider', 32).nullable();
    table.string('provider_subject', 255).nullable();
    table.unique(['auth_provider', 'provider_subject']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('users', (table) => {
    table.dropUnique(['auth_provider', 'provider_subject']);
    table.dropColumn('password_hash');
    table.dropColumn('phone');
    table.dropColumn('auth_provider');
    table.dropColumn('provider_subject');
  });
}
