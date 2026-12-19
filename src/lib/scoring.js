/** Rarity scoring. Thresholds and points live in config.js. */
import { RARITY_TIERS, SKIPPED_EMOJI } from '../config.js';

export function tierForPct(pct) {
  return RARITY_TIERS.find((t) => pct <= t.maxPct) ?? RARITY_TIERS[RARITY_TIERS.length - 1];
}

/** @param count players who gave this answer (including you); total = players who answered the question */
export function scoreAnswer(count, total) {
  if (!total || !count) return { pct: 0, tier: RARITY_TIERS[0], points: RARITY_TIERS[0].points };
  const pct = (count / total) * 100;
  const tier = tierForPct(pct);
  return { pct, tier, points: tier.points };
}

export const maxScore = (n) => n * RARITY_TIERS[0].points;

export function buildShareText({ number, total, rows, url, depthLine }) {
  const grid = rows.map((r) => (r.skipped ? SKIPPED_EMOJI : r.tier.emoji)).join('');
  return [`Fortnillion #${number}`, `${grid}  ${total.toLocaleString()} pts`, depthLine, url].filter(Boolean).join('\n');
}
