/** Tiny synthesized sound effects (Web Audio, no files). Respect the mute setting. */
let ctx = null;
let muted = false;
try { muted = JSON.parse(localStorage.getItem('fortnillion:v1:muted') ?? 'false'); } catch { /* ignore */ }

export const isMuted = () => muted;
export function setMuted(v) {
  muted = v;
  try { localStorage.setItem('fortnillion:v1:muted', JSON.stringify(v)); } catch { /* ignore */ }
}

function tone(freq, start, dur, { type = 'triangle', gain = 0.12, slide = 0 } = {}) {
  const t = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function play(fn) {
  if (muted || typeof window === 'undefined') return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    fn();
  } catch { /* audio unavailable */ }
}

const TIER_NOTES = { common: [392], uncommon: [440, 554], rare: [494, 622, 740], epic: [523, 659, 784, 988], legendary: [523, 659, 784, 1047, 1319] };

export const sfx = {
  accept: () => play(() => { tone(660, 0, 0.12); tone(990, 0.08, 0.18); }),
  error: () => play(() => { tone(180, 0, 0.22, { type: 'square', gain: 0.06, slide: 0.7 }); }),
  skip: () => play(() => { tone(420, 0, 0.12, { slide: 0.6, gain: 0.08 }); }),
  click: () => play(() => { tone(880, 0, 0.05, { gain: 0.05 }); }),
  reveal: (tierId) => play(() => {
    (TIER_NOTES[tierId] ?? [330]).forEach((f, i) => tone(f, i * 0.06, 0.25, { gain: 0.09 }));
    if (tierId === 'legendary') tone(2093, 0.32, 0.4, { type: 'sine', gain: 0.05 });
  }),
  open: () => play(() => { tone(220, 0, 0.3, { type: 'sawtooth', gain: 0.04, slide: 3 }); }),
};
