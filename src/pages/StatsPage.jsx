import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { RARITY_TIERS } from '../config.js';
import { addDays, parseDayKey, toDayKey, formatDayKey, challengeNumber } from '../lib/daily.js';
import { maxScore } from '../lib/scoring.js';
import { Chevron, Flame } from '../components/Icons.jsx';

export default function StatsPage() {
  const { stats, today, history } = useApp();

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow text-bolt">Your stats</p>
        <h1 className="display mt-1 text-5xl">Statistics</h1>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="col-span-2 lg:col-span-1"><Tile label="Current streak" value={stats.current} accent icon /></div>
        <Tile label="Longest streak" value={stats.longest} />
        <Tile label="Challenges completed" value={stats.played} />
        <Tile label="Average score" value={stats.average.toLocaleString()} />
        <Tile label="Personal best" value={stats.best.toLocaleString()} />
      </section>

      <Calendar history={history} today={today} />

      {stats.played === 0 ? (
        <div className="card p-8 text-center">
          <p className="display text-3xl">No games yet</p>
          <p className="mt-2 text-mist">Your score history and rarity breakdown will show up here.</p>
          <Link to="/" className="btn btn-primary mt-6">Play today's challenge</Link>
        </div>
      ) : (
        <>
          <ScoreHistory games={stats.games} />
          <RarityBreakdown counts={stats.tierCounts} />
        </>
      )}

      <p className="text-center text-xs text-haze">Stats are saved on this device. Sign-in to sync across devices is planned.</p>
    </div>
  );
}

function Tile({ label, value, sub, accent, icon }) {
  return (
    <div className={`card h-full p-4 sm:p-5 ${accent ? 'ring-1 ring-sun/30' : ''}`}>
      <p className="eyebrow text-[11px]">{label}</p>
      <p className={`mt-2 flex items-center gap-2 font-display text-5xl font-extrabold italic leading-none ${accent ? 'text-sun' : ''}`}>
        {icon && <Flame width={30} height={30} />}{value}
      </p>
      {sub && <p className="mt-1.5 text-xs text-haze">{sub}</p>}
    </div>
  );
}

/* ------------------------------ Calendar ------------------------------ */

function Calendar({ history, today }) {
  const [offset, setOffset] = useState(0);
  const base = parseDayKey(today);
  const month = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + offset, 1));
  const first = toDayKey(month);
  const daysInMonth = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
  const lead = (month.getUTCDay() + 6) % 7; // Monday first
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => addDays(first, i))];
  const monthLabel = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const played = cells.filter((d) => d && history[d]?.completed).length;

  return (
    <section className="card p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="display text-2xl">{monthLabel}</h2>
          <p className="text-xs text-haze">{played} {played === 1 ? 'challenge' : 'challenges'} completed</p>
        </div>
        <div className="flex gap-1">
          <NavBtn label="Previous month" onClick={() => setOffset((o) => o - 1)}><Chevron className="rotate-180" /></NavBtn>
          <NavBtn label="Next month" onClick={() => setOffset((o) => o + 1)} disabled={offset >= 0}><Chevron /></NavBtn>
        </div>
      </div>
      <div className="mx-auto grid max-w-md grid-cols-7 gap-1.5 text-center">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="pb-1 text-[11px] font-bold text-haze">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={`x${i}`} />;
          const g = history[d];
          const isToday = d === today;
          const future = d > today;
          const day = Number(d.slice(8));
          const inner = (
            <span className={`relative flex aspect-square flex-col items-center justify-center rounded-lg text-sm font-semibold transition-transform
              ${g?.completed ? 'bg-sun text-ink-950 hover:scale-105' : future || challengeNumber(d) < 1 ? 'text-ink-600' : 'bg-ink-850 text-haze'}
              ${isToday ? 'ring-2 ring-bolt ring-offset-2 ring-offset-ink-900' : ''}`}>
              {day}
              {g?.completed && <span className="hidden text-[10px] font-bold leading-none opacity-70 sm:block">{g.score}</span>}
            </span>
          );
          return g?.completed
            ? <Link key={d} to={`/results/${d}`} title={`${formatDayKey(d)}: ${g.score} pts`}>{inner}</Link>
            : <span key={d} title={formatDayKey(d)}>{inner}</span>;
        })}
      </div>
    </section>
  );
}

