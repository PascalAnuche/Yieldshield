import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('images', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('diagnosis_id')
      .notNullable()
      .references('id')
      .inTable('diagnoses')
      .onDelete('CASCADE');
    table.string('file_url', 2048).notNullable();
    table.string('file_format', 10).notNullable();
    table.float('quality_score').nullable();
    table
      .enu('upload_status', ['uploaded', 'queued', 'failed'], {
        useNative: true,
        enumName: 'image_upload_status',
      })
      .notNullable()
      .defaultTo('queued');
    table.timestamp('uploaded_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(['diagnosis_id'], 'idx_images_diagnosis_id');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('images');
  await knex.raw('DROP TYPE IF EXISTS image_upload_status');
}
