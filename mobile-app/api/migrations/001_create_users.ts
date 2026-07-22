import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.raw('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');

  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('name', 255).notNullable();
    table.string('phone_or_email', 255).nullable().unique();
    table
      .enu('role', ['farmer', 'animal_rearer', 'vet', 'plant_owner', 'pet_owner', 'fish_farmer'], {
        useNative: true,
        enumName: 'user_role',
      })
      .notNullable();
    table.string('location', 255).nullable();
    table.string('language', 10).notNullable().defaultTo('en');
    table.jsonb('farm_types').notNullable().defaultTo('[]');
    table
      .enu('tier', ['free', 'premium', 'institutional'], { useNative: true, enumName: 'access_tier' })
      .notNullable()
      .defaultTo('free');
    table.boolean('is_guest').notNullable().defaultTo(false);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    // Index: login lookup (unique index already created by .unique() above)
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('users');
  await knex.raw('DROP TYPE IF EXISTS user_role');
  await knex.raw('DROP TYPE IF EXISTS access_tier');
}
