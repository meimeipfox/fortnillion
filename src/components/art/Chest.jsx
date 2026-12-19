/** Loot chest. state: 'empty' | 'locked' (answer in, rarity hidden) | 'skipped' */
export default function Chest({ state = 'empty', active = false, className = '' }) {
  const body = state === 'locked' ? '#c7861b' : state === 'skipped' ? '#2a3778' : '#1c275c';
  const lid = state === 'locked' ? '#ffb627' : state === 'skipped' ? '#34428a' : '#26326e';
  const band = state === 'locked' ? '#7a4a12' : '#131c48';
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden="true">
      {state === 'locked' && <ellipse cx="24" cy="22" rx="22" ry="16" fill="#ffd23f" opacity="0.25" />}
      <rect x="6" y="18" width="36" height="18" rx="3" fill={body} />
      <path d="M5 20c0-10 8-15 19-15s19 5 19 15z" fill={lid} />
      <rect x="5" y="17" width="38" height="4" rx="1.5" fill={band} />
      <rect x="21" y="16" width="6" height="9" rx="1.5" fill={state === 'locked' ? '#fff1b0' : '#3a4790'} />
      {state === 'skipped' && <path d="M17 26l14 8M31 26l-14 8" stroke="#6f7bab" strokeWidth="3" strokeLinecap="round" />}
      {active && <rect x="1" y="1" width="46" height="38" rx="8" fill="none" stroke="#33b8ff" strokeWidth="2" />}
    </svg>
  );
}
