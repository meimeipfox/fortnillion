/**
 * SAMPLE DATA. Simulates how a crowd might answer a question, using each answer's
 * popularity weight. Deterministic per day + question, so it's stable across reloads.
 * Replaced by real aggregate counts once a backend exists (see services/community.js).
 */
import { getAcceptedAnswers } from './answers.js';
import { seededRng } from './rng.js';

const CONCENTRATION = 2.0; // >1 makes popular answers dominate more

export function simulatedPlayerCount(dayKey) {
  const rng = seededRng(`players:${dayKey}`);
  return 900 + Math.floor(rng() * 1600);
}

export function simulateQuestion(dayKey, question) {
  const rng = seededRng(`sim:${dayKey}:${question.id}`);
  const players = simulatedPlayerCount(dayKey);
  const answered = Math.round(players * (0.9 + rng() * 0.08));
  const { answers } = getAcceptedAnswers(question);
  const scored = answers.map((a) => ({ id: a.id, w: Math.pow(a.weight, CONCENTRATION) * (0.6 + rng() * 0.8) }));
  const sum = scored.reduce((s, x) => s + x.w, 0);
  const counts = {};
  let total = 0;
  for (const { id, w } of scored) {
    const expected = (answered * w) / sum;
    // stochastic rounding keeps the long tail at 0–2 players
    const c = Math.floor(expected) + (rng() < expected % 1 ? 1 : 0);
    if (c > 0) { counts[id] = c; total += c; }
  }
  return { players, total, counts };
}
