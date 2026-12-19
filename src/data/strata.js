/**
 * The descent: score (points) = depth (metres). Each stratum is one era of the timeline.
 * Scenery is original and generic; chapter numbers are labels only.
 * Thresholds are tunable: typical scores land around Chapter 2–4, Beyond needs a near-perfect run.
 */
export const STRATA = [
  { id: 'c1', chapter: 'Chapter 1', name: 'Green Fields', from: 0, to: 120, scene: 'fields', sky: ['#5fb4ff', '#9fd6ff'], ground: '#4cc46a', accent: '#9be36a' },
  { id: 'c2', chapter: 'Chapter 2', name: 'Flooded Coast', from: 120, to: 240, scene: 'coast', sky: ['#2b7fd9', '#57b3e6'], ground: '#1d6fb8', accent: '#7fe0ff' },
  { id: 'c3', chapter: 'Chapter 3', name: 'Frostline', from: 240, to: 360, scene: 'frost', sky: ['#3c5aa6', '#8fb1e8'], ground: '#dfeaff', accent: '#ffffff' },
  { id: 'c4', chapter: 'Chapter 4', name: 'Stone Ruins', from: 360, to: 500, scene: 'ruins', sky: ['#5a4a8a', '#a07ab8'], ground: '#7b6a5a', accent: '#d9c39a' },
  { id: 'c5', chapter: 'Chapter 5', name: 'Neon Underground', from: 500, to: 680, scene: 'neon', sky: ['#1a1440', '#3a1d6e'], ground: '#140f30', accent: '#ff4fd8' },
  { id: 'c6', chapter: 'Chapter 6', name: 'Ember Depths', from: 680, to: 900, scene: 'ember', sky: ['#3a0f1e', '#6e1d24'], ground: '#2a0c10', accent: '#ff8a3d' },
  { id: 'inf', chapter: 'Beyond', name: 'The Infinite', from: 900, to: 1400, scene: 'void', sky: ['#05040f', '#120a2e'], ground: '#05040f', accent: '#b79bff', infinite: true },
];

export function stratumAt(depth) {
  return STRATA.find((s) => depth < s.to) ?? STRATA[STRATA.length - 1];
}

export const MAX_DEPTH = STRATA[STRATA.length - 1].to;
