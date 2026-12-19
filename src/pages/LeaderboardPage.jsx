import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { getLeaderboard } from '../services/leaderboard.js';
import { formatDayKey, weekStart, addDays } from '../lib/daily.js';
import { Trophy } from '../components/Icons.jsx';

const TABS = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'alltime', label: 'All-time' },
];
const LIMIT = 50;

export default function LeaderboardPage() {
  const { today, history, player } = useApp();
  const [tab, setTab] = useState('daily');
  const [data, setData] = useState(null);

  useEffect(() => {
    let live = true;
    setData(null);
    getLeaderboard(tab, today).then((d) => live && setData(d));
    return () => { live = false; };
  }, [tab, today, history, player]);

  const subtitle = tab === 'daily'
    ? formatDayKey(today, { weekday: 'long', month: 'long', day: 'numeric' })
    : tab === 'weekly'
      ? `${formatDayKey(weekStart(today), { month: 'short', day: 'numeric' })} – ${formatDayKey(addDays(weekStart(today), 6), { month: 'short', day: 'numeric' })}`
      : 'Since launch';

  const top = data?.entries.slice(0, LIMIT) ?? [];
  const youOutside = data?.you && data.you.rank > LIMIT;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-bolt">Leaderboard</p>
          <h1 className="display mt-1 text-5xl">{TABS.find((t) => t.id === tab).label} rankings</h1>
          <p className="mt-1 text-mist">{subtitle}{data?.players ? ` · ${data.players.toLocaleString()} players` : ''}</p>
        </div>
        {data?.sample && <span className="chip bg-volt/15 text-[#c4b0ff] ring-1 ring-volt/40">Demo players · not real</span>}
      </div>

      <div role="tablist" className="grid grid-cols-3 gap-1 rounded-xl bg-ink-900 p-1 ring-1 ring-white/[0.06]">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`h-10 rounded-lg font-display text-base font-extrabold uppercase italic tracking-wide transition-colors ${tab === t.id ? 'bg-bolt-deep text-white shadow' : 'text-haze hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {!data ? (
        <div className="py-16 text-center text-haze">Loading…</div>
      ) : data.entries.length === 0 ? (
        <Empty tab={tab} />
      ) : (
        <>
          {top.length >= 3 && <Podium entries={top.slice(0, 3)} />}
          <section className="card overflow-hidden">
            <div className="grid grid-cols-[3rem_1fr_auto] gap-3 border-b border-white/[0.06] px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-haze sm:px-5">
              <span>Rank</span><span>Player</span><span className="text-right">Score</span>
            </div>
            <ol>
              {top.slice(top.length >= 3 ? 3 : 0).map((e) => <Row key={e.isYou ? "__you" : e.name + e.rank} e={e} showGames={tab !== 'daily'} />)}
            </ol>
            {youOutside && (
              <div className="border-t-2 border-dashed border-white/[0.08]"><Row e={data.you} showGames={tab !== 'daily'} /></div>
            )}
          </section>
          {!data.you && (
            <p className="text-center text-sm text-mist">You're not on this board yet. <Link to="/" className="font-semibold text-sun hover:underline">Play today's challenge</Link></p>
          )}
          {!data.sample && (
            <p className="text-center text-xs text-haze">Only your scores on this device are shown. Global leaderboards go live with online accounts.</p>
          )}
        </>
      )}
    </div>
  );
}

function Podium({ entries }) {
  const order = [entries[1], entries[0], entries[2]];
  const heights = ['h-20', 'h-28', 'h-16'];
  const colors = ['#c8d1e8', '#ffd23f', '#e09a5a'];
  return (
    <div className="grid grid-cols-3 items-end gap-2 sm:gap-3">
      {order.map((e, i) => (
        <div key={e.isYou ? "__you" : e.name + e.rank} className="flex min-w-0 flex-col items-center">
          <p className={`max-w-full truncate px-1 text-sm font-semibold ${e.isYou ? 'text-sun' : 'text-white'}`}>{e.name}{e.isYou && ' (you)'}</p>
          <p className="font-display text-xl font-extrabold italic text-mist">{e.score.toLocaleString()}</p>
          <div className={`mt-2 flex w-full -skew-x-3 items-start justify-center rounded-t-xl pt-2 ${heights[i]}`}
            style={{ background: `linear-gradient(to bottom, color-mix(in srgb, ${colors[i]} 30%, var(--color-ink-800)), var(--color-ink-900))`, boxShadow: `inset 0 2px 0 ${colors[i]}` }}>
            <span className="display text-4xl" style={{ color: colors[i] }}>{e.rank}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Row({ e, showGames }) {
  return (
    <li className={`grid grid-cols-[3rem_1fr_auto] items-center gap-3 px-4 py-3 sm:px-5 ${e.isYou ? 'bg-sun/[0.08]' : 'odd:bg-white/[0.015]'}`}>
      <span className="font-display text-xl font-extrabold italic text-haze">{e.rank}</span>
      <span className="min-w-0">
        <span className={`block truncate font-semibold ${e.isYou ? 'text-sun' : ''}`}>{e.name}{e.isYou && <span className="ml-2 text-xs font-bold uppercase">You</span>}</span>
        {showGames && <span className="text-xs text-haze">{e.games} {e.games === 1 ? 'game' : 'games'}</span>}
      </span>
      <span className="text-right font-display text-xl font-extrabold italic tabular-nums">{e.score.toLocaleString()}</span>
    </li>
  );
}

function Empty({ tab }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ink-800 text-sun"><Trophy width={28} height={28} /></span>
      <p className="display mt-4 text-3xl">No scores yet</p>
      <p className="mt-2 max-w-sm text-mist">
        {tab === 'daily' ? 'Finish today’s challenge to post a score.' : 'Scores from your completed challenges will add up here.'} Global rankings go live with online accounts.
      </p>
      <Link to="/" className="btn btn-primary mt-6">Play now</Link>
    </div>
  );
}
