import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';
import { useApp } from '../AppContext.jsx';
import { isMuted, setMuted, sfx } from '../lib/sfx.js';
import { Flame, Play, Trophy, Chart, Sound, Muted, Help, Home } from './Icons.jsx';

const NAV = [
  { to: '/play', label: 'Daily Drop' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/stats', label: 'Statistics' },
  { to: '/how-to-play', label: 'How to Play' },
];

export default function Header() {
  const { stats, setModal, isOverride, today, player } = useApp();
  const [mute, setMute] = useState(isMuted());
  const toggleSound = () => { setMuted(!mute); setMute(!mute); if (mute) sfx.click(); };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-ink-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link to="/" aria-label="Fortnillion home" className="shrink-0">
            <span className="sm:hidden"><Logo compact /></span>
            <span className="hidden sm:inline"><Logo /></span>
          </Link>

          <nav className="hidden h-full items-stretch gap-1 md:flex" aria-label="Main">
            {NAV.map(({ to, label }) => (
              <NavLink key={to} to={to}
                className={({ isActive }) => `relative flex items-center px-3 text-sm font-semibold transition-colors ${isActive ? 'text-white' : 'text-haze hover:text-white'}`}>
                {({ isActive }) => (
                  <>
                    {label}
                    <span className={`absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-sun transition-transform duration-200 ${isActive ? 'scale-x-100' : 'scale-x-0'}`} />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <button type="button" onClick={toggleSound} aria-label={mute ? 'Unmute sounds' : 'Mute sounds'} title={mute ? 'Unmute' : 'Mute'}
              className="grid h-9 w-9 place-items-center rounded-lg text-haze transition-colors hover:bg-white/[0.06] hover:text-white">
              {mute ? <Muted width={18} height={18} /> : <Sound width={18} height={18} />}
            </button>
            <button type="button" onClick={() => setModal('profile')} aria-label="Profile"
              className="flex h-9 items-center gap-2 rounded-full bg-ink-900 pl-1 pr-3 ring-1 ring-white/[0.08] transition-colors hover:ring-white/20">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-bolt to-volt font-display text-sm font-extrabold">{player.displayName.slice(0, 1).toUpperCase()}</span>
              <span className="hidden max-w-28 truncate text-sm font-semibold lg:inline">{player.displayName}</span>
              <span className={`flex items-center gap-1 font-display text-base font-extrabold italic ${stats.current ? 'text-sun' : 'text-haze'}`} title="Current streak">
                <Flame width={14} height={14} />{stats.current}
              </span>
            </button>
          </div>
        </div>
        {isOverride && <div className="bg-volt py-0.5 text-center text-[11px] font-semibold">Dev: viewing {today} (?day override)</div>}
      </header>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-white/[0.08] bg-ink-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        {[
          { to: '/', label: 'Home', icon: Home, end: true },
          { to: '/play', label: 'Drop', icon: Play },
          { to: '/leaderboard', label: 'Ranks', icon: Trophy },
          { to: '/stats', label: 'Stats', icon: Chart },
          { to: '/how-to-play', label: 'Help', icon: Help },
        ].map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold ${isActive ? 'text-sun' : 'text-haze'}`}>
            <Icon width={19} height={19} />{label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
