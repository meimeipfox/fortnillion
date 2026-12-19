/**
 * Daily identifiers. Everything is UTC, so every player worldwide is on the same
 * challenge at the same moment, and it resets at 00:00 UTC.
 */
import { LAUNCH_DATE } from '../config.js';

const DAY_MS = 86_400_000;

export const toDayKey = (date) => date.toISOString().slice(0, 10);

export function parseDayKey(dayKey) {
  const [y, m, d] = dayKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export const isValidDayKey = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && toDayKey(parseDayKey(s)) === s;

export function addDays(dayKey, n) {
  return toDayKey(new Date(parseDayKey(dayKey).getTime() + n * DAY_MS));
}

export function diffDays(a, b) {
  return Math.round((parseDayKey(a) - parseDayKey(b)) / DAY_MS);
}

/** Challenge #1 is LAUNCH_DATE. */
export const challengeNumber = (dayKey) => diffDays(dayKey, LAUNCH_DATE) + 1;

export const todayKey = (now = new Date()) => toDayKey(now);

export function msUntilReset(now = new Date()) {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return next - now.getTime();
}

export function formatDayKey(dayKey, opts = { weekday: 'long', month: 'long', day: 'numeric' }) {
  return parseDayKey(dayKey).toLocaleDateString(undefined, { ...opts, timeZone: 'UTC' });
}

/** Monday-based ISO-ish week key, e.g. "2026-12-14" (the Monday). */
export function weekStart(dayKey) {
  const dow = (parseDayKey(dayKey).getUTCDay() + 6) % 7; // Mon=0
  return addDays(dayKey, -dow);
}
