import { useNow } from '../hooks/useNow.js';
import { msUntilReset } from '../lib/daily.js';

export function formatHMS(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

export default function Countdown({ className = '' }) {
  const now = useNow(1000);
  return <span className={`tabular-nums ${className}`}>{formatHMS(msUntilReset(now))}</span>;
}
