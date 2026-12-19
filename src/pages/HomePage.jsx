import { Link } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { getDailyChallenge } from '../lib/challenge.js';
import { formatDayKey } from '../lib/daily.js';
import { RARITY_TIERS } from '../config.js';
import IslandScene from '../components/art/IslandScene.jsx';
import CategoryIcon from '../components/art/CategoryIcon.jsx';
import Countdown from '../components/Countdown.jsx';
import AdSlot from '../components/AdSlot.jsx';
import { Arrow, Flame } from '../components/Icons.jsx';

export default function HomePage() {
  const { today, history, stats, setModal } = useApp();
  const challenge = getDailyChallenge(today);
  const played = history[today]?.completed;

  return (
    <div className="space-y-10">
      {/* Hero: full-bleed art */}
      <section className="relative -mx-4 -mt-4 overflow-hidden bg-[#081040] sm:-mx-6 sm:-mt-8 sm:rounded-b-[2rem] lg:mx-[calc(50%-50vw+1.5rem)] lg:rounded-[2rem]">
        <IslandScene className="absolute inset-x-0 bottom-0 h-[330px] w-full sm:inset-0 sm:h-full" />
        <div className="relative flex flex-col items-center justify-start px-5 pb-[300px] pt-10 sm:min-h-[680px] sm:pb-10 text-center sm:min-h-[680px] sm:pt-14">
          <p className="chip mb-4 bg-ink-950/60 px-3 py-1.5 text-[13px] text-mist ring-1 ring-white/10 backdrop-blur">
            Drop #{challenge.number} · {formatDayKey(today, { weekday: 'short', month: 'short', day: 'numeric' })}
          </p>
          <h1 className="display text-[64px] drop-shadow-[0_6px_0_rgb(5_8_24/0.6)] sm:text-[92px]">
            Name it.<br className="lg:hidden" /> <span className="text-sun">Rarer wins.</span>
          </h1>
          <p className="mt-4 max-w-md text-lg font-medium text-white/90 drop-shadow">
            7 Fortnite prompts a day. Answers that nobody else thinks of earn the best loot.
          </p>
          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row">
            {played ? (
              <Link to="/results" className="btn btn-primary h-16 px-10 text-2xl">See my loot <Arrow /></Link>
            ) : (
              <Link to="/play" className="btn btn-primary h-16 px-10 text-2xl">Start today's drop <Arrow /></Link>
            )}
            <button type="button" onClick={() => setModal('help')} className="btn btn-ghost h-16 px-8 backdrop-blur">How to play</button>
          </div>
          <p className="mt-5 text-sm text-white/75">
            Next drop in <Countdown className="font-bold text-white" />
            {stats.current > 0 && <span className="ml-3 inline-flex items-center gap-1 font-bold text-sun"><Flame width={14} height={14} />{stats.current}-day streak</span>}
          </p>
        </div>
      </section>

      {/* Today's categories (prompts stay hidden until you play) */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="display text-3xl sm:text-4xl">Today's loot pool</h2>
          <span className="text-sm text-haze">7 categories</span>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-3">
          {challenge.questions.map((q, i) => (
            <div key={q.id} className={`card flex flex-col items-center gap-2 px-2 py-4 text-center ${i >= 4 ? 'max-sm:hidden' : ''}`}>
              <CategoryIcon category={q.category} className="h-9 w-9 text-bolt" />
              <span className="font-display text-sm font-bold uppercase italic leading-tight text-mist">{label(q)}</span>
            </div>
          ))}
          <div className="card flex flex-col items-center justify-center px-2 py-4 text-center sm:hidden">
            <span className="display text-2xl text-sun">+3</span>
            <span className="text-xs text-haze">more</span>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          ['Drop in', 'Get 7 prompts like "Name a Fortnite vehicle". Same prompts for everyone, every day.'],
          ['Think rare', 'Type one answer each. The fewer players who say it, the more it\'s worth.'],
          ['Open your loot', 'Every answer opens a chest. Common, Rare, Epic or Legendary?'],
        ].map(([t, d], i) => (
          <div key={t} className="card p-5">
            <span className="display grid h-9 w-9 -skew-x-6 place-items-center rounded-md bg-bolt-deep text-lg">{i + 1}</span>
            <h3 className="display mt-3 text-2xl">{t}</h3>
            <p className="mt-1 text-sm leading-relaxed text-mist">{d}</p>
          </div>
        ))}
      </section>

      <AdSlot />

      {/* Rarity ladder */}
      <section className="card overflow-hidden">
        <div className="p-5 sm:p-6">
          <h2 className="display text-3xl">Loot rarity</h2>
          <p className="mt-1 text-sm text-mist">Based on the share of players who gave the same answer today.</p>
        </div>
        <div className="grid grid-cols-5 gap-1.5 px-5 pb-5 sm:gap-3 sm:px-6 sm:pb-6">
          {[...RARITY_TIERS].reverse().map((t) => (
            <div key={t.id} className="loot flex flex-col items-center px-1 pb-3 pt-5 text-center" style={{ '--c': t.color }}>
              <span className="display text-2xl sm:text-4xl">{t.points}</span>
              <span className="mt-1 font-display text-[10px] font-extrabold uppercase italic tracking-wider sm:text-sm" style={{ color: t.color }}>{t.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const label = (q) => q.prompt.replace(/^Name (a|an) (Fortnite )?/i, '');
