/** Pure statistics over a player's history: { [dayKey]: { completed, score, ... } } */
import { addDays, diffDays } from './daily.js';

export function computeStreaks(history, today) {
  const days = Object.keys(history).filter((k) => history[k]?.completed).sort();
  let longest = 0;
  let run = 0;
  let prev = null;
  for (const d of days) {
    run = prev && diffDays(d, prev) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  // current streak: ends today, or yesterday if today isn't done yet
  let current = 0;
  let cursor = history[today]?.completed ? today : addDays(today, -1);
  while (history[cursor]?.completed) { current++; cursor = addDays(cursor, -1); }
  return { current, longest };
}

export function computeStats(history, today) {
  const games = Object.entries(history).filter(([, g]) => g?.completed).sort(([a], [b]) => a.localeCompare(b));
  const scores = games.map(([, g]) => g.score);
  const { current, longest } = computeStreaks(history, today);
  const tierCounts = {};
  for (const [, g] of games) for (const r of g.rows ?? []) if (r.tierId) tierCounts[r.tierId] = (tierCounts[r.tierId] ?? 0) + 1;
  return {
    played: games.length,
    current,
    longest,
    average: scores.length ? Math.round(scores.reduce((s, x) => s + x, 0) / scores.length) : 0,
    best: scores.length ? Math.max(...scores) : 0,
    tierCounts,
    games: games.map(([dayKey, g]) => ({ dayKey, ...g })),
  };
}
