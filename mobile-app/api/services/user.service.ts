/**
 * User service. Owns profile reads and updates. Business logic only — no HTTP concerns
 * (.agent/rules/architecture.md).
 */

import type { User } from '@shared/types/user.types';
import type { UpdateUserInput } from '@shared/validation/user.validation';

import { db } from '../db/knex';
import { TABLES, type UserRow } from '../models/tables';
import { AppError } from '../utils/AppError';

function toUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    phone_or_email: row.phone_or_email,
    role: row.role,
    location: row.location,
    language: row.language,
    farm_types: row.farm_types,
    tier: row.tier,
    is_guest: row.is_guest,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export const userService = {
  async getById(userId: string): Promise<User> {
    const row = await db<UserRow>(TABLES.USERS).where({ id: userId }).first();
    if (!row) throw AppError.notFound('Account not found.');
    return toUser(row);
  },

  async update(userId: string, input: UpdateUserInput): Promise<User> {
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.name !== undefined) patch.name = input.name;
    if (input.location !== undefined) patch.location = input.location;
    if (input.language !== undefined) patch.language = input.language;
    if (input.role !== undefined) patch.role = input.role;
    if (input.farm_types !== undefined) patch.farm_types = JSON.stringify(input.farm_types);

    const [row] = await db<UserRow>(TABLES.USERS)
      .where({ id: userId })
      .update(patch)
      .returning('*');
    if (!row) throw AppError.notFound('Account not found.');
    return toUser(row);
  },
};
