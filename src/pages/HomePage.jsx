import { Link } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { getDailyChallenge } from '../lib/challenge.js';
import { RARITY_TIERS } from '../config.js';
import { STRATA } from '../data/strata.js';
import { metaFor } from '../data/categoryMeta.js';
import World, { SKY_VH, BAND_VH } from '../components/world/World.jsx';
import CategoryIcon from '../components/art/CategoryIcon.jsx';
import Countdown from '../components/Countdown.jsx';
import AdSlot from '../components/AdSlot.jsx';
import { Arrow, Flame } from '../components/Icons.jsx';

export default function HomePage() {
  const { today, history, stats, setModal } = useApp();
  const challenge = getDailyChallenge(today);
  const played = history[today]?.completed;

  return (
    <div className="relative">
      <World mode="scroll" glider />

      {/* Screen 1: the sky. Title on the left, today's drop on the right */}
      <section className="relative mx-auto flex max-w-6xl flex-col justify-center gap-10 px-5 pb-[18vh] pt-24 md:flex-row md:items-center md:justify-between md:px-10" style={{ minHeight: `${SKY_VH}vh` }}>
        <div className="on-scene text-white">
          <p className="font-display text-lg font-extrabold uppercase italic tracking-[0.2em] text-sun">Drop #{String(challenge.number).padStart(3, '0')}</p>
          <h1 className="display mt-1 text-[17vw] leading-[0.82] sm:text-[112px]">Fort<br className="sm:hidden" />nillion</h1>
          <p className="mt-4 max-w-sm text-lg font-semibold">Name 7 Fortnite things. Every point drops you a metre deeper. Rare answers fall furthest.</p>
        </div>

        <div className="w-full max-w-sm md:mt-24">
          <p className="on-scene mb-3 flex items-center gap-4 text-sm font-bold text-white">
            <span className="inline-flex items-center gap-1.5"><Flame width={15} height={15} className="text-sun" />{stats.current}-day streak</span>
            <span>Next drop <Countdown /></span>
          </p>
          <Link to={played ? '/results' : '/play'} className="btn btn-primary h-[72px] w-full text-3xl">
            {played ? 'See your depth' : 'Drop in'} <Arrow width={26} height={26} />
          </Link>
          <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1.5" aria-label="Today's categories">
            {challenge.questions.map((q, i) => (
              <li key={q.id} className="on-scene flex items-center gap-2 text-sm font-bold text-white">
                <span className="w-5 font-display italic text-white/60">{i + 1}</span>
                <CategoryIcon category={q.category} className="h-4 w-4" style={{ color: metaFor(q.category).accent }} />
                {metaFor(q.category).title}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setModal('help')} className="on-scene mt-5 text-sm font-bold text-white underline underline-offset-4">How to play</button>
        </div>
      </section>

      {/* Scrolling down falls through the layers */}
      {STRATA.map((s, i) => (
        <section key={s.id} className="relative flex items-center px-6" style={{ height: `${BAND_VH}vh` }}>
          <div className="mx-auto w-full max-w-4xl">
            <LayerCopy s={s} i={i} />
          </div>
        </section>
      ))}
    </div>
  );
}

function LayerCopy({ s, i }) {
  const right = i % 2 === 1;
  const wrap = `on-scene max-w-md text-white ${right ? 'ml-auto text-right' : ''}`;
  const head = (t) => <h2 className="display text-5xl sm:text-6xl">{t}</h2>;
  const meta = <p className="mb-2 font-display text-sm font-extrabold uppercase tracking-[0.25em] text-white/80">{s.chapter} · {s.infinite ? `${s.from}m and beyond` : `from ${s.from}m`}</p>;

  switch (i) {
    case 0:
      return <div className={wrap}>{meta}{head('Score is depth')}<p className="mt-3 text-lg font-medium">Lock in your answers and watch yourself fall. Common answers barely scratch the surface.</p></div>;
    case 1:
      return (
        <div className={wrap}>{meta}{head('Rarer falls further')}
          <ul className="mt-4 space-y-1.5 font-display text-xl font-extrabold uppercase italic">
            {[...RARITY_TIERS].reverse().map((t) => (
              <li key={t.id} className={`flex items-center gap-3 ${right ? 'justify-end' : ''}`}><span style={{ color: t.color }}>{t.label}</span><span>+{t.points}m</span></li>
            ))}
          </ul>
        </div>
      );
    case 2:
      return <div className={wrap}>{meta}{head('One drop a day')}<p className="mt-3 text-lg font-medium">Everyone gets the same prompts, refreshed at 00:00 UTC. Play daily to grow your streak.</p></div>;
    case 3:
      return <div className="mx-auto max-w-2xl"><AdSlot /></div>;
    case 6:
      return (
        <div className="on-scene text-center text-white">
          {meta}{head('Reach the Infinite')}
          <p className="mx-auto mt-3 max-w-md text-lg font-medium">Only a near-perfect run falls this far.</p>
          <Link to="/play" className="btn btn-primary mt-8 h-16 px-12 text-2xl">Drop in <Arrow /></Link>
          <p className="mt-10 text-xs text-white/50">Fan-made · not affiliated with Epic Games · <Link to="/about" className="underline">About &amp; privacy</Link></p>
        </div>
      );
    default:
      return <div className={wrap}>{meta}{head(s.name)}</div>;
  }
}

export const shortPrompt = (p) => p.replace(/^Name (a|an) (Fortnite )?/i, '');
