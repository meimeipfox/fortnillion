import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { computeResults, loadGame } from '../services/game.js';
import { getDailyRank } from '../services/leaderboard.js';
import { COMMUNITY_IS_SIMULATED } from '../services/community.js';
import { buildShareText, maxScore } from '../lib/scoring.js';
import { formatDayKey, isValidDayKey } from '../lib/daily.js';
import { HIDE_RARITY_UNTIL_DAY_END, SKIPPED_EMOJI, RARITY_TIERS } from '../config.js';
import RarityBadge from '../components/RarityBadge.jsx';
import Countdown from '../components/Countdown.jsx';
import { Share, Flame, Trophy } from '../components/Icons.jsx';
import Modal from '../components/Modal.jsx';
import AdSlot from '../components/AdSlot.jsx';
import { sfx } from '../lib/sfx.js';
import { depthToY } from '../components/art/Strata.jsx';
import World, { SKY_VH, BAND_VH } from '../components/world/World.jsx';
import { stratumAt } from '../data/strata.js';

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
  const [depth, setDepth] = useState(null);

  useEffect(() => {
    if (!submitted) return;
    let live = true;
    computeResults(dayKey).then(async (r) => {
      if (!live) return;
      setResults(r);
      const cum = r.rows.reduce((a, row) => [...a, (a.at(-1) ?? 0) + row.points], []);
      if (state?.reveal) { setDepth(0); cum.forEach((d, i) => setTimeout(() => live && setDepth(d), 400 + (i + 1) * STAGGER)); }
      else setDepth(r.total);
      if (state?.reveal) r.rows.forEach((row, i) => setTimeout(() => (row.skipped ? sfx.skip() : sfx.reveal(row.tier.id)), 400 + i * STAGGER));
      setRank(await getDailyRank(dayKey, r.total));
    });
    return () => { live = false; };
  }, [dayKey, submitted]);

  if (!submitted) {
    if (isToday) return <Navigate to="/" replace />;
    return (
      <div className="relative min-h-dvh pt-[30vh] text-center"><World camera={0} dim />
        <p className="display on-scene text-4xl text-white">No game on {formatDayKey(dayKey, { month: 'long', day: 'numeric' })}</p>
        <Link to="/" className="btn btn-primary mt-6">Play today's drop</Link>
      </div>
    );
  }
  if (!results) return <div className="relative min-h-dvh"><World camera={SKY_VH - 40} dim /><p className="on-scene pt-[40vh] text-center font-display text-2xl font-extrabold uppercase italic text-white">Landing…</p></div>;

  const hidden = HIDE_RARITY_UNTIL_DAY_END && isToday;
  const baseDelay = reveal ? 400 : 0;

  const share = async () => {
    const reached = stratumAt(results.total);
    const text = buildShareText({
      depthLine: `▼ ${results.total}m · ${reached.chapter}: ${reached.name}`,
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

  const reached = stratumAt(depth ?? 0);
  const camera = SKY_VH - 30 + depthToY(depth ?? 0, BAND_VH);

  return (
    <div className="relative min-h-dvh px-4 pb-24 pt-20 sm:px-8 sm:pt-24">
      <World camera={hidden ? SKY_VH - 40 : camera} duration={reveal ? STAGGER * 3 : 0} dim />

      {/* depth marker: fixed line across the left of the scene */}
      {!hidden && (
        <div aria-hidden className="pointer-events-none fixed left-0 top-[30vh] z-0 hidden w-[42%] lg:block">
          <div className="h-0.5 bg-sun shadow-[0_0_14px_#ffd34e]" />
          <div className="absolute -top-4 right-0 flex items-center gap-2 bg-sun px-3 py-1 font-display text-lg font-extrabold italic text-ink-950" style={{ clipPath: 'polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)' }}>
            ▼ {(depth ?? 0).toLocaleString()}m
          </div>
          <p className="on-scene absolute left-6 top-3 font-display text-sm font-extrabold uppercase tracking-[0.2em] text-white/85">{reached.chapter} · {reached.name}</p>
        </div>
      )}

      <div className="relative ml-auto max-w-xl space-y-7 lg:mr-[4%]">
        <header className="on-scene text-white">
          <p className="font-display text-sm font-extrabold uppercase tracking-[0.2em] text-sun">Drop #{String(results.number).padStart(3, '0')} · {formatDayKey(dayKey, { month: 'short', day: 'numeric' })}</p>
          {hidden ? (
            <>
              <h1 className="display mt-2 text-6xl">Landed</h1>
              <p className="mt-2 text-lg font-semibold text-white/90">Your depth is revealed when today's drop ends, in <Countdown />.</p>
            </>
          ) : (
            <>
              <h1 className="display mt-1 text-[96px] leading-[0.85] sm:text-[128px]">
                <CountUp value={results.total} delay={reveal ? baseDelay + STAGGER * 7 : 0} /><span className="text-sun">m</span>
              </h1>
              <p className="mt-2 font-display text-2xl font-extrabold uppercase italic">{reached.chapter} <span className="text-white/60">·</span> <span className="text-sun">{reached.name}</span></p>
              <ShareGrid rows={results.rows} delay={reveal ? baseDelay : 0} />
              <RarityBreakdown rows={results.rows} />
            </>
          )}
          <p className="mt-5 text-sm font-bold text-white/90">
            {rank && !hidden ? <>Rank #{rank.rank.toLocaleString()} of {rank.players.toLocaleString()}</> : 'Global rank coming soon'}
            <span className="mx-2 text-white/40">/</span><span className="inline-flex items-center gap-1"><Flame width={13} height={13} className="text-sun" />{stats.current}-day streak</span>
            <span className="mx-2 text-white/40">/</span>Next drop <Countdown />
          </p>
        </header>

        <div className="flex gap-2">
          <button type="button" onClick={share} className="btn btn-primary h-14 flex-1 text-xl"><Share />Share</button>
          <Link to="/leaderboard" className="btn btn-ghost h-14 flex-1 bg-ink-950/60 text-white"><Trophy />Ranks</Link>
        </div>

        {!hidden && (
          <section aria-labelledby="answers">
            <h2 id="answers" className="on-scene mb-2 font-display text-sm font-extrabold uppercase tracking-[0.2em] text-white/85">Your answers <span className="normal-case tracking-normal text-white/60">· tap for details</span></h2>
            <ol className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl bg-ink-950/70 ring-1 ring-white/10 backdrop-blur-sm">
              {results.rows.map((row) => (
                <AnswerLine key={row.question.id} row={row} animate={reveal} delay={baseDelay + row.index * STAGGER} onOpen={() => setDetail(row)} />
              ))}
            </ol>
            <p className="on-scene mt-3 text-xs text-white/70">
              {isToday ? 'Live estimate, final at 00:00 UTC. ' : 'Final results. '}
              {COMMUNITY_IS_SIMULATED && 'Preview: other players are simulated until online play launches.'}
            </p>
          </section>
        )}

        <AdSlot />

        {detail && <BreakdownModal row={detail} onClose={() => setDetail(null)} />}
      </div>
    </div>
  );
}

function AnswerLine({ row, animate, delay, onOpen }) {
  const color = row.skipped ? 'var(--color-ink-600)' : row.tier.color;
  return (
    <li className={animate ? 'animate-rise' : ''} style={animate ? { animationDelay: `${delay}ms` } : undefined}>
      <button type="button" onClick={onOpen} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.05]">
        <span aria-hidden className="h-9 w-1 shrink-0 rounded-full" style={{ background: color }} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs text-haze">{String(row.index + 1).padStart(2, '0')} · {row.question.prompt}</span>
          <span className={`block truncate font-display text-xl font-extrabold uppercase italic leading-tight ${row.skipped ? 'text-haze' : 'text-white'}`}>{row.skipped ? 'Skipped' : row.name}</span>
        </span>
        {!row.skipped && (
          <span className="shrink-0 text-right">
            <span className="block font-display text-xs font-extrabold uppercase italic tracking-wide" style={{ color }}>{row.tier.label} · {fmtPct(row.pct)}</span>
            <span className="block font-display text-xl font-extrabold italic leading-tight text-white">+{row.points}m</span>
          </span>
        )}
      </button>
    </li>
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

function RarityBreakdown({ rows }) {
  const counts = RARITY_TIERS.map((t) => ({ t, n: rows.filter((r) => !r.skipped && r.tier.id === t.id).length })).filter((x) => x.n);
  const skipped = rows.filter((r) => r.skipped).length;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Rarity breakdown">
      {counts.map(({ t, n }) => (
        <li key={t.id} className="chip bg-ink-950/70 ring-1 ring-white/10">
          <span className="h-2 w-2 rotate-45 rounded-[1px]" style={{ background: t.color }} />
          <span className="font-display text-sm font-extrabold uppercase italic" style={{ color: t.color }}>{t.label}</span>
          <span className="text-mist">×{n}</span>
        </li>
      ))}
      {skipped > 0 && <li className="chip bg-ink-950/60 text-haze ring-1 ring-white/[0.06]">Skipped ×{skipped}</li>}
    </ul>
  );
}

function ShareGrid({ rows, delay }) {
  return (
    <div className="mt-5 flex gap-1.5" aria-label="Rarity grid">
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
          <div className="flex flex-col items-end gap-1"><RarityBadge tier={row.tier} /><span className="display text-3xl">+{row.points}m</span></div>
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
