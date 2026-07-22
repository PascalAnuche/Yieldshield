import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('diagnoses', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table
      .enu('category', ['crop', 'livestock', 'fish', 'pet', 'plant'], {
        useNative: true,
        enumName: 'diagnosis_category',
      })
      .notNullable();
    table.string('species_or_variety', 255).nullable();
    table.string('age', 100).nullable();
    table.text('symptoms_text').nullable();
    table.string('location', 255).nullable();
    table.jsonb('ai_result').nullable();
    table.float('confidence_score').nullable();
    table.jsonb('recommendations').notNullable().defaultTo('[]');
    table.text('outcome_note').nullable();
    table
      .enu('treatment_outcome', ['worked', 'did_not_work', 'in_progress'], {
        useNative: true,
        enumName: 'treatment_outcome',
      })
      .nullable();
    table
      .enu('status', ['pending', 'complete', 'failed', 'referred'], {
        useNative: true,
        enumName: 'diagnosis_status',
      })
      .notNullable()
      .defaultTo('pending');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(['user_id'], 'idx_diagnoses_user_id');
    table.index(['status'], 'idx_diagnoses_status');
    table.index(['created_at'], 'idx_diagnoses_created_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('diagnoses');
  await knex.raw('DROP TYPE IF EXISTS diagnosis_category');
  await knex.raw('DROP TYPE IF EXISTS treatment_outcome');
  await knex.raw('DROP TYPE IF EXISTS diagnosis_status');
}
