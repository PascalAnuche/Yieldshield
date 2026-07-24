/**
 * Display-name helpers. The app greets users by first name only — never a full email address —
 * whether the account was created with email (a full name is provided) or a social provider
 * (which may only hand back an email). Pure functions (.agent/rules/architecture.md).
 */

/**
 * First name for greetings and avatars: the first token of a real name, or a cleaned email
 * local-part when only an email-like value is available (e.g. "john.doe@mail.com" → "John").
 * Falls back to `fallback` when there is nothing usable.
 */
export function firstNameFrom(name?: string | null, fallback = 'there'): string {
  const trimmed = name?.trim();
  if (!trimmed) return fallback;
  // Email-like value: use the part before "@" so the domain never shows.
  const base = trimmed.includes('@') ? trimmed.split('@')[0] : trimmed;
  // First token, splitting on spaces and common email separators (john.doe → John).
  const token = base.split(/[\s._-]+/).filter(Boolean)[0];
  if (!token) return fallback;
  return token.charAt(0).toUpperCase() + token.slice(1);
}
