import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('feedback', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('diagnosis_id')
      .notNullable()
      .references('id')
      .inTable('diagnoses')
      .onDelete('CASCADE');
    // Nullable to support anonymous feedback (.agent/skills/data-migration-runner/SKILL.md).
    table.uuid('user_id').nullable().references('id').inTable('users').onDelete('SET NULL');
    table
      .enu('accuracy_rating', ['correct', 'incorrect', 'unsure'], {
        useNative: true,
        enumName: 'accuracy_rating',
      })
      .notNullable();
    table
      .enu('treatment_outcome', ['worked', 'did_not_work', 'in_progress'], {
        useNative: true,
        existingType: true,
        enumName: 'treatment_outcome',
      })
      .nullable();
    table.timestamp('submitted_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(['diagnosis_id'], 'idx_feedback_diagnosis_id');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('feedback');
  await knex.raw('DROP TYPE IF EXISTS accuracy_rating');
}
