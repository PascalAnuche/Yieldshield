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
