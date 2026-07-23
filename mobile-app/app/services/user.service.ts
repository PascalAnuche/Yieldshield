/**
 * Frontend user/profile service. Calls the API and maps responses; no business logic, no rendering
 * (.agent/rules/architecture.md). Persisting profile fields (language, role, …) so choices survive
 * across logins goes through here.
 */

import type { ServiceResult } from '@shared/types/api.types';
import type { AuthUser, User } from '@shared/types/user.types';
import type { UpdateUserInput } from '@shared/validation/user.validation';

import { request } from './apiClient';

/** Narrow the full API user to the compact session shape the app keeps in context. */
function toAuthUser(user: User): AuthUser {
  return { id: user.id, name: user.name, role: user.role, tier: user.tier, language: user.language };
}

export const userService = {
  async updateProfile(input: UpdateUserInput): Promise<ServiceResult<AuthUser>> {
    const result = await request<User>('/users/me', { method: 'PATCH', body: input });
    if (result.error) return { data: null, error: result.error };
    return { data: toAuthUser(result.data), error: null };
  },
};
