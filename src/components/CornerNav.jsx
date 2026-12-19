import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { isMuted, setMuted, sfx } from '../lib/sfx.js';
import { Menu, Close, Sound, Muted, Flame } from './Icons.jsx';

const LINKS = [
  ['/', 'Home'], ['/play', 'Daily Drop'], ['/results', 'My results'], ['/leaderboard', 'Leaderboard'],
  ['/stats', 'Statistics'], ['/how-to-play', 'How to Play'], ['/about', 'About & Privacy'],
];

/** Minimal chrome for the immersive pages: menu top-left, sound + profile top-right. */
export default function CornerNav() {
  const { stats, player, setModal, isOverride, today } = useApp();
  const [open, setOpen] = useState(false);
  const [mute, setMute] = useState(isMuted());
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const btn = 'grid h-10 w-10 place-items-center rounded-xl bg-ink-950/55 text-white ring-1 ring-white/15 backdrop-blur-sm transition-colors hover:bg-ink-950/80';

  return (
    <>
      <div className="fixed left-3 top-3 z-40 sm:left-5 sm:top-5">
        <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className={btn}><Menu /></button>
      </div>
      <div className="fixed right-3 top-3 z-40 flex items-center gap-2 sm:right-5 sm:top-5">
        <button type="button" aria-label={mute ? 'Unmute sounds' : 'Mute sounds'} className={btn}
          onClick={() => { setMuted(!mute); setMute(!mute); if (mute) sfx.click(); }}>
          {mute ? <Muted width={18} height={18} /> : <Sound width={18} height={18} />}
        </button>
        <button type="button" aria-label="Profile" onClick={() => setModal('profile')}
          className="flex h-10 items-center gap-2 rounded-xl bg-ink-950/55 pl-1.5 pr-3 ring-1 ring-white/15 backdrop-blur-sm hover:bg-ink-950/80">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-sun font-display text-sm font-extrabold text-ink-950">{player.displayName.slice(0, 1).toUpperCase()}</span>
          <span className={`flex items-center gap-1 font-display text-lg font-extrabold italic ${stats.current ? 'text-sun' : 'text-white/70'}`}><Flame width={14} height={14} />{stats.current}</span>
        </button>
      </div>
      {isOverride && <div className="fixed inset-x-0 bottom-0 z-40 bg-volt py-0.5 text-center text-[11px] font-semibold">Dev: viewing {today}</div>}

      {open && (
        <div className="fixed inset-0 z-50 flex" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="absolute inset-0 bg-ink-950/60" onMouseDown={() => setOpen(false)} />
          <nav aria-label="Main" className="animate-rise relative flex h-full w-72 flex-col bg-ink-950 px-6 pb-8 pt-5 ring-1 ring-white/10">
            <div className="mb-8 flex items-center justify-between">
              <Link to="/" className="display text-2xl">Fort<span className="text-sun">nillion</span></Link>
              <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg text-mist hover:bg-white/10"><Close /></button>
            </div>
            <ul className="space-y-1">
              {LINKS.map(([to, label]) => (
                <li key={to}>
                  <NavLink to={to} end className={({ isActive }) => `block rounded-lg px-3 py-2.5 font-display text-xl font-extrabold uppercase italic tracking-wide ${isActive ? 'text-sun' : 'text-white/85 hover:bg-white/5'}`}>{label}</NavLink>
                </li>
              ))}
            </ul>
            <p className="mt-auto text-xs leading-relaxed text-haze">Fan-made. Not affiliated with Epic Games.</p>
          </nav>
        </div>
      )}
    </>
  );
}
