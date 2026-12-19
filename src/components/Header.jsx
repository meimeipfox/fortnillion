import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';
import { useApp } from '../AppContext.jsx';
import { Flame, Help, User, Play, Trophy, Chart } from './Icons.jsx';

const NAV = [
  { to: '/', label: 'Play', icon: Play, end: true },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/stats', label: 'Stats', icon: Chart },
];

export default function Header() {
  const { stats, setModal, isOverride, today } = useApp();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-ink-950/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4 sm:px-6">
          <Link to="/" aria-label="Fortnillion home" className="shrink-0">
            <span className="sm:hidden"><Logo compact /></span>
            <span className="hidden sm:inline"><Logo /></span>
          </Link>

          <nav className="ml-2 hidden items-center gap-1 md:flex">
            {NAV.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-white/[0.08] text-white' : 'text-mist hover:text-white'}`}>
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <div title="Current streak" className={`chip mr-1 h-9 px-3 text-sm ${stats.current > 0 ? 'bg-sun/12 text-sun' : 'bg-white/[0.06] text-haze'}`}>
              <Flame width={16} height={16} />
              <span className="font-display text-lg font-extrabold italic leading-none">{stats.current}</span>
              <span className="sr-only">day streak</span>
            </div>
            <IconBtn label="How to play" onClick={() => setModal('help')}><Help /></IconBtn>
            <IconBtn label="Profile" onClick={() => setModal('profile')}><User /></IconBtn>
          </div>
        </div>
        {isOverride && (
          <div className="bg-volt/90 py-1 text-center text-xs font-semibold">Dev: viewing day {today} (?day override)</div>
        )}
      </header>

      {/* mobile tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-white/[0.08] bg-ink-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${isActive ? 'text-sun' : 'text-haze'}`}>
            <Icon width={20} height={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

function IconBtn({ label, children, ...rest }) {
  return (
    <button type="button" aria-label={label} title={label} className="grid h-9 w-9 place-items-center rounded-lg text-mist transition-colors hover:bg-white/[0.08] hover:text-white" {...rest}>
      {children}
    </button>
  );
}
