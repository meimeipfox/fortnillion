import { STRATA, stratumAt, MAX_DEPTH } from '../../data/strata.js';

/** Original, generic scenery for each stratum (viewBox 400×160). */
export const SCENES = {
  fields: (s) => (
    <>
      <circle cx="320" cy="40" r="18" fill="#fff6c8" opacity="0.9" />
      <path d="M0 110c60-30 120-30 200-8s140 10 200-10v68H0z" fill="#3aa95a" />
      <path d="M0 125c80-20 160-14 240 0s120 6 160-6v41H0z" fill={s.ground} />
      <rect x="70" y="92" width="34" height="24" rx="2" fill="#ffe7c4" /><path d="M66 94l21-16 21 16z" fill="#ff6b6b" />
      <rect x="250" y="96" width="28" height="20" rx="2" fill="#e9eefc" /><path d="M246 98l18-14 18 14z" fill="#36bfff" />
      {[150, 190, 330].map((x) => <g key={x}><rect x={x - 2} y="98" width="4" height="14" fill="#6b3f22" /><circle cx={x} cy="94" r="10" fill="#2f9a4a" /></g>)}
    </>
  ),
  coast: (s) => (
    <>
      <path d="M0 100h400v60H0z" fill={s.ground} />
      <path d="M0 100c30 6 60-6 90 0s60 6 90 0 60-6 90 0 60 6 90 0 30-4 40 0" stroke="#7fe0ff" strokeWidth="3" fill="none" opacity="0.7" />
      <path d="M0 122c30 5 60-5 90 0s60 5 90 0 60-5 90 0 60 5 90 0" stroke="#7fe0ff" strokeWidth="2" fill="none" opacity="0.35" />
      <path d="M40 100h90v-6H40z" fill="#8a5a3c" /><path d="M50 100v14M80 100v14M110 100v14" stroke="#5b3221" strokeWidth="4" />
      <rect x="230" y="70" width="40" height="30" rx="2" fill="#e9eefc" /><rect x="244" y="54" width="12" height="16" fill="#ff5d73" />
      <path d="M300 100c10-20 50-20 60 0z" fill="#3aa95a" /><rect x="328" y="72" width="3" height="16" fill="#6b3f22" /><path d="M330 72c-10-2-14 4-16 8M330 72c10-2 14 4 16 8" stroke="#2f9a4a" strokeWidth="4" fill="none" />
    </>
  ),
  frost: (s) => (
    <>
      <path d="M0 80l60-40 50 30 60-46 70 52 50-30 110 60v54H0z" fill="#b7c9ee" />
      <path d="M60 40l14 10-14 4-14-4zM170 24l16 12-16 4-16-4z" fill="#fff" />
      <path d="M0 120c80-16 160-16 240-4s120 8 160-2v46H0z" fill={s.ground} />
      {[40, 70, 290, 330, 360].map((x, i) => <path key={x} d={`M${x} ${118 - (i % 2) * 6}l12 -30 12 30z`} fill="#2e6e5a" />)}
      {[[120, 30], [220, 50], [300, 20], [380, 44], [20, 26]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.8" fill="#fff" />)}
    </>
  ),
  ruins: (s) => (
    <>
      <path d="M0 118c90-10 200-10 400 0v42H0z" fill={s.ground} />
      <rect x="60" y="70" width="16" height="48" fill="#a8977f" /><rect x="56" y="64" width="24" height="8" fill="#c2b195" />
      <rect x="110" y="84" width="16" height="34" fill="#a8977f" /><rect x="106" y="78" width="24" height="8" fill="#c2b195" />
      <path d="M200 118V74l40-24 40 24v44h-22V92h-36v26z" fill="#8e7d68" /><path d="M200 74l40-24 40 24" stroke="#d9c39a" strokeWidth="3" fill="none" />
      <rect x="320" y="96" width="44" height="22" fill="#8e7d68" /><rect x="330" y="88" width="10" height="8" fill="#8e7d68" />
      <path d="M140 118c4-10 12-10 16 0M300 118c4-8 10-8 14 0" fill="#3aa95a" />
    </>
  ),
  neon: (s) => (
    <>
      {[[20, 50, 40], [70, 30, 36], [120, 64, 30], [160, 40, 44], [220, 22, 36], [270, 56, 30], [310, 34, 40], [360, 48, 40]].map(([x, y, w]) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={160 - y} fill="#221a52" />
          {Array.from({ length: 5 }, (_, i) => <rect key={i} x={x + 6 + (i % 2) * 14} y={y + 10 + i * 16} width="8" height="5" fill={i % 3 ? '#36bfff' : s.accent} opacity="0.8" />)}
        </g>
      ))}
      <path d="M0 140h400" stroke={s.accent} strokeWidth="3" opacity="0.8" />
      <path d="M0 150h400" stroke="#36bfff" strokeWidth="2" opacity="0.5" />
    </>
  ),
  ember: (s) => (
    <>
      <path d="M0 40c40 20 80-10 120 6s80 30 140 4 100-20 140 6V0H0z" fill="#1a070b" />
      <path d="M0 124c60-14 120 6 180-4s120-20 220 0v40H0z" fill={s.ground} />
      <path d="M40 124l18-40 18 40zM300 124l14-34 14 34zM160 124l10-24 10 24z" fill="#3e1218" />
      <path d="M0 140c60-6 140 6 220-2s140-6 180 2" stroke={s.accent} strokeWidth="4" fill="none" opacity="0.8" />
      {[[80, 100], [210, 80], [260, 110], [350, 70], [130, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="#ffb36b" className="strata-ember" />)}
    </>
  ),
  void: (s) => (
    <>
      {Array.from({ length: 28 }, (_, i) => <circle key={i} cx={(i * 137) % 400} cy={(i * 59) % 160} r={i % 5 ? 1.2 : 2.2} fill="#fff" opacity={0.3 + (i % 4) * 0.18} />)}
      <circle cx="200" cy="80" r="46" fill="none" stroke={s.accent} strokeWidth="2" opacity="0.5" />
      <circle cx="200" cy="80" r="30" fill="none" stroke="#36bfff" strokeWidth="2" opacity="0.4" />
      <text x="200" y="94" textAnchor="middle" fontSize="40" fontWeight="900" fill={s.accent} opacity="0.9" fontFamily="Barlow Condensed, sans-serif">∞</text>
    </>
  ),
};

function Scene({ s }) {
  return (
    <svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`sky-${s.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.sky[0]} /><stop offset="1" stopColor={s.sky[1]} /></linearGradient>
      </defs>
      <rect width="400" height="160" fill={`url(#sky-${s.id})`} />
      {SCENES[s.scene](s)}
    </svg>
  );
}

/**
 * Vertical descent column.
 *  depth   current depth in metres (points); null = not revealed
 *  stops   optional list of depths to mark (one per answer)
 *  bandH   px height per stratum
 */
export default function Strata({ depth = null, stops = [], bandH = 120, className = '' }) {
  const total = STRATA.length * bandH;
  const y = depth == null ? 0 : depthToY(depth, bandH);
  const here = depth == null ? null : stratumAt(depth);

  return (
    <div className={`relative overflow-hidden rounded-2xl ring-1 ring-white/[0.08] ${className}`} style={{ height: total }}>
      {STRATA.map((s, i) => (
        <div key={s.id} className="absolute inset-x-0" style={{ top: i * bandH, height: bandH }}>
          <Scene s={s} />
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-black/35" />
          <div className="absolute left-3 top-2.5">
            <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-white/80 drop-shadow">{s.chapter}</p>
            <p className="font-display text-lg font-extrabold uppercase italic leading-none text-white drop-shadow-[0_2px_0_rgb(0_0_0/0.45)]">{s.name}</p>
          </div>
          <span className="absolute right-3 top-2.5 rounded bg-black/35 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-white/80">{s.infinite ? `${s.from}m+` : `${s.from}m`}</span>
          {here && here.id !== s.id && STRATA.indexOf(s) > STRATA.indexOf(here) && <span aria-hidden className="absolute inset-0 bg-ink-950/55" />}
        </div>
      ))}

      {/* answer stops */}
      {stops.map((d, i) => (
        <span key={i} aria-hidden className="absolute right-0 h-0.5 w-5 bg-white/70" style={{ top: depthToY(d, bandH) }} />
      ))}

      {/* marker */}
      {depth != null && (
        <div className="absolute inset-x-0 z-10 transition-[top] duration-700 ease-out" style={{ top: Math.min(y, total - 2) }}>
          <div className="h-0.5 bg-sun shadow-[0_0_12px_#ffd34e]" />
          <div className="absolute -top-3.5 right-2 flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 font-display text-sm font-extrabold italic text-ink-950 shadow-lg">
            <span aria-hidden>▼</span>{depth.toLocaleString()}m
          </div>
        </div>
      )}
    </div>
  );
}

/** Depth → px. Each stratum gets equal height regardless of its metre span. */
export function depthToY(depth, bandH) {
  const d = Math.max(0, Math.min(depth, MAX_DEPTH));
  const i = STRATA.findIndex((s) => d < s.to);
  const idx = i === -1 ? STRATA.length - 1 : i;
  const s = STRATA[idx];
  return idx * bandH + ((d - s.from) / (s.to - s.from)) * bandH;
}
