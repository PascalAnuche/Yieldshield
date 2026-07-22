import type { Knex } from 'knex';

/**
 * Chat message history (API.md GET /chat/history — premium). Stores both the user message and the
 * assistant reply. Optional link to a diagnosis for context.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('chat_messages', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('diagnosis_id').nullable().references('id').inTable('diagnoses').onDelete('SET NULL');
    table.enu('role', ['user', 'assistant'], { useNative: true, enumName: 'chat_role' }).notNullable();
    table.text('message').notNullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(['user_id', 'created_at'], 'idx_chat_messages_user_created');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('chat_messages');
  await knex.raw('DROP TYPE IF EXISTS chat_role');
}
