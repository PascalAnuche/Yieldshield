import type { Knex } from 'knex';

/**
 * Subscription state per user, driven by verified payments and processor webhooks
 * (.agent/skills/payment-integration/SKILL.md). Tier on `users` is the access source of truth;
 * this table holds the billing lifecycle detail.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('subscriptions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('user_id')
      .notNullable()
      .unique()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table.string('plan', 50).nullable();
    table.string('processor', 20).nullable();
    table.string('processor_reference', 255).nullable();
    table.string('status', 30).notNullable().defaultTo('inactive');
    table.boolean('cancel_at_period_end').notNullable().defaultTo(false);
    table.timestamp('current_period_end', { useTz: true }).nullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(['status'], 'idx_subscriptions_status');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('subscriptions');
}
