/**
 * Per-day game state and results. State shape:
 *  { dayKey, entries: { [questionId]: { status: 'accepted'|'skipped', answerId?, name?, identity?, input? } }, submittedAt? }
 *
 * NOTE: scoring here is for display. Authoritative scores must be recomputed
 * server-side from raw submissions before they reach a global leaderboard.
 */
import { storage } from './storage.js';
import { getDailyChallenge } from '../lib/challenge.js';
import { findAnswerById } from '../lib/answers.js';
import { scoreAnswer } from '../lib/scoring.js';
import { getQuestionStats } from './community.js';

const key = (dayKey) => `game:${dayKey}`;

export function loadGame(dayKey) {
  return storage.get(key(dayKey), { dayKey, entries: {}, submittedAt: null });
}

export function saveGame(state) {
  storage.set(key(state.dayKey), state);
}

export function getHistory() {
  return storage.get('history', {});
}

export async function computeResults(dayKey) {
  const state = loadGame(dayKey);
  const { questions, number } = getDailyChallenge(dayKey);
  const rows = await Promise.all(
    questions.map(async (question, i) => {
      const entry = state.entries[question.id];
      const accepted = entry?.status === 'accepted' && findAnswerById(question, entry.answerId);
      const stats = await getQuestionStats(dayKey, question, accepted ? entry.answerId : null);
      if (!accepted) return { index: i, question, skipped: true, points: 0, stats };
      const count = stats.countFor(entry.answerId);
      const s = scoreAnswer(count, stats.total);
      return { index: i, question, skipped: false, answerId: entry.answerId, name: accepted.name, count, ...s, stats };
    }),
  );
  const total = rows.reduce((sum, r) => sum + r.points, 0);
  return { dayKey, number, rows, total, submittedAt: state.submittedAt };
}

/** Lock in the day: marks submitted and records a compact entry in history. */
export async function submitGame(dayKey) {
  const state = loadGame(dayKey);
  if (!state.submittedAt) {
    state.submittedAt = new Date().toISOString();
    saveGame(state);
  }
  const results = await computeResults(dayKey);
  const history = getHistory();
  history[dayKey] = {
    completed: true,
    score: results.total,
    number: results.number,
    rows: results.rows.map((r) => ({ qid: r.question.id, skipped: r.skipped, tierId: r.tier?.id ?? null, points: r.points, name: r.name ?? null })),
  };
  storage.set('history', history);
  return results;
}
