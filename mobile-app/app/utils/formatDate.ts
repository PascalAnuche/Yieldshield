/**
 * Date formatting helpers. Pure functions, no side effects (.agent/rules/architecture.md).
 * Relative labels are localized via the i18n layer.
 */

import { Language } from '@shared/constants/ENUMS';

import { translate } from './i18n';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Human-friendly relative date, e.g. "just now", "3h ago", "2d ago", or a short date — in the
 *  given language. Numeric units (m/h/d) are kept; only the words are localized. */
export function formatRelativeDate(iso: string, language: Language = Language.EN, now: number = Date.now()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diff = now - then;

  if (diff < MINUTE) return translate(language, 'date.justNow');
  const ago = translate(language, 'date.ago');
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m ${ago}`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h ${ago}`;
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)}d ${ago}`;

  return new Date(then).toLocaleDateString();
}

/**
 * When a reminder is due, phrased forwards rather than backwards: "Overdue", "Today", "Tomorrow",
 * "in 4 days", or a date. A schedule is read to decide what to do next, so a relative-past label
 * ("2d ago") would be the wrong way round.
 */
export function formatReminderDue(
  iso: string,
  language: Language = Language.EN,
  now: number = Date.now()
): string {
  const due = new Date(iso).getTime();
  if (Number.isNaN(due)) return '';

  // Compare by calendar day, so 23:00 today and 01:00 tomorrow don't both read as "in 0 days".
  const startOfDay = (ms: number) => {
    const d = new Date(ms);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
  const days = Math.round((startOfDay(due) - startOfDay(now)) / DAY);

  if (due < now && days <= 0) return translate(language, 'reminders.due.overdue');
  if (days === 0) return translate(language, 'reminders.due.today');
  if (days === 1) return translate(language, 'reminders.due.tomorrow');
  if (days > 1 && days <= 14) return translate(language, 'reminders.due.inDays', { count: String(days) });

  return new Date(due).toLocaleDateString();
}