function NavBtn({ label, children, ...rest }) {
  return (
    <button type="button" aria-label={label} className="grid h-9 w-9 place-items-center rounded-lg text-mist hover:bg-white/[0.08] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent" {...rest}>
      {children}
    </button>
  );
}

/* --------------------------- Score history chart --------------------------- */

function ScoreHistory({ games }) {
  const recent = games.slice(-21);
  const [hover, setHover] = useState(null);
  const [table, setTable] = useState(false);
  const yMax = useMemo(() => {
    const m = Math.max(...recent.map((g) => g.score), 100);
    return Math.ceil(m / 200) * 200;
  }, [recent]);
  const ticks = [0, yMax / 2, yMax];
  const h = hover != null ? recent[hover] : null;

  return (
    <section className="card p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="display text-2xl">Score history</h2>
          <p className="text-xs text-haze">Last {recent.length} {recent.length === 1 ? 'game' : 'games'} · max {maxScore(7).toLocaleString()} per day</p>
        </div>
        <button type="button" onClick={() => setTable((t) => !t)} className="text-xs font-semibold text-mist hover:text-white">{table ? 'Show chart' : 'Show table'}</button>
      </div>

      {table ? (
        <table className="w-full text-sm">
          <thead><tr className="text-left text-[11px] uppercase tracking-wider text-haze"><th className="py-1.5 font-bold">Date</th><th className="font-bold">#</th><th className="text-right font-bold">Score</th></tr></thead>
          <tbody>
            {[...recent].reverse().map((g) => (
              <tr key={g.dayKey} className="border-t border-white/[0.05]">
                <td className="py-2 text-mist">{formatDayKey(g.dayKey, { month: 'short', day: 'numeric' })}</td>
                <td className="text-haze">{g.number}</td>
                <td className="text-right font-semibold tabular-nums">{g.score.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative">
          <div className="relative ml-9 h-44" onMouseLeave={() => setHover(null)}>
            {ticks.map((t) => (
              <div key={t} className="absolute inset-x-0 border-t border-white/[0.06]" style={{ bottom: `${(t / yMax) * 100}%` }}>
                <span className="absolute -left-9 -top-2 w-7 text-right text-[10px] tabular-nums text-haze">{t}</span>
              </div>
            ))}
            <div className="absolute inset-0 flex items-end gap-[2px]">
              {recent.map((g, i) => (
                <button key={g.dayKey} type="button" aria-label={`${formatDayKey(g.dayKey, { month: 'short', day: 'numeric' })}: ${g.score} points`}
                  onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                  className="group flex h-full max-w-10 flex-1 items-end outline-none">
                  <span className={`block w-full rounded-t-[4px] transition-colors ${hover === i ? 'bg-sun' : 'bg-bolt-deep group-hover:bg-bolt'}`}
                    style={{ height: `${Math.max(1, (g.score / yMax) * 100)}%` }} />
                </button>
              ))}
            </div>
            {h && (
              <div className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-white px-3 py-2 text-xs text-ink-950 shadow-xl"
                style={{ left: `${((hover + 0.5) / recent.length) * 100}%` }}>
                <p className="font-semibold">{formatDayKey(h.dayKey, { month: 'short', day: 'numeric' })} · #{h.number}</p>
                <p className="font-display text-lg font-extrabold italic leading-tight">{h.score.toLocaleString()} pts</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/* --------------------------- Rarity breakdown --------------------------- */

function RarityBreakdown({ counts }) {
  const total = RARITY_TIERS.reduce((s, t) => s + (counts[t.id] ?? 0), 0);
  const max = Math.max(1, ...RARITY_TIERS.map((t) => counts[t.id] ?? 0));
  return (
    <section className="card p-4 sm:p-6">
      <h2 className="display text-2xl">Answers by rarity</h2>
      <p className="mb-4 text-xs text-haze">{total} accepted answers across all games</p>
      <ul className="space-y-2.5">
        {RARITY_TIERS.map((t) => {
          const c = counts[t.id] ?? 0;
          return (
            <li key={t.id} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-sm">
              <span className="font-display font-extrabold uppercase italic tracking-wide text-mist">{t.label}</span>
              <span className="h-3 rounded-r-[4px] bg-white/[0.04]">
                <span className="block h-full rounded-r-[4px]" style={{ width: `${c ? Math.max(3, (c / max) * 100) : 0}%`, background: t.color }} title={`${t.label}: ${c}`} />
              </span>
              <span className="text-right font-semibold tabular-nums">{c}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
