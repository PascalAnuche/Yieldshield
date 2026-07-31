import type { Knex } from 'knex';

/**
 * Medication and care reminders — a pet's deworming course, a plant's weekly feed, a follow-up
 * treatment after a diagnosis. A reminder is the schedule; the notification it produces when due
 * is the message the user reads (.agent/skills/data-migration-runner/SKILL.md).
 *
 * Also widens `notifications` so a notification can carry a headline and a fuller body, and can
 * point back at whatever produced it. Existing rows keep working: both columns are nullable and
 * the list falls back to `message`.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('reminders', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.string('title', 120).notNullable();
    /** What the reminder is for — a pet's name, a crop, a plant. Optional free text. */
    table.string('subject', 120).nullable();
    table.text('notes').nullable();

    table
      .enu('kind', ['medication', 'vaccination', 'feeding', 'watering', 'treatment', 'checkup'], {
        useNative: true,
        enumName: 'reminder_kind',
      })
      .notNullable();

    /** How often it comes back round. 'once' fires a single time then deactivates. */
    table
      .enu('repeat', ['once', 'daily', 'weekly', 'fortnightly', 'monthly'], {
        useNative: true,
        enumName: 'reminder_repeat',
      })
      .notNullable()
      .defaultTo('once');

    table.timestamp('due_at', { useTz: true }).notNullable();
    /** Set when a notification was last produced, so the same due date can't fire twice. */
    table.timestamp('last_fired_at', { useTz: true }).nullable();
    table.boolean('is_active').notNullable().defaultTo(true);

    /** Optional link to the diagnosis that prompted this reminder. */
    table.uuid('diagnosis_id').nullable().references('id').inTable('diagnoses').onDelete('SET NULL');

    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    // The due-reminder sweep reads exactly this shape.
    table.index(['user_id', 'is_active', 'due_at'], 'idx_reminders_user_due');
  });

  await knex.schema.alterTable('notifications', (table) => {
    table.string('title', 160).nullable();
    table.text('body').nullable();
    table.uuid('reminder_id').nullable().references('id').inTable('reminders').onDelete('CASCADE');
    table.uuid('diagnosis_id').nullable().references('id').inTable('diagnoses').onDelete('SET NULL');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('notifications', (table) => {
    table.dropColumn('title');
    table.dropColumn('body');
    table.dropColumn('reminder_id');
    table.dropColumn('diagnosis_id');
  });
  await knex.schema.dropTableIfExists('reminders');
  await knex.raw('DROP TYPE IF EXISTS reminder_kind');
  await knex.raw('DROP TYPE IF EXISTS reminder_repeat');
}
