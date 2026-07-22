import type { Knex } from 'knex';

/**
 * Per-user notification toggles (API.md PATCH /notifications/preferences). One row per user;
 * defaults match the spec (re_diagnosis off, everything else on).
 */
export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('notification_preferences', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('user_id')
      .notNullable()
      .unique()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table.boolean('outbreak_alert').notNullable().defaultTo(true);
    table.boolean('vaccination_reminder').notNullable().defaultTo(true);
    table.boolean('treatment_followup').notNullable().defaultTo(true);
    table.boolean('re_diagnosis').notNullable().defaultTo(false);
    table.boolean('seasonal').notNullable().defaultTo(true);
    table.boolean('system').notNullable().defaultTo(true);
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('notification_preferences');
}
