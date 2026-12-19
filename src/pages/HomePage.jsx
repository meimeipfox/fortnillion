import { Link } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { getDailyChallenge } from '../lib/challenge.js';
import { formatDayKey } from '../lib/daily.js';
import { RARITY_TIERS } from '../config.js';
import { metaFor } from '../data/categoryMeta.js';
import CharacterArt from '../components/CharacterArt.jsx';
import CategoryIcon from '../components/art/CategoryIcon.jsx';
import Countdown from '../components/Countdown.jsx';
import AdSlot from '../components/AdSlot.jsx';
import { Arrow, Flame } from '../components/Icons.jsx';
import { STRATA } from '../data/strata.js';

export default function HomePage() {
  const { today, history, stats } = useApp();
  const challenge = getDailyChallenge(today);
  const played = history[today]?.completed;
  const score = history[today]?.score;

  return (
    <div className="space-y-8 sm:space-y-10">
      <DropHeader number={challenge.number} today={today} played={played} score={score} streak={stats.current} />

      <section aria-labelledby="pool">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-bolt">Today's categories</p>
            <h2 id="pool" className="display mt-1 text-3xl sm:text-4xl">The loot pool</h2>
          </div>
          <p className="hidden text-sm text-haze sm:block">Prompts unlock when you drop in</p>
        </div>
        <CategoryGrid questions={challenge.questions} played={played} />
      </section>

      <Descent />

      <RarityStrip />

      <AdSlot />
    </div>
  );
}

function DropHeader({ number, today, played, score, streak }) {
  return (
    <section className="card relative overflow-hidden">
      <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-sun" />
      <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="display -skew-x-6 rounded bg-sun px-2 py-0.5 text-base text-ink-950">Drop #{String(number).padStart(3, '0')}</span>
            <span className="font-semibold text-mist">{formatDayKey(today)}</span>
          </div>
          <h1 className="display mt-3 text-[44px] sm:text-6xl">The Daily Drop</h1>
          <p className="mt-2 max-w-lg text-mist">7 challenges. Thousands of possible answers. Only the rarest survive.</p>
        </div>

        <div className="flex flex-col gap-4 md:items-end">
          <div className="grid grid-cols-2 gap-2 md:w-72">
            <Mini label="Streak" value={<span className="inline-flex items-center gap-1.5"><Flame width={16} height={16} className={streak ? 'text-sun' : 'text-haze'} />{streak}</span>} />
            <Mini label="Next drop" value={<Countdown />} />
          </div>
          {played ? (
            <Link to="/results" className="btn btn-blue h-14 w-full text-xl md:w-72">Score {score?.toLocaleString()} · View <Arrow /></Link>
          ) : (
            <Link to="/play" className="btn btn-primary h-14 w-full text-xl md:w-72">Play today <Arrow /></Link>
          )}
        </div>
      </div>
    </section>
  );
}

function Mini({ label, value }) {
  return (
    <div className="rounded-xl bg-ink-950/60 px-3 py-2.5 ring-1 ring-white/[0.06]">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-haze">{label}</p>
      <p className="mt-0.5 font-display text-2xl font-extrabold italic tabular-nums leading-none">{value}</p>
    </div>
  );
}

/**
 * Collectible-style grid. Card 1 is the featured card (2×2 on desktop),
 * the rest alternate between portrait and wide compositions.
 */
function CategoryGrid({ questions, played }) {
  return (
    <ol className="grid auto-rows-[170px] grid-cols-2 gap-3 sm:auto-rows-[180px] lg:grid-cols-4">
      {questions.map((q, i) => {
        const layout = i === 0 ? 'featured' : i === 3 || i === 6 ? 'wide' : 'tall';
        const span = layout === 'featured' ? 'col-span-2 row-span-2' : layout === 'wide' ? 'col-span-2' : 'row-span-1';
        return (
          <li key={q.id} className={span}>
            <CategoryCard q={q} index={i} layout={layout} played={played} />
          </li>
        );
      })}
    </ol>
  );
}

