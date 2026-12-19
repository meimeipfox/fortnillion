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
import { Share, Flame, Lock, Trophy } from '../components/Icons.jsx';
import CategoryIcon from '../components/art/CategoryIcon.jsx';
import Chest from '../components/art/Chest.jsx';
import Modal from '../components/Modal.jsx';
import AdSlot from '../components/AdSlot.jsx';
import { sfx } from '../lib/sfx.js';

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
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    if (!submitted) return;
    let live = true;
    computeResults(dayKey).then(async (r) => {
      if (!live) return;
      setResults(r);
      if (state?.reveal) r.rows.forEach((row, i) => setTimeout(() => (row.skipped ? sfx.skip() : sfx.reveal(row.tier.id)), 400 + i * STAGGER));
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

      <section>
        <h2 className="display mb-3 text-3xl">Your loot</h2>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {results.rows.map((row) => (
            <LootCard key={row.question.id} row={row} hidden={hidden} delay={reveal ? baseDelay + row.index * STAGGER : 0} animate={reveal} onOpen={() => setDetail(row)} />
          ))}
          <li className="card flex flex-col items-center justify-center gap-1 p-4 text-center">
            <p className="eyebrow">Total</p>
            <p className="display text-5xl text-sun">{hidden ? '?' : results.total.toLocaleString()}</p>
            <p className="text-xs text-haze">Tap a card to see how others answered</p>
          </li>
        </ol>
      </section>

      <AdSlot />

      {detail && <BreakdownModal row={detail} onClose={() => setDetail(null)} />}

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

function LootCard({ row, hidden, delay, animate, onOpen }) {
  const tier = row.tier;
  const style = row.skipped || hidden ? undefined : { '--c': tier.color };
  return (
    <li className={animate ? 'animate-open' : ''} style={animate ? { animationDelay: `${delay}ms` } : undefined}>
      <button type="button" onClick={hidden ? undefined : onOpen} disabled={hidden}
        className={`loot ${row.skipped || hidden ? 'loot-skipped' : ''} flex aspect-[3/4] w-full flex-col text-left transition-transform hover:-translate-y-1 disabled:hover:translate-y-0`} style={style}>
        <div className="flex items-center justify-between px-3 pt-3">
          <span className="font-display text-sm font-extrabold italic text-white/70">Q{row.index + 1}</span>
          {!hidden && !row.skipped && <span className="font-display text-xl font-extrabold italic leading-none">+{row.points}</span>}
        </div>
        <div className="grid flex-1 place-items-center">
          {hidden ? <Chest state="locked" className="w-20" /> : row.skipped ? <Chest state="skipped" className="w-20 opacity-70" /> : (
            <CategoryIcon category={row.question.category} className="h-16 w-16 text-white drop-shadow-[0_6px_10px_rgb(0_0_0/0.35)] sm:h-20 sm:w-20" />
          )}
        </div>
        <div className="bg-ink-950/55 px-3 pb-3 pt-2 backdrop-blur-sm">
          <p className="truncate font-display text-xl font-extrabold uppercase italic leading-tight">{row.skipped ? 'Skipped' : row.name}</p>
          <p className="flex items-center justify-between gap-2 text-xs">
            {hidden ? <span className="inline-flex items-center gap-1 text-haze"><Lock width={12} height={12} />Revealed at reset</span>
              : row.skipped ? <span className="text-haze">No answer</span>
              : <><span className="font-display text-sm font-extrabold uppercase italic tracking-wide" style={{ color: tier.color }}>{tier.label}</span><span className="text-white/70">{fmtPct(row.pct)}</span></>}
          </p>
        </div>
      </button>
    </li>
  );
}

function BreakdownModal({ row, onClose }) {
  const top = row.stats.breakdown.slice(0, 8);
  const mine = row.answerId && row.stats.breakdown.find((b) => b.id === row.answerId);
  const shown = mine && !top.some((b) => b.id === mine.id) ? [...top.slice(0, 7), mine] : top;
  const others = row.stats.breakdown.length - shown.length;
  return (
    <Modal title={row.question.prompt} onClose={onClose}>
      {!row.skipped && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl bg-ink-850 p-4">
          <div className="min-w-0">
            <p className="eyebrow">Your answer</p>
            <p className="truncate font-display text-2xl font-extrabold uppercase italic">{row.name}</p>
            <p className="text-sm text-mist">Named by {fmtPct(row.pct)} ({row.count.toLocaleString()} of {row.stats.total.toLocaleString()})</p>
          </div>
          <div className="flex flex-col items-end gap-1"><RarityBadge tier={row.tier} /><span className="display text-3xl">+{row.points}</span></div>
        </div>
      )}
      <p className="eyebrow mb-3">How others answered</p>
      <div className="space-y-2">
        {shown.map((b) => <BreakdownBar key={b.id} b={b} mine={b.id === row.answerId} max={row.stats.breakdown[0].pct} />)}
      </div>
      {others > 0 && <p className="mt-3 text-xs text-haze">+ {others} other answers</p>}
      {COMMUNITY_IS_SIMULATED && <p className="mt-4 text-xs text-haze">Preview: these numbers are simulated until online play launches.</p>}
    </Modal>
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
