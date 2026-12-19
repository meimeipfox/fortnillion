import { RARITY_TIERS, QUESTIONS_PER_DAY } from '../config.js';
import { maxScore } from '../lib/scoring.js';

export const STEPS = [
  ['Drop in', `Every day at 00:00 UTC everyone gets the same ${QUESTIONS_PER_DAY} prompts, like "Name a Marvel skin" or "Name a Fortnite vehicle".`],
  ['One answer each', 'Type one answer per prompt. Spelling slips and nicknames are fine. If it isn’t recognised, try again. Stuck? Skip and come back before you lock in.'],
  ['Think rare', 'Once everyone has played, each answer is ranked by how many players gave it. The fewer, the better.'],
  ['Open your loot', 'Lock in to reveal each answer’s rarity, your score and how everyone else answered. Then share your grid.'],
];

export function Steps({ compact = false }) {
  return (
    <ol className={`grid gap-3 ${compact ? '' : 'sm:grid-cols-2'}`}>
      {STEPS.map(([t, d], i) => (
        <li key={t} className={`flex gap-3 ${compact ? '' : 'card p-5'}`}>
          <span className="display grid h-8 w-8 shrink-0 -skew-x-6 place-items-center rounded-md bg-bolt text-base text-ink-950">{i + 1}</span>
          <div>
            <h3 className="font-display text-xl font-extrabold uppercase italic leading-tight">{t}</h3>
            <p className="mt-0.5 text-sm leading-relaxed text-mist">{d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function RarityTable() {
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-white/[0.06]">
      <table className="w-full text-sm">
        <thead className="bg-ink-950/60 text-left text-[11px] uppercase tracking-wider text-haze">
          <tr><th className="px-4 py-2.5 font-bold">Rarity</th><th className="px-4 font-bold">Players who said it</th><th className="px-4 text-right font-bold">Points</th></tr>
        </thead>
        <tbody>
          {RARITY_TIERS.map((t, i) => {
            const prev = RARITY_TIERS[i - 1];
            const range = i === 0 ? `under ${t.maxPct}%` : t.maxPct >= 100 ? `over ${prev.maxPct}%` : `${prev.maxPct}–${t.maxPct}%`;
            return (
              <tr key={t.id} className="border-t border-white/[0.05]">
                <td className="px-4 py-2.5"><span className="inline-flex items-center gap-2 font-display text-base font-extrabold uppercase italic" style={{ color: t.color }}><span className="h-2.5 w-2.5 rotate-45 rounded-[2px]" style={{ background: t.color }} />{t.label}</span></td>
                <td className="px-4 text-mist">{range}</td>
                <td className="px-4 text-right font-display text-lg font-extrabold italic">{t.points}</td>
              </tr>
            );
          })}
          <tr className="border-t border-white/[0.05]"><td className="px-4 py-2.5 text-haze">Skipped</td><td className="px-4 text-haze">n/a</td><td className="px-4 text-right font-display text-lg font-extrabold italic text-haze">0</td></tr>
        </tbody>
      </table>
      <p className="bg-ink-950/60 px-4 py-2.5 text-xs text-haze">Max score: {maxScore(QUESTIONS_PER_DAY).toLocaleString()} (all Legendary).</p>
    </div>
  );
}
