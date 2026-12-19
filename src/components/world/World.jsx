import { STRATA } from '../../data/strata.js';
import { SCENES } from '../art/Strata.jsx';

/**
 * The full-screen world: a sky (100vh) followed by one full-height band per stratum.
 * Units are vh so the camera can be expressed in CSS.
 *
 * mode="scroll"  → world is in normal flow behind page content (home page scrolls through it)
 * mode="camera"  → world is fixed; `camera` (vh from top) moves it, with a smooth transition
 */
export const SKY_VH = 100;
export const BAND_VH = 100;
export const WORLD_VH = SKY_VH + STRATA.length * BAND_VH;

export default function World({ mode = 'camera', camera = 0, duration = 1200, glider = false, dim = false }) {
  const inner = (
    <div aria-hidden className="relative w-full" style={{ height: `${WORLD_VH}vh` }}>
      <Sky glider={glider} />
      {STRATA.map((s, i) => <Band key={s.id} s={s} index={i} />)}
    </div>
  );

  if (mode === 'scroll') return <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden">{inner}</div>;

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="will-change-transform" style={{ transform: `translateY(-${camera}vh)`, transition: `transform ${duration}ms cubic-bezier(.45,.05,.2,1)` }}>
        {inner}
      </div>
      {dim && <div className="absolute inset-0 bg-ink-950/45" />}
    </div>
  );
}

function Sky({ glider }) {
  return (
    <section className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: `${SKY_VH}vh`, background: 'linear-gradient(180deg,#1b4fae 0%,#2f74d0 40%,#5d9fe6 75%,#9fcff5 100%)' }}>
      {/* sun */}
      <div className="absolute right-[12%] top-[10%] h-40 w-40 rounded-full sm:h-56 sm:w-56" style={{ background: 'radial-gradient(circle,#fff7d1 0 22%,rgb(255 211 78/.55) 40%,transparent 70%)' }} />
      {/* clouds */}
      <Cloud className="left-[-4%] top-[14%] w-[34vw] min-w-56 opacity-95 world-drift" />
      <Cloud className="right-[6%] top-[30%] w-[26vw] min-w-44 opacity-80 world-drift-rev" />
      <Cloud className="left-[30%] top-[4%] w-[22vw] min-w-40 opacity-70 world-drift-slow" />
      <Cloud className="right-[30%] top-[66%] w-[16vw] min-w-28 opacity-50 world-drift-rev" />
      {glider && <Glider />}
      {/* horizon: first stratum's land rising into view */}
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[14vh] w-full">
        <path d="M0 70c120-30 260-40 420-20s300 30 460 4 360-40 560 0v66H0z" fill="#58c26f" />
        <path d="M0 92c160-20 340-24 520-8s380 18 560 2 260-10 360 0v34H0z" fill="#46ae5f" />
      </svg>
    </section>
  );
}

function Cloud({ className = '' }) {
  return (
    <svg viewBox="0 0 220 80" className={`absolute ${className}`}>
      <path d="M30 70c-18 0-26-18-14-28 2-16 22-24 36-14 8-18 40-22 54-4 16-10 40-4 44 14 20-2 32 14 24 26-4 4-8 6-14 6z" fill="#fff" />
      <path d="M30 70c-10 0-18-6-18-12 30 6 120 8 166 0 2 8-4 12-14 12z" fill="#dbeeff" />
    </svg>
  );
}

function Glider() {
  return (
    <div className="absolute left-[78%] top-[11%] w-20 -translate-x-1/2 sm:left-1/2 sm:top-[22%] sm:w-32 world-bob">
      <svg viewBox="0 0 120 120">
        <path d="M10 38c18-34 82-34 100 0-18-8-34-10-50-10s-32 2-50 10z" fill="#ffd34e" />
        <path d="M24 30c10-14 62-14 72 0" fill="none" stroke="#36bfff" strokeWidth="7" />
        <path d="M14 38l40 44M106 38l-40 44M60 28v54" stroke="#e9eefc" strokeWidth="1.6" opacity=".9" />
        <circle cx="60" cy="86" r="8" fill="#ffd9b0" />
        <path d="M51 93h18l3 20H48z" fill="#9165ff" />
      </svg>
    </div>
  );
}

function Band({ s, index }) {
  const top = SKY_VH + index * BAND_VH;
  return (
    <section className="absolute inset-x-0 overflow-hidden" style={{ top: `${top}vh`, height: `${BAND_VH}vh`, background: `linear-gradient(180deg, ${s.sky[0]} 0%, ${s.sky[1]} 60%, ${s.ground} 100%)` }}>
      {/* seam from the layer above */}
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-10 w-full">
        <path d={`M0 0h1440v24c-60 18-120-6-180 8s-120 20-200 4-140-18-220 0-140 16-220 0-160-14-240 2-120 10-180-4-140-10-200 0V0z`} fill="rgb(0 0 0 / .28)" />
      </svg>
      {/* chapter title, huge and faint */}
      <div className="absolute left-[6%] top-[12%] select-none">
        <p className="font-display text-sm font-extrabold uppercase tracking-[0.3em] text-white/70">{s.chapter}</p>
        <p className="display text-[13vw] leading-[0.85] text-white/[0.14] sm:text-[9vw]">{s.name}</p>
      </div>
      {/* scenery along the bottom */}
      <svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[46%] w-full">
        {SCENES[s.scene]({ ...s, transparentSky: true })}
      </svg>
    </section>
  );
}
