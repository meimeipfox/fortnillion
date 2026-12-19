import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { computeResults, loadGame } from '../services/game.js';
import { getDailyRank } from '../services/leaderboard.js';
import { COMMUNITY_IS_SIMULATED } from '../services/community.js';
import { buildShareText, maxScore } from '../lib/scoring.js';
import { formatDayKey, isValidDayKey } from '../lib/daily.js';
import { HIDE_RARITY_UNTIL_DAY_END, SKIPPED_EMOJI } from '../config.js';
import RarityBadge from '../components/RarityBadge.jsx';
import Countdown from '../components/Countdown.jsx';
import { Share, Chevron, Flame, Lock, Trophy } from '../components/Icons.jsx';

const STAGGER = 260;

export default function ResultsPage() {
  const { dayKey: param } = useParams();
  const { today, stats, toast } = useApp();
  const { state } = useLocation();
  const dayKey = param && isValidDayKey(param) ? param : today;
  const isToday = dayKey === today;
  const submitted = Boolean(loadGame(dayKey).submittedAt);

  const [results, setResults] = useState(null);
  const [rank, setRank] = useState(null);
  const [reveal] = useState(Boolean(state?.reveal));

  useEffect(() => {
    if (!submitted) return;
    let live = true;
    computeResults(dayKey).then(async (r) => {
      if (!live) return;
      setResults(r);
      setRank(await getDailyRank(dayKey, r.total));
    });
    return () => { live = false; };
  }, [dayKey, submitted]);

  if (!submitted) {
    if (isToday) return <Navigate to="/" replace />;
    return (
      <div className="card p-10 text-center">
        <p className="display text-4xl">No game on {formatDayKey(dayKey, { month: 'long', day: 'numeric' })}</p>
        <Link to="/" className="btn btn-primary mt-6">Play today's challenge</Link>
      </div>
    );
  }
  if (!results) return <div className="py-24 text-center text-haze">Loading results…</div>;

  const hidden = HIDE_RARITY_UNTIL_DAY_END && isToday;
  const baseDelay = reveal ? 400 : 0;

  const share = async () => {
    const text = buildShareText({
      number: results.number,
      total: results.total,
      rows: results.rows,
      url: window.location.origin,
    });
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); toast('Results copied to clipboard'); }
    } catch (e) {
      if (e?.name !== 'AbortError') toast('Couldn’t share. Try again.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Hero */}
      <section className="card relative overflow-hidden">
        <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-bolt via-volt to-sun" />
        <div className="px-5 pb-6 pt-8 text-center sm:px-8 sm:pt-10">
          <p className="eyebrow text-bolt">Challenge #{results.number} · {formatDayKey(dayKey, { month: 'short', day: 'numeric' })}</p>
          {hidden ? (
            <>
              <p className="display mt-4 text-6xl">Locked in</p>
              <p className="mx-auto mt-3 max-w-sm text-mist">Rarity and points are revealed when today's challenge ends.</p>
              <p className="display mt-4 text-4xl text-sun"><Countdown /></p>
            </>
          ) : (
            <>
              <p className="display mt-3 text-[88px] leading-none text-sun sm:text-[120px]">
                <CountUp value={results.total} delay={reveal ? baseDelay + STAGGER * 7 : 0} />
              </p>
              <p className="mt-1 text-mist">points <span className="text-haze">/ {maxScore(7).toLocaleString()} max</span></p>
              <ShareGrid rows={results.rows} delay={reveal ? baseDelay : 0} />
            </>
          )}
        </div>

        <div className="grid grid-cols-2 divide-x divide-white/[0.06] border-t border-white/[0.06] bg-ink-850 sm:grid-cols-3">
          <Stat label="Daily rank">
            {rank && !hidden ? (
              <span>#{rank.rank.toLocaleString()}<span className="ml-1 text-sm font-semibold not-italic text-haze">{rank.topPct <= 50 ? `top ${rank.topPct < 1 ? rank.topPct.toFixed(1) : Math.round(rank.topPct)}%` : `of ${rank.players.toLocaleString()}`}</span></span>
            ) : <span className="text-base not-italic text-haze">{hidden ? 'At reset' : 'Coming soon'}</span>}
          </Stat>
          <Stat label="Streak"><span className="inline-flex items-center gap-1.5"><Flame width={20} height={20} className="text-sun" />{stats.current}</span></Stat>
          <Stat label="Next challenge" className="col-span-2 border-t border-white/[0.06] sm:col-span-1 sm:border-t-0"><Countdown /></Stat>
        </div>

        <div className="flex flex-col gap-2 p-4 sm:flex-row sm:p-5">
          <button type="button" onClick={share} className="btn btn-primary h-14 flex-1 text-xl"><Share />Share results</button>
          <Link to="/leaderboard" className="btn btn-ghost h-14 flex-1"><Trophy />Leaderboard</Link>
        </div>
      </section>

      {!hidden && (
        <p className="px-1 text-xs leading-relaxed text-haze">
          {isToday ? 'Live estimate. Rarity is final at 00:00 UTC, once everyone has played. ' : 'Final results. '}
          {COMMUNITY_IS_SIMULATED && <span className="text-mist">Preview: other players' answers are simulated until online play launches.</span>}
        </p>
      )}

      <ol className="space-y-3">
        {results.rows.map((row) => (
          <ResultRow key={row.question.id} row={row} hidden={hidden} delay={reveal ? baseDelay + row.index * STAGGER : 0} animate={reveal} />
        ))}
      </ol>

      <div className="card flex flex-col items-center gap-2 p-6 text-center">
        <p className="display text-3xl">Come back tomorrow</p>
        <p className="text-mist">New prompts in <Countdown className="font-semibold text-white" />. Keep your streak alive.</p>
      </div>
    </div>
  );
}

function Stat({ label, children, className = '' }) {
  return (
    <div className={`px-4 py-4 text-center ${className}`}>
      <p className="eyebrow text-[11px]">{label}</p>
      <p className="mt-1 font-display text-2xl font-extrabold italic">{children}</p>
    </div>
  );
}

function ShareGrid({ rows, delay }) {
  return (
    <div className="mt-6 flex justify-center gap-1.5" aria-label="Rarity grid">
      {rows.map((r) => (
        <span key={r.question.id} title={r.skipped ? 'Skipped' : r.tier.label}
          className="animate-pop h-8 w-8 -skew-x-6 rounded-md sm:h-10 sm:w-10"
          style={{ animationDelay: `${delay + r.index * STAGGER}ms`, background: r.skipped ? 'var(--color-ink-700)' : r.tier.color }}>
          <span className="sr-only">{r.skipped ? SKIPPED_EMOJI : r.tier.label}</span>
        </span>
      ))}
    </div>
  );
}

function ResultRow({ row, hidden, delay, animate }) {
  const [open, setOpen] = useState(false);
  const color = row.skipped ? 'var(--color-ink-600)' : hidden ? 'var(--color-bolt)' : row.tier.color;
  const top = row.stats.breakdown.slice(0, 6);
  const mineInTop = top.some((b) => b.id === row.answerId);
  const shown = !row.skipped && !mineInTop && !hidden ? [...top.slice(0, 5), row.stats.breakdown.find((b) => b.id === row.answerId)] : top;
  const others = row.stats.breakdown.length - shown.length;

  return (
    <li className={`card overflow-hidden ${animate ? 'animate-flip' : ''}`} style={animate ? { animationDelay: `${delay}ms` } : undefined}>
      <div className="relative flex items-stretch">
        <span aria-hidden className="w-1.5 shrink-0" style={{ background: color, boxShadow: `0 0 24px ${color}` }} />
        <div className="flex min-w-0 flex-1 items-center gap-4 p-4 sm:p-5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-haze">
              <span className="font-display font-bold italic text-mist">Q{row.index + 1}</span> · {row.question.prompt}
            </p>
            <p className={`mt-0.5 truncate font-display text-[28px] font-extrabold uppercase italic leading-tight ${row.skipped ? 'text-haze' : ''}`}>
              {row.skipped ? 'Skipped' : row.name}
            </p>
            {!row.skipped && !hidden && (
              <p className="mt-1 text-sm text-mist">
                Named by <b className="text-white">{fmtPct(row.pct)}</b> of players
                <span className="text-haze"> ({row.count.toLocaleString()} of {row.stats.total.toLocaleString()})</span>
              </p>
            )}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            {hidden ? <Lock className="text-haze" /> : row.skipped ? null : <RarityBadge tier={row.tier} />}
            {!hidden && <p className="font-display text-3xl font-extrabold italic leading-none">+{row.points}</p>}
          </div>
        </div>
      </div>

      {!hidden && (
        <>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
            className="flex w-full items-center justify-between border-t border-white/[0.05] px-5 py-2.5 text-sm font-semibold text-mist transition-colors hover:bg-white/[0.03] hover:text-white">
            How others answered
            <Chevron width={16} height={16} className={`transition-transform ${open ? 'rotate-90' : ''}`} />
          </button>
          {open && (
            <div className="animate-rise space-y-2 border-t border-white/[0.05] bg-ink-850 px-5 py-4">
              {shown.map((b) => <BreakdownBar key={b.id} b={b} mine={b.id === row.answerId} max={row.stats.breakdown[0].pct} />)}
              {others > 0 && <p className="pt-1 text-xs text-haze">+ {others} other answers</p>}
            </div>
          )}
        </>
      )}
    </li>
  );
}

function BreakdownBar({ b, mine, max }) {
  return (
    <div className="grid grid-cols-[minmax(0,9rem)_1fr_3.5rem] items-center gap-3 text-sm sm:grid-cols-[minmax(0,12rem)_1fr_3.5rem]">
      <span className={`truncate ${mine ? 'font-bold text-sun' : 'text-mist'}`}>{b.name}{mine && ' (you)'}</span>
      <span className="h-2.5 overflow-hidden rounded-r bg-white/[0.04]">
        <span className={`block h-full rounded-r ${mine ? 'bg-sun' : 'bg-bolt-deep'}`} style={{ width: `${Math.max(1.5, (b.pct / max) * 100)}%` }} />
      </span>
      <span className="text-right tabular-nums text-haze">{fmtPct(b.pct)}</span>
    </div>
  );
}

const fmtPct = (p) => (p < 1 ? `${p.toFixed(1)}%` : `${Math.round(p)}%`);

function CountUp({ value, delay = 0, duration = 1100 }) {
  const [n, setN] = useState(delay || duration ? 0 : value);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(value); return; }
    let raf;
    const start = performance.now() + delay;
    const tick = (t) => {
      const p = Math.min(1, Math.max(0, (t - start) / duration));
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, delay, duration]);
  return <span className="tabular-nums">{n.toLocaleString()}</span>;
}
