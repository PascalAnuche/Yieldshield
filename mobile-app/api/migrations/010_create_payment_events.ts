import type { Knex } from 'knex';

/**
 * Append-only payment event log. Every payment event is logged with processor reference, amount,
 * currency, plan, and status — never card data (.agent/skills/payment-integration/SKILL.md).
 * `processor_event_id` is unique so duplicate webhook deliveries are idempotent.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('payment_events', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('processor', 20).notNullable();
    table.string('processor_event_id', 255).nullable().unique();
    table.string('processor_reference', 255).nullable();
    table.string('event_type', 60).notNullable();
    table.uuid('user_id').nullable().references('id').inTable('users').onDelete('SET NULL');
    table.bigInteger('amount').nullable();
    table.string('currency', 10).nullable();
    table.string('plan', 50).nullable();
    table.string('status', 20).notNullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(['user_id'], 'idx_payment_events_user_id');
    table.index(['processor_reference'], 'idx_payment_events_reference');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('payment_events');
}