function CategoryCard({ q, index, layout, played }) {
  const meta = metaFor(q.category);
  const title = shortPrompt(q.prompt);
  const featured = layout === 'featured';
  const wide = layout === 'wide';
  return (
    <Link to={played ? '/results' : '/play'} className="lift group relative flex h-full overflow-hidden rounded-2xl border border-white/[0.06] bg-ink-900">
      <CharacterArt
        answerId={meta.featured}
        category={q.category}
        size="fill"
        align={wide ? 'center' : 'top'}
        className={`!absolute ${wide ? 'inset-y-0 right-0 !w-1/2' : 'inset-0'}`}
      />
      <span aria-hidden className={`absolute inset-0 ${wide ? 'bg-gradient-to-r from-ink-900 from-45% to-transparent' : 'bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent'}`} />

      <div className={`relative z-10 flex w-full flex-col justify-between p-4 ${featured ? 'sm:p-6' : ''}`}>
        <div className="flex items-center justify-between">
          <span className="font-display text-sm font-extrabold italic text-white/60">{String(index + 1).padStart(2, '0')}</span>
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-ink-950/70 ring-1 ring-white/10">
            <CategoryIcon category={q.category} className="h-4 w-4" style={{ color: meta.accent }} />
          </span>
        </div>
        <div className={wide ? 'max-w-[55%]' : ''}>
          {meta.title.toLowerCase() !== title.toLowerCase() && <p className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: meta.accent }}>{meta.title}</p>}
          <h3 className={`display mt-1 ${featured ? 'text-4xl sm:text-5xl' : 'text-2xl'}`}>{title}</h3>
          {featured && <p className="mt-2 max-w-xs text-sm text-mist">{q.hint}</p>}
        </div>
      </div>
      <span aria-hidden className="absolute inset-x-0 bottom-0 z-10 h-1 origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100" style={{ background: meta.accent }} />
    </Link>
  );
}

function Descent() {
  return (
    <section className="card overflow-hidden">
      <div className="flex flex-col gap-1 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div>
          <p className="eyebrow text-bolt">Score = depth</p>
          <h2 className="display mt-1 text-2xl sm:text-3xl">How deep can you drop?</h2>
        </div>
        <p className="text-sm text-haze">Every point takes you a metre deeper through the timeline</p>
      </div>
      <ol className="flex overflow-x-auto px-5 pb-5 sm:px-6 sm:pb-6 [scrollbar-width:none]">
        {STRATA.map((s, i) => (
          <li key={s.id} className="relative min-w-[132px] flex-1 overflow-hidden first:rounded-l-xl last:rounded-r-xl"
            style={{ background: `linear-gradient(180deg, ${s.sky[0]}, ${s.sky[1]})` }}>
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-8" style={{ background: s.ground }} />
            <div className="relative px-3 pb-10 pt-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">{s.chapter}</p>
              <p className="font-display text-base font-extrabold uppercase italic leading-tight text-white drop-shadow">{s.name}</p>
            </div>
            <span className="absolute bottom-1.5 left-3 font-display text-sm font-extrabold italic text-white/90 drop-shadow">{s.infinite ? `${s.from}m → ∞` : `${s.from}m`}</span>
            {i < STRATA.length - 1 && <span aria-hidden className="absolute right-0 top-0 h-full w-px bg-black/30" />}
          </li>
        ))}
      </ol>
    </section>
  );
}

function RarityStrip() {
  return (
    <section className="card p-5 sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="display text-2xl sm:text-3xl">Rarity pays</h2>
        <p className="text-sm text-haze">Points depend on how many players gave the same answer</p>
      </div>
      <ol className="mt-4 grid grid-cols-5 gap-2">
        {[...RARITY_TIERS].reverse().map((t) => (
          <li key={t.id} className="overflow-hidden rounded-xl bg-ink-950/60 ring-1 ring-white/[0.06]">
            <span className="block h-1" style={{ background: t.color }} />
            <div className="px-1 py-3 text-center">
              <p className="font-display text-2xl font-extrabold italic sm:text-3xl">{t.points}</p>
              <p className="mt-0.5 text-[8.5px] font-bold uppercase tracking-tight sm:text-xs sm:tracking-wider" style={{ color: t.color }}>{t.label}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export const shortPrompt = (p) => p.replace(/^Name (a|an) (Fortnite )?/i, '');
