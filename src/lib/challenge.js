/**
 * Daily challenge generation: seeded by the day key, so every client (and later the
 * server) picks the same 7 questions in the same order.
 */
import { QUESTIONS } from '../data/questions.js';
import { QUESTIONS_PER_DAY } from '../config.js';
import { seededRng, shuffle } from './rng.js';
import { challengeNumber } from './daily.js';

const SALT = 'fortnillion-v1';

export function getDailyChallenge(dayKey) {
  const rng = seededRng(`${SALT}:${dayKey}`);
  const picked = [];
  const usedGroups = new Set();
  for (const q of shuffle(QUESTIONS, rng)) {
    if (usedGroups.has(q.group)) continue;
    usedGroups.add(q.group);
    picked.push(q);
    if (picked.length === QUESTIONS_PER_DAY) break;
  }
  return { dayKey, number: challengeNumber(dayKey), questions: picked };
}
